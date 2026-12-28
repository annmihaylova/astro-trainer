"""
Ограничение частоты запросов к входу, регистрации,
повторной отправке письма с подтверждением и жалобам.
"""

from datetime import datetime, timedelta, timezone
from math import ceil

from fastapi import HTTPException, Request, status
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.i18n import t
from app.models import AuthAttempt


# (сколько попыток, за сколько секунд)
LOGIN_FAILURES_PER_USER = (10, 15 * 60)
LOGIN_FAILURES_PER_IP = (30, 15 * 60)
REGISTRATIONS_PER_IP = (5, 60 * 60)
VERIFICATION_REQUESTS_PER_USER = (3, 60 * 60)
PASSWORD_RESETS_PER_IP = (5, 60 * 60)
PASSWORD_RESETS_PER_EMAIL = (3, 60 * 60)
SKY_CHART_COMPLAINTS_PER_USER = (20, 24 * 60 * 60)

# Старше этого записи больше не нужны ни одному лимиту.
ATTEMPT_RETENTION = timedelta(days=1)


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def get_client_ip(request: Request) -> str:
    """
    На Vercel настоящий адрес клиента приходит
    в x-real-ip (Vercel перезаписывает заголовок,
    подделать его нельзя). Локально берём адрес
    соединения.
    """
    real_ip = request.headers.get("x-real-ip")

    if real_ip:
        return real_ip.strip()

    forwarded_for = request.headers.get("x-forwarded-for")

    if forwarded_for:
        return forwarded_for.split(",")[0].strip()

    if request.client is not None:
        return request.client.host

    return "unknown"


def ensure_not_limited(
    database: Session,
    key: str,
    limit: tuple[int, int],
) -> None:
    max_attempts, window_seconds = limit
    window_start = utc_now() - timedelta(seconds=window_seconds)

    attempts_in_window = database.scalar(
        select(func.count(AuthAttempt.id)).where(
            AuthAttempt.key == key,
            AuthAttempt.created_at > window_start,
        ),
    ) or 0

    if attempts_in_window < max_attempts:
        return

    oldest_attempt = database.scalar(
        select(func.min(AuthAttempt.created_at)).where(
            AuthAttempt.key == key,
            AuthAttempt.created_at > window_start,
        ),
    )

    retry_after_seconds = window_seconds

    if oldest_attempt is not None:
        retry_after_seconds = max(
            1,
            int(
                (
                    oldest_attempt
                    + timedelta(seconds=window_seconds)
                    - utc_now()
                ).total_seconds(),
            ),
        )

    minutes = max(1, ceil(retry_after_seconds / 60))

    raise HTTPException(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        detail=t(
            "Слишком много попыток. "
            f"Попробуйте снова через {minutes} мин.",
            "Too many attempts. "
            f"Please try again in {minutes} "
            + ("minute." if minutes == 1 else "minutes."),
        ),
        headers={
            "Retry-After": str(retry_after_seconds),
        },
    )


def record_attempt(
    database: Session,
    *keys: str,
) -> None:
    """
    Записывает попытку и сразу коммитит, чтобы
    она учлась, даже если дальше запрос
    завершится ошибкой (например, 401).
    """
    now = utc_now()

    for key in keys:
        database.add(
            AuthAttempt(
                key=key,
                created_at=now,
            ),
        )

    database.execute(
        delete(AuthAttempt).where(
            AuthAttempt.created_at < now - ATTEMPT_RETENTION,
        ),
    )

    database.commit()
