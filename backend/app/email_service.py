"""
Отправка писем.

Если заданы переменные SMTP_USER и SMTP_PASSWORD,
письма уходят через SMTP (по умолчанию Gmail:
smtp.gmail.com, порт 465, пароль приложения).
Иначе — локальная разработка — письмо печатается
в консоль backend, как раньше.
"""

import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr
from os import getenv

from app.i18n import t
from app.schemas import SkyChartComplaint


SMTP_HOST = getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(getenv("SMTP_PORT", "465"))
SMTP_USER = getenv("SMTP_USER")
# Google показывает пароль приложения группами через пробел — убираем пробелы.
SMTP_PASSWORD = "".join((getenv("SMTP_PASSWORD") or "").split()) or None
MAIL_FROM_NAME = getenv("MAIL_FROM_NAME", "Astro Trainer")
SMTP_TIMEOUT_SECONDS = 15
# Куда приходят жалобы на проверку. По умолчанию — в почту сайта.
FEEDBACK_EMAIL = getenv("FEEDBACK_EMAIL") or SMTP_USER or "почта сайта"


def is_email_configured() -> bool:
    return bool(SMTP_USER and SMTP_PASSWORD)


def send_email(
    to_address: str,
    subject: str,
    text: str,
) -> None:
    """
    Отправляет простое текстовое письмо.
    Ошибки отправки пробрасываются вызывающему коду.
    """
    if not is_email_configured():
        print()
        print("=" * 72)
        print(f"DEV EMAIL → {to_address}")
        print(f"Тема: {subject}")
        print()
        print(text)
        print("=" * 72)
        print()
        return

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = formataddr(
        (MAIL_FROM_NAME, SMTP_USER),
    )
    message["To"] = to_address
    message.set_content(text)

    context = ssl.create_default_context()

    if SMTP_PORT == 465:
        with smtplib.SMTP_SSL(
            SMTP_HOST,
            SMTP_PORT,
            context=context,
            timeout=SMTP_TIMEOUT_SECONDS,
        ) as server:
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(message)
    else:
        with smtplib.SMTP(
            SMTP_HOST,
            SMTP_PORT,
            timeout=SMTP_TIMEOUT_SECONDS,
        ) as server:
            server.starttls(context=context)
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(message)


def send_sky_chart_complaint_email(
    login: str,
    complaint: SkyChartComplaint,
) -> None:
    # На сайте без почты жалоба пропала бы, а ученик увидел бы
    # «отправлено». Локально письмо печатается в консоль.
    if getenv("VERCEL") and not is_email_configured():
        raise RuntimeError("Не заданы SMTP_USER и SMTP_PASSWORD")

    # Письмо читают авторы сайта, поэтому оно всегда на русском.
    def describe_lines(lines: list[list[str]]) -> str:
        return "\n".join(
            f"  {start} — {end}" for start, end in lines
        ) or "  нет"

    parameters = complaint.parameters.model_dump()
    chart = ", ".join(
        f"{name} = {value}" for name, value in parameters.items()
    )

    send_email(
        FEEDBACK_EMAIL,
        f"Скайчарт: {complaint.constellation} не засчитано",
        (
            f"{login} считает, что созвездие "
            f"{complaint.constellation} нужно засчитать.\n\n"
            f"Комментарий: {complaint.comment.strip() or 'нет'}\n\n"
            f"Верные линии:\n{describe_lines(complaint.correct_lines)}\n\n"
            f"Не хватает:\n{describe_lines(complaint.missing_lines)}\n\n"
            f"Лишние:\n{describe_lines(complaint.extra_lines)}\n\n"
            f"Карта: {chart}, seed = {complaint.seed}\n"
        ),
    )


def send_verification_email(
    email: str,
    verification_url: str,
) -> None:
    # Язык письма — язык запроса, который его вызвал
    # (регистрация или повторная отправка ссылки).
    send_email(
        email,
        t(
            "Подтверждение почты — Astro Trainer",
            "Confirm your email — Astro Trainer",
        ),
        t(
            (
                "Здравствуйте!\n\n"
                "Чтобы подтвердить адрес электронной почты "
                "в Astro Trainer, откройте ссылку:\n\n"
                f"{verification_url}\n\n"
                "Если вы не регистрировались, просто "
                "проигнорируйте это письмо.\n"
            ),
            (
                "Hello!\n\n"
                "To confirm your email address "
                "for Astro Trainer, open this link:\n\n"
                f"{verification_url}\n\n"
                "If you didn't sign up, just "
                "ignore this email.\n"
            ),
        ),
    )


def send_password_reset_email(
    email: str,
    login: str,
    reset_url: str,
    valid_minutes: int,
) -> None:
    # Язык письма — язык запроса на восстановление.
    send_email(
        email,
        t(
            "Восстановление пароля — Astro Trainer",
            "Reset your password — Astro Trainer",
        ),
        t(
            (
                "Здравствуйте!\n\n"
                f"Ваш логин в Astro Trainer: {login}\n\n"
                "Чтобы задать новый пароль, откройте ссылку "
                f"(она действует {valid_minutes} минут "
                "и сработает один раз):\n\n"
                f"{reset_url}\n\n"
                "Если вы не запрашивали восстановление, "
                "просто проигнорируйте письмо — пароль "
                "не изменится.\n"
            ),
            (
                "Hello!\n\n"
                f"Your Astro Trainer login: {login}\n\n"
                "To set a new password, open this link "
                f"(it is valid for {valid_minutes} minutes "
                "and works only once):\n\n"
                f"{reset_url}\n\n"
                "If you didn't request a password reset, "
                "just ignore this email. Your password "
                "will not change.\n"
            ),
        ),
    )
