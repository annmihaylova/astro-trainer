from datetime import datetime, timedelta, timezone
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import (
    Depends,
    FastAPI,
    HTTPException,
    Path,
    Request,
    status,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import (
    HTTPAuthorizationCredentials,
    HTTPBearer,
)
from sqlalchemy import (
    delete,
    func,
    select,
    update,
)
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import (
    Base,
    engine,
    get_database_session,
)
from app.models import (
    EmailVerificationToken,
    PasswordResetToken,
    LearningProgress,
    PrakWork,
    SkyChartResult,
    TrainingState,
    User,
)

from app.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password_safely,
    generate_email_verification_token,
    hash_email_verification_token,
)

from app.schemas import (
    AuthResponse,
    BlitzProgressItem,
    BlitzProgressRead,
    BlitzProgressWrite,
    EmailVerificationConfirm,
    EmailVerificationResponse,
    PasswordResetConfirm,
    PasswordResetRequest,
    PasswordResetResponse,
    MessierProgressItem,
    MessierProgressRead,
    MessierProgressWrite,
    NotebookRead,
    NotebookWrite,
    PrakSolvedWrite,
    PrakWorkRead,
    PrakWorksRead,
    ProgressResetResponse,
    REQUIRED_STREAK,
    SKY_CHART_HISTORY_LIMIT,
    SKY_CHART_RESULTS_LIMIT,
    SkyChartComplaint,
    SkyChartResultRead,
    SkyChartResultsRead,
    SkyChartResultWrite,
    UserLogin,
    UserRead,
    UserRegistration,
    STARS_ALL_COUNT,
    StarsProgressItem,
    StarsProgressRead,
    StarsProgressWrite,
    StarsStudyMode,
    StarsProgressResetRequest,
)

from app.config import (
    ALLOWED_ORIGINS,
    ENABLE_API_DOCS,
    EMAIL_VERIFICATION_TOKEN_EXPIRE_HOURS,
    FRONTEND_URL,
)
from app.email_service import (
    send_password_reset_email,
    send_sky_chart_complaint_email,
    send_verification_email,
)
from app.i18n import (
    LanguageMiddleware,
    t,
)
from app.rate_limit import (
    LOGIN_FAILURES_PER_IP,
    LOGIN_FAILURES_PER_USER,
    PASSWORD_RESETS_PER_EMAIL,
    PASSWORD_RESETS_PER_IP,
    REGISTRATIONS_PER_IP,
    SKY_CHART_COMPLAINTS_PER_USER,
    VERIFICATION_REQUESTS_PER_USER,
    ensure_not_limited,
    get_client_ip,
    record_attempt,
)


@asynccontextmanager
async def lifespan(
    _app: FastAPI,
) -> AsyncIterator[None]:
    Base.metadata.create_all(
        bind=engine,
    )

    yield


app = FastAPI(
    title="Astro Trainer API",
    description="Backend для сайта подготовки по астрономии",
    version="0.1.0",
    lifespan=lifespan,
    # В продакшене описание API не публикуем.
    docs_url="/docs" if ENABLE_API_DOCS else None,
    redoc_url="/redoc" if ENABLE_API_DOCS else None,
    openapi_url="/openapi.json" if ENABLE_API_DOCS else None,
)



app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    # Вход по токену в заголовке, cookies не нужны.
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# Язык ответа (ru/en) из заголовка Accept-Language.
# Accept-Language входит в safelisted-заголовки CORS,
# Starlette разрешает его всегда.
app.add_middleware(
    LanguageMiddleware,
)


DatabaseSession = Annotated[
    Session,
    Depends(get_database_session),
]


bearer_scheme = HTTPBearer(
    auto_error=False,
)


BearerCredentials = Annotated[
    HTTPAuthorizationCredentials | None,
    Depends(bearer_scheme),
]


def create_authentication_error() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=t(
            "Войдите снова.",
            "Please sign in again.",
        ),
        headers={
            "WWW-Authenticate": "Bearer",
        },
    )


def get_current_user(
    credentials: BearerCredentials,
    database: DatabaseSession,
) -> User:
    if (
        credentials is None
        or credentials.scheme.lower() != "bearer"
    ):
        raise create_authentication_error()

    user_id = decode_access_token(
        credentials.credentials,
    )

    if user_id is None:
        raise create_authentication_error()

    user = database.get(
        User,
        user_id,
    )

    if user is None:
        raise create_authentication_error()

    return user


CurrentUser = Annotated[
    User,
    Depends(get_current_user),
]

MESSIER_DECK = "messier"
# Под ключом "blitz" остались строки старого правила
# (одно «знаю» = выучено). Прогресс сброшен сменой
# ключа: старые строки больше не читаются.
BLITZ_DECK = "blitz-v2"
STARS_PROGRESS_DECK = "stars"
STARS_QUEUE_DECKS = {
    "main": "stars-main",
    "all": "stars-all",
}

def as_utc(
    value: datetime,
) -> datetime:
    """
    SQLite возвращает время без часового пояса.
    Это UTC, и браузер должен получать его с
    пометкой Z, иначе он прочитает его как
    местное время.
    """
    if value.tzinfo is None:
        return value.replace(
            tzinfo=timezone.utc,
        )

    return value.astimezone(
        timezone.utc,
    )


def user_to_read(
    user: User,
) -> UserRead:
    return UserRead(
        id=user.id,
        first_name=user.first_name,
        last_name=user.last_name,
        email=user.email,
        login=user.login,
        email_verified=(
            user.email_verified_at is not None
        ),
        created_at=as_utc(user.created_at),
    )

def get_current_rule_streak(
    progress: LearningProgress,
) -> int:
    """
    Раньше у Мессье и звёзд карточка считалась
    выученной после 16 правильных ответов подряд,
    теперь после 8. Старые серии длиннее 8 в базе
    остаются до первого сохранения, поэтому при
    чтении приводятся к новому правилу.
    """
    return min(
        progress.streak,
        REQUIRED_STREAK,
    )


def learning_progress_to_messier_item(
    progress: LearningProgress,
) -> MessierProgressItem:
    if progress.next_prompt_kind not in {
        "name",
        "position",
    }:
        raise HTTPException(
            status_code=(
                status.HTTP_500_INTERNAL_SERVER_ERROR
            ),
            detail=t(
                "Что-то пошло не так. "
                "Попробуйте позже.",
                "Something went wrong. "
                "Please try later.",
            ),
        )

    streak = get_current_rule_streak(progress)

    return MessierProgressItem(
        item_id=progress.item_id,
        streak=streak,
        correct_answers=(
            progress.correct_answers
        ),
        wrong_answers=(
            progress.wrong_answers
        ),
        learned=(
            streak >= REQUIRED_STREAK
        ),
        next_prompt_kind=(
            progress.next_prompt_kind
        ),
    )

def learning_progress_to_stars_item(
    progress: LearningProgress,
) -> StarsProgressItem:
    if progress.next_prompt_kind not in {
        "name",
        "position",
    }:
        raise HTTPException(
            status_code=(
                status.HTTP_500_INTERNAL_SERVER_ERROR
            ),
            detail=t(
                "Что-то пошло не так. "
                "Попробуйте позже.",
                "Something went wrong. "
                "Please try later.",
            ),
        )

    streak = get_current_rule_streak(progress)

    return StarsProgressItem(
        item_id=progress.item_id,
        streak=streak,
        correct_answers=(
            progress.correct_answers
        ),
        wrong_answers=(
            progress.wrong_answers
        ),
        learned=(
            streak >= REQUIRED_STREAK
        ),
        next_prompt_kind=(
            progress.next_prompt_kind
        ),
    )

def utc_now() -> datetime:
    return datetime.now(
        timezone.utc,
    ).replace(
        tzinfo=None,
    )


def create_email_verification_record(
    user_id: int,
    database: DatabaseSession,
) -> str:
    database.execute(
        delete(
            EmailVerificationToken,
        ).where(
            EmailVerificationToken.user_id
            == user_id,
        ),
    )

    raw_token = (
        generate_email_verification_token()
    )

    token_record = EmailVerificationToken(
        user_id=user_id,
        token_hash=(
            hash_email_verification_token(
                raw_token,
            )
        ),
        expires_at=(
            utc_now()
            + timedelta(
                hours=(
                    EMAIL_VERIFICATION_TOKEN_EXPIRE_HOURS
                ),
            )
        ),
    )

    database.add(
        token_record,
    )

    return raw_token


def build_email_verification_url(
    token: str,
) -> str:
    return (
        f"{FRONTEND_URL}"
        f"/verify-email?token={token}"
    )

PASSWORD_RESET_TOKEN_MINUTES = 60

def password_reset_generic_message() -> str:
    return t(
        "Если аккаунт с такой почтой есть, "
        "мы отправили на неё письмо со ссылкой.",
        "If an account with this email exists, "
        "we have sent a link to it.",
    )


def build_password_reset_url(
    token: str,
) -> str:
    # Токен во фрагменте (#…): он не уходит на
    # сервер в запросе страницы и не попадает
    # в логи и заголовок Referer.
    return (
        f"{FRONTEND_URL}"
        f"/reset-password#token={token}"
    )


@app.get("/")
def root() -> dict[str, str]:
    return {
        "message": t(
            "Astro Trainer API работает",
            "Astro Trainer API is running",
        ),
    }


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
    }


@app.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(
    registration: UserRegistration,
    request: Request,
    database: DatabaseSession,
) -> AuthResponse:
    registration_key = (
        "register-ip:"
        + get_client_ip(request)
    )

    ensure_not_limited(
        database,
        registration_key,
        REGISTRATIONS_PER_IP,
    )

    record_attempt(
        database,
        registration_key,
    )

    email = str(registration.email)
    email_normalized = email.casefold()

    login = registration.login
    login_normalized = login.casefold()

    user_with_same_email = database.scalar(
        select(User).where(
            User.email_normalized
            == email_normalized,
        ),
    )

    if user_with_same_email is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=t(
                "Аккаунт с такой электронной "
                "почтой уже существует",
                "An account with this email "
                "already exists",
            ),
        )

    user_with_same_login = database.scalar(
        select(User).where(
            User.login_normalized
            == login_normalized,
        ),
    )

    if user_with_same_login is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=t(
                "Этот логин уже занят",
                "This username is already taken",
            ),
        )

    user = User(
        first_name=registration.first_name,
        last_name=registration.last_name,
        email=email,
        email_normalized=email_normalized,
        login=login,
        login_normalized=login_normalized,
        password_hash=hash_password(
            registration.password,
        ),
    )

    database.add(user)

    try:
        database.flush()

        raw_verification_token = (
            create_email_verification_record(
                user.id,
                database,
            )
        )

        database.commit()
    except IntegrityError as error:
        database.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=t(
                "Электронная почта или логин "
                "уже заняты",
                "This email or username "
                "is already taken",
            ),
        ) from error

    database.refresh(user)

    # Аккаунт уже создан: если письмо не ушло,
    # не ломаем регистрацию — ссылку можно
    # запросить ещё раз из личного кабинета.
    try:
        send_verification_email(
            email=user.email,
            verification_url=(
                build_email_verification_url(
                    raw_verification_token,
                )
            ),
        )
    except Exception as error:
        print(f"Не удалось отправить письмо: {error!r}")

    return AuthResponse(
        access_token=create_access_token(
            user.id,
        ),
        user=user_to_read(user),
    )


@app.post(
    "/login",
    response_model=AuthResponse,
)
def login_user(
    credentials: UserLogin,
    request: Request,
    database: DatabaseSession,
) -> AuthResponse:
    login_normalized = (
        credentials.login.casefold()
    )

    # Неудачные попытки считаются и по логину
    # (подбор пароля к одному аккаунту), и по
    # IP (перебор многих аккаунтов).
    user_key = "login-user:" + login_normalized
    ip_key = "login-ip:" + get_client_ip(request)

    ensure_not_limited(
        database,
        user_key,
        LOGIN_FAILURES_PER_USER,
    )

    ensure_not_limited(
        database,
        ip_key,
        LOGIN_FAILURES_PER_IP,
    )

    user = database.scalar(
        select(User).where(
            User.login_normalized
            == login_normalized,
        ),
    )

    password_is_valid = verify_password_safely(
        credentials.password,
        (
            user.password_hash
            if user is not None
            else None
        ),
    )

    if user is None or not password_is_valid:
        record_attempt(
            database,
            user_key,
            ip_key,
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=t(
                "Неверный логин или пароль",
                "Incorrect username or password",
            ),
        )

    return AuthResponse(
        access_token=create_access_token(
            user.id,
        ),
        user=user_to_read(user),
    )


@app.get(
    "/me",
    response_model=UserRead,
)
def get_my_account(
    current_user: CurrentUser,
) -> UserRead:
    return user_to_read(
        current_user,
    )

@app.post(
    "/email-verification/request",
    response_model=EmailVerificationResponse,
)
def request_email_verification(
    current_user: CurrentUser,
    database: DatabaseSession,
) -> EmailVerificationResponse:
    if (
        current_user.email_verified_at
        is not None
    ):
        return EmailVerificationResponse(
            message=t(
                "Электронная почта "
                "уже подтверждена",
                "Your email is "
                "already confirmed",
            ),
            email_verified=True,
        )

    verification_key = (
        "verification-user:"
        + str(current_user.id)
    )

    ensure_not_limited(
        database,
        verification_key,
        VERIFICATION_REQUESTS_PER_USER,
    )

    record_attempt(
        database,
        verification_key,
    )

    raw_token = (
        create_email_verification_record(
            current_user.id,
            database,
        )
    )

    database.commit()

    try:
        send_verification_email(
            email=current_user.email,
            verification_url=(
                build_email_verification_url(
                    raw_token,
                )
            ),
        )
    except Exception as error:
        print(f"Не удалось отправить письмо: {error!r}")

        raise HTTPException(
            status_code=(
                status.HTTP_503_SERVICE_UNAVAILABLE
            ),
            detail=t(
                "Не удалось отправить письмо. "
                "Попробуйте позже.",
                "We could not send the email. "
                "Please try again later.",
            ),
        ) from error

    return EmailVerificationResponse(
        message=t(
            "Письмо со ссылкой отправлено",
            "We have sent you an email with a link",
        ),
        email_verified=False,
    )

@app.post(
    "/email-verification/confirm",
    response_model=EmailVerificationResponse,
)
def confirm_email_verification(
    confirmation: EmailVerificationConfirm,
    database: DatabaseSession,
) -> EmailVerificationResponse:
    now = utc_now()

    token_hash = (
        hash_email_verification_token(
            confirmation.token,
        )
    )

    token_record = database.scalar(
        select(
            EmailVerificationToken,
        ).where(
            EmailVerificationToken.token_hash
            == token_hash,

            EmailVerificationToken.used_at
            .is_(None),
        ),
    )

    if (
        token_record is None
        or token_record.expires_at <= now
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=t(
                "Ссылка подтверждения "
                "недействительна или истекла",
                "The confirmation link is "
                "invalid or has expired",
            ),
        )

    user = database.get(
        User,
        token_record.user_id,
    )

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=t(
                "Аккаунт для этой ссылки "
                "не найден",
                "No account was found "
                "for this link",
            ),
        )

    if user.email_verified_at is None:
        user.email_verified_at = now

    database.execute(
        update(
            EmailVerificationToken,
        )
        .where(
            EmailVerificationToken.user_id
            == user.id,

            EmailVerificationToken.used_at
            .is_(None),
        )
        .values(
            used_at=now,
        ),
    )

    database.commit()

    return EmailVerificationResponse(
        message=t(
            "Электронная почта подтверждена",
            "Your email is confirmed",
        ),
        email_verified=True,
    )


@app.get(
    "/progress/messier",
    response_model=MessierProgressRead,
)
def get_messier_progress(
    current_user: CurrentUser,
    database: DatabaseSession,
) -> MessierProgressRead:
    progress_rows = list(
        database.scalars(
            select(
                LearningProgress,
            ).where(
                LearningProgress.user_id
                == current_user.id,

                LearningProgress.deck
                == MESSIER_DECK,
            ),
        ).all(),
    )

    progress_rows.sort(
        key=lambda progress:
            int(progress.item_id[1:]),
    )

    training_state = database.scalar(
        select(
            TrainingState,
        ).where(
            TrainingState.user_id
            == current_user.id,

            TrainingState.deck
            == MESSIER_DECK,
        ),
    )

    return MessierProgressRead(
        items=[
            learning_progress_to_messier_item(
                progress,
            )
            for progress in progress_rows
        ],
        queue=(
            list(training_state.queue)
            if training_state is not None
            else []
        ),
        has_saved_progress=(
            bool(progress_rows)
            or training_state is not None
        ),
    )

@app.put(
    "/progress/messier",
    response_model=MessierProgressRead,
)
def save_messier_progress(
    saved_progress: MessierProgressWrite,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> MessierProgressRead:
    database.execute(
        delete(
            LearningProgress,
        ).where(
            LearningProgress.user_id
            == current_user.id,

            LearningProgress.deck
            == MESSIER_DECK,
        ),
    )

    for item in saved_progress.items:
        database.add(
            LearningProgress(
                user_id=current_user.id,
                deck=MESSIER_DECK,
                item_id=item.item_id,
                streak=item.streak,
                correct_answers=(
                    item.correct_answers
                ),
                wrong_answers=(
                    item.wrong_answers
                ),
                learned=item.learned,
                next_prompt_kind=(
                    item.next_prompt_kind
                ),
            ),
        )

    training_state = database.scalar(
        select(
            TrainingState,
        ).where(
            TrainingState.user_id
            == current_user.id,

            TrainingState.deck
            == MESSIER_DECK,
        ),
    )

    if training_state is None:
        training_state = TrainingState(
            user_id=current_user.id,
            deck=MESSIER_DECK,
            queue=list(
                saved_progress.queue,
            ),
        )

        database.add(
            training_state,
        )
    else:
        training_state.queue = list(
            saved_progress.queue,
        )

    try:
        database.commit()
    except IntegrityError as error:
        database.rollback()

        raise HTTPException(
            status_code=(
                status.HTTP_409_CONFLICT
            ),
            detail=t(
                "Не удалось сохранить. "
                "Попробуйте ещё раз.",
                "Could not save. Please try again.",
            ),
        ) from error

    return MessierProgressRead(
        items=saved_progress.items,
        queue=saved_progress.queue,
        has_saved_progress=True,
    )

@app.delete(
    "/progress/messier",
    response_model=ProgressResetResponse,
)
def reset_messier_progress(
    current_user: CurrentUser,
    database: DatabaseSession,
) -> ProgressResetResponse:
    database.execute(
        delete(
            LearningProgress,
        ).where(
            LearningProgress.user_id
            == current_user.id,

            LearningProgress.deck
            == MESSIER_DECK,
        ),
    )

    database.execute(
        delete(
            TrainingState,
        ).where(
            TrainingState.user_id
            == current_user.id,

            TrainingState.deck
            == MESSIER_DECK,
        ),
    )

    database.commit()

    return ProgressResetResponse(
        message=t(
            "Прогресс по объектам Мессье "
            "сброшен",
            "Messier objects progress "
            "has been reset",
        ),
    )

@app.get(
    "/progress/stars/{mode}",
    response_model=StarsProgressRead,
)
def get_stars_progress(
    mode: StarsStudyMode,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> StarsProgressRead:
    queue_deck = STARS_QUEUE_DECKS[
        mode
    ]

    progress_rows = list(
        database.scalars(
            select(
                LearningProgress,
            ).where(
                LearningProgress.user_id
                == current_user.id,

                LearningProgress.deck
                == STARS_PROGRESS_DECK,
            ),
        ).all(),
    )

    progress_rows.sort(
        key=lambda progress:
            star_sort_key(progress.item_id),
    )

    training_state = database.scalar(
        select(
            TrainingState,
        ).where(
            TrainingState.user_id
            == current_user.id,

            TrainingState.deck
            == queue_deck,
        ),
    )

    return StarsProgressRead(
        items=[
            learning_progress_to_stars_item(
                progress,
            )
            for progress in progress_rows
        ],
        queue=(
            list(training_state.queue)
            if training_state is not None
            else []
        ),
        has_saved_progress=(
            bool(progress_rows)
            or training_state is not None
        ),
    )


def apply_stars_progress(
    user_id: int,
    mode: StarsStudyMode,
    saved_progress: StarsProgressWrite,
    database: Session,
) -> None:
    """
    Записывает прогресс звёзд и очередь режима
    в текущую транзакцию, не коммитя её.
    """
    queue_deck = STARS_QUEUE_DECKS[
        mode
    ]

    existing_progress_by_item_id = {
        progress.item_id: progress
        for progress in database.scalars(
            select(
                LearningProgress,
            ).where(
                LearningProgress.user_id
                == user_id,

                LearningProgress.deck
                == STARS_PROGRESS_DECK,
            ),
        ).all()
    }

    for item in saved_progress.items:
        progress_row = (
            existing_progress_by_item_id
            .get(item.item_id)
        )

        if progress_row is None:
            progress_row = LearningProgress(
                user_id=user_id,
                deck=STARS_PROGRESS_DECK,
                item_id=item.item_id,
            )

            database.add(
                progress_row,
            )

            existing_progress_by_item_id[
                item.item_id
            ] = progress_row

        progress_row.streak = item.streak
        progress_row.correct_answers = (
            item.correct_answers
        )
        progress_row.wrong_answers = (
            item.wrong_answers
        )
        progress_row.learned = item.learned
        progress_row.next_prompt_kind = (
            item.next_prompt_kind
        )

    # Строки прогресса только добавляются и
    # обновляются, поэтому без этой проверки
    # повторные запросы с новыми id могли бы
    # раздувать таблицу без конца.
    if (
        len(existing_progress_by_item_id)
        > STARS_ALL_COUNT
    ):
        raise HTTPException(
            status_code=(
                status.HTTP_422_UNPROCESSABLE_CONTENT
            ),
            detail=t(
                "Слишком много звёзд в прогрессе: "
                f"в колоде всего {STARS_ALL_COUNT}",
                "Too many stars in the progress: "
                f"the deck has only {STARS_ALL_COUNT}",
            ),
        )

    training_state = database.scalar(
        select(
            TrainingState,
        ).where(
            TrainingState.user_id
            == user_id,

            TrainingState.deck
            == queue_deck,
        ),
    )

    if training_state is None:
        database.add(
            TrainingState(
                user_id=user_id,
                deck=queue_deck,
                queue=list(
                    saved_progress.queue,
                ),
            ),
        )
    else:
        training_state.queue = list(
            saved_progress.queue,
        )


def commit_stars_progress(
    database: Session,
) -> None:
    try:
        database.commit()
    except IntegrityError as error:
        database.rollback()

        raise HTTPException(
            status_code=(
                status.HTTP_409_CONFLICT
            ),
            detail=t(
                "Не удалось сохранить. "
                "Попробуйте ещё раз.",
                "Could not save. Please try again.",
            ),
        ) from error


def star_sort_key(
    item_id: str,
) -> int:
    # star-2 должна идти раньше star-10.
    return int(
        item_id.removeprefix("star-"),
    )


@app.put(
    "/progress/stars/{mode}",
    response_model=StarsProgressRead,
)
def save_stars_progress(
    mode: StarsStudyMode,
    saved_progress: StarsProgressWrite,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> StarsProgressRead:
    try:
        apply_stars_progress(
            current_user.id,
            mode,
            saved_progress,
            database,
        )
    except HTTPException:
        database.rollback()
        raise

    commit_stars_progress(
        database,
    )

    progress_rows = sorted(
        database.scalars(
            select(
                LearningProgress,
            ).where(
                LearningProgress.user_id
                == current_user.id,

                LearningProgress.deck
                == STARS_PROGRESS_DECK,
            ),
        ).all(),
        key=lambda progress:
            star_sort_key(progress.item_id),
    )

    return StarsProgressRead(
        items=[
            learning_progress_to_stars_item(
                progress,
            )
            for progress in progress_rows
        ],
        queue=list(
            saved_progress.queue,
        ),
        has_saved_progress=True,
    )


@app.post(
    "/progress/stars/{mode}/reset",
    response_model=ProgressResetResponse,
)
def reset_stars_progress(
    mode: StarsStudyMode,
    reset_request:
        StarsProgressResetRequest,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> ProgressResetResponse:
    database.execute(
        delete(
            LearningProgress,
        ).where(
            LearningProgress.user_id
            == current_user.id,

            LearningProgress.deck
            == STARS_PROGRESS_DECK,

            LearningProgress.item_id.in_(
                reset_request.item_ids,
            ),
        ),
    )

    # Сброшенные звёзды могут стоять в очередях
    # обоих режимов, поэтому очереди удаляются
    # обе и при следующем открытии строятся
    # заново из прогресса.
    database.execute(
        delete(
            TrainingState,
        ).where(
            TrainingState.user_id
            == current_user.id,

            TrainingState.deck.in_(
                list(
                    STARS_QUEUE_DECKS
                    .values(),
                ),
            ),
        ),
    )

    if reset_request.progress is not None:
        try:
            apply_stars_progress(
                current_user.id,
                mode,
                reset_request.progress,
                database,
            )
        except HTTPException:
            database.rollback()
            raise

    commit_stars_progress(
        database,
    )

    mode_label = (
        t(
            "основным звёздам",
            "the main stars",
        )
        if mode == "main"
        else t(
            "всей колоде звёзд",
            "the full star deck",
        )
    )

    return ProgressResetResponse(
        message=t(
            f"Прогресс по {mode_label} сброшен",
            f"Progress for {mode_label} has been reset",
        ),
    )


def delete_blitz_progress(
    user_id: int,
    database: Session,
) -> None:
    database.execute(
        delete(
            LearningProgress,
        ).where(
            LearningProgress.user_id
            == user_id,

            LearningProgress.deck
            == BLITZ_DECK,
        ),
    )

    database.execute(
        delete(
            TrainingState,
        ).where(
            TrainingState.user_id
            == user_id,

            TrainingState.deck
            == BLITZ_DECK,
        ),
    )


@app.get(
    "/progress/blitz",
    response_model=BlitzProgressRead,
)
def get_blitz_progress(
    current_user: CurrentUser,
    database: DatabaseSession,
) -> BlitzProgressRead:
    progress_rows = list(
        database.scalars(
            select(
                LearningProgress,
            ).where(
                LearningProgress.user_id
                == current_user.id,

                LearningProgress.deck
                == BLITZ_DECK,
            ).order_by(
                LearningProgress.item_id,
            ),
        ).all(),
    )

    training_state = database.scalar(
        select(
            TrainingState,
        ).where(
            TrainingState.user_id
            == current_user.id,

            TrainingState.deck
            == BLITZ_DECK,
        ),
    )

    return BlitzProgressRead(
        items=[
            BlitzProgressItem(
                item_id=progress.item_id,
                streak=progress.streak,
                correct_answers=(
                    progress.correct_answers
                ),
                wrong_answers=(
                    progress.wrong_answers
                ),
                learned=progress.learned,
            )
            for progress in progress_rows
        ],
        queue=(
            list(training_state.queue)
            if training_state is not None
            else []
        ),
        has_saved_progress=(
            bool(progress_rows)
            or training_state is not None
        ),
    )


@app.put(
    "/progress/blitz",
    response_model=BlitzProgressRead,
)
def save_blitz_progress(
    saved_progress: BlitzProgressWrite,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> BlitzProgressRead:
    """
    Полностью заменяет прогресс блица.

    Старые строки удаляются, поэтому число
    строк пользователя не может превысить
    BLITZ_MAX_CARDS.
    """
    delete_blitz_progress(
        current_user.id,
        database,
    )

    for item in saved_progress.items:
        database.add(
            LearningProgress(
                user_id=current_user.id,
                deck=BLITZ_DECK,
                item_id=item.item_id,
                streak=item.streak,
                correct_answers=(
                    item.correct_answers
                ),
                wrong_answers=(
                    item.wrong_answers
                ),
                learned=item.learned,
                next_prompt_kind=None,
            ),
        )

    database.add(
        TrainingState(
            user_id=current_user.id,
            deck=BLITZ_DECK,
            queue=list(
                saved_progress.queue,
            ),
        ),
    )

    try:
        database.commit()
    except IntegrityError as error:
        database.rollback()

        raise HTTPException(
            status_code=(
                status.HTTP_409_CONFLICT
            ),
            detail=t(
                "Не удалось сохранить. "
                "Попробуйте ещё раз.",
                "Could not save. Please try again.",
            ),
        ) from error

    return BlitzProgressRead(
        items=saved_progress.items,
        queue=saved_progress.queue,
        has_saved_progress=True,
    )


@app.delete(
    "/progress/blitz",
    response_model=ProgressResetResponse,
)
def reset_blitz_progress(
    current_user: CurrentUser,
    database: DatabaseSession,
) -> ProgressResetResponse:
    delete_blitz_progress(
        current_user.id,
        database,
    )

    database.commit()

    return ProgressResetResponse(
        message=t(
            "Прогресс по блицу сброшен",
            "Blitz progress has been reset",
        ),
    )


def sky_chart_result_to_read(
    result: SkyChartResult,
) -> SkyChartResultRead:
    return SkyChartResultRead(
        id=result.id,
        exercise_id=result.exercise_id,
        session_checked_at=(
            result.session_checked_at
        ),
        seed=result.seed,
        parameters=result.parameters,
        earned_score=result.earned_score,
        max_score=result.max_score,
        tasks=result.tasks,
        checked_at=as_utc(
            result.checked_at,
        ),
    )


def find_sky_chart_result(
    user_id: int,
    saved_result: SkyChartResultWrite,
    database: Session,
) -> SkyChartResult | None:
    return database.scalar(
        select(
            SkyChartResult,
        ).where(
            SkyChartResult.user_id
            == user_id,

            SkyChartResult.exercise_id
            == saved_result.exercise_id,

            SkyChartResult.session_checked_at
            == saved_result.session_checked_at,
        ),
    )


@app.get(
    "/progress/skycharts",
    response_model=SkyChartResultsRead,
)
def get_sky_chart_results(
    current_user: CurrentUser,
    database: DatabaseSession,
) -> SkyChartResultsRead:
    results = database.scalars(
        select(
            SkyChartResult,
        ).where(
            SkyChartResult.user_id
            == current_user.id,
        ).order_by(
            # Время самой проверки, а не сохранения.
            # Формат строки постоянный, поэтому
            # порядок строк — это порядок времени.
            SkyChartResult.session_checked_at.desc(),
            SkyChartResult.id.desc(),
        ).limit(
            SKY_CHART_HISTORY_LIMIT,
        ),
    ).all()

    total = database.scalar(
        select(
            func.count(SkyChartResult.id),
        ).where(
            SkyChartResult.user_id
            == current_user.id,
        ),
    ) or 0

    return SkyChartResultsRead(
        items=[
            sky_chart_result_to_read(result)
            for result in results
        ],
        total=total,
    )


@app.post(
    "/progress/skycharts",
    response_model=SkyChartResultRead,
)
def save_sky_chart_result(
    saved_result: SkyChartResultWrite,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> SkyChartResultRead:
    """
    Сохраняет итог проверенного скайчарта.

    Повторный запрос с той же проверкой
    возвращает уже сохранённую строку.
    """
    user_id = current_user.id

    existing_result = find_sky_chart_result(
        user_id,
        saved_result,
        database,
    )

    if existing_result is not None:
        return sky_chart_result_to_read(
            existing_result,
        )

    result = SkyChartResult(
        user_id=user_id,
        exercise_id=saved_result.exercise_id,
        session_checked_at=(
            saved_result.session_checked_at
        ),
        seed=saved_result.seed,
        parameters=(
            saved_result.parameters.model_dump()
        ),
        earned_score=saved_result.earned_score,
        max_score=saved_result.max_score,
        tasks=[
            task.model_dump()
            for task in saved_result.tasks
        ],
    )

    database.add(result)

    try:
        database.flush()

        # Храним только последние сохранённые
        # результаты: новый удалиться не может.
        database.execute(
            delete(
                SkyChartResult,
            ).where(
                SkyChartResult.user_id
                == user_id,

                SkyChartResult.id.not_in(
                    select(
                        SkyChartResult.id,
                    ).where(
                        SkyChartResult.user_id
                        == user_id,
                    ).order_by(
                        SkyChartResult.id.desc(),
                    ).limit(
                        SKY_CHART_RESULTS_LIMIT,
                    ),
                ),
            ).execution_options(
                synchronize_session=False,
            ),
        )

        database.commit()
    except IntegrityError as error:
        database.rollback()

        # Два одинаковых запроса пришли
        # одновременно, и второй опоздал.
        existing_result = find_sky_chart_result(
            user_id,
            saved_result,
            database,
        )

        if existing_result is None:
            raise HTTPException(
                status_code=(
                    status.HTTP_409_CONFLICT
                ),
                detail=t(
                    "Не удалось сохранить. "
                    "Попробуйте ещё раз.",
                    "Could not save. Please try again.",
                ),
            ) from error

        result = existing_result

    return sky_chart_result_to_read(result)


@app.post(
    "/progress/skycharts/complaints",
    status_code=status.HTTP_204_NO_CONTENT,
)
def send_sky_chart_complaint(
    complaint: SkyChartComplaint,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> None:
    complaint_key = f"skychart-complaint-user:{current_user.id}"

    ensure_not_limited(
        database,
        complaint_key,
        SKY_CHART_COMPLAINTS_PER_USER,
    )

    record_attempt(
        database,
        complaint_key,
    )

    try:
        send_sky_chart_complaint_email(
            current_user.login,
            complaint,
        )
    except Exception as error:
        print(f"Не удалось отправить жалобу: {error!r}")

        raise HTTPException(
            status_code=(
                status.HTTP_503_SERVICE_UNAVAILABLE
            ),
            detail=t(
                "Не удалось отправить. Попробуйте позже.",
                "Could not send. Please try again later.",
            ),
        ) from error


@app.delete(
    "/progress/skycharts",
    response_model=ProgressResetResponse,
)
def reset_sky_chart_results(
    current_user: CurrentUser,
    database: DatabaseSession,
) -> ProgressResetResponse:
    database.execute(
        delete(
            SkyChartResult,
        ).where(
            SkyChartResult.user_id
            == current_user.id,
        ),
    )

    database.commit()

    return ProgressResetResponse(
        message=t(
            "История скайчартов очищена",
            "Sky chart history has been cleared",
        ),
    )


@app.delete(
    "/progress/skycharts/{result_id}",
    response_model=ProgressResetResponse,
)
def delete_sky_chart_result(
    result_id: int,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> ProgressResetResponse:
    result = database.scalar(
        select(
            SkyChartResult,
        ).where(
            SkyChartResult.id
            == result_id,

            SkyChartResult.user_id
            == current_user.id,
        ),
    )

    # Чужой результат выглядит
    # так же, как несуществующий.
    if result is None:
        raise HTTPException(
            status_code=(
                status.HTTP_404_NOT_FOUND
            ),
            detail=t(
                "Результат не найден",
                "Result not found",
            ),
        )

    database.delete(result)
    database.commit()

    return ProgressResetResponse(
        message=t(
            "Результат удалён",
            "The result has been deleted",
        ),
    )


PrakTaskId = Annotated[
    str,
    Path(pattern=r"^Q\d{2}(S\d|[WS])?_[DT]\d{1,2}$"),
]


def get_or_create_prak_work(
    user_id: int,
    task_id: str,
    database: Session,
) -> PrakWork:
    query = select(
        PrakWork,
    ).where(
        PrakWork.user_id == user_id,
        PrakWork.task_id == task_id,
    )

    work = database.scalar(query)

    if work is not None:
        return work

    work = PrakWork(
        user_id=user_id,
        task_id=task_id,
        is_solved=False,
        cells=[],
        version=0,
    )

    database.add(work)

    try:
        database.commit()
    except IntegrityError:
        # Строку только что создал соседний запрос.
        database.rollback()

        return database.scalars(query).one()

    return work


@app.get(
    "/progress/praks",
    response_model=PrakWorksRead,
)
def get_prak_works(
    current_user: CurrentUser,
    database: DatabaseSession,
) -> PrakWorksRead:
    works = database.execute(
        select(
            PrakWork.task_id,
            PrakWork.is_solved,
            PrakWork.version,
        ).where(
            PrakWork.user_id
            == current_user.id,
        ).order_by(
            PrakWork.task_id,
        ),
    ).all()

    return PrakWorksRead(
        items=[
            PrakWorkRead(
                task_id=task_id,
                is_solved=is_solved,
                has_code=version > 0,
            )
            for task_id, is_solved, version in works
        ],
    )


@app.put(
    "/progress/praks/{task_id}/solved",
    response_model=PrakWorkRead,
)
def save_prak_solved(
    task_id: PrakTaskId,
    saved: PrakSolvedWrite,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> PrakWorkRead:
    work = get_or_create_prak_work(
        current_user.id,
        task_id,
        database,
    )

    work.is_solved = saved.is_solved
    database.commit()

    return PrakWorkRead(
        task_id=work.task_id,
        is_solved=work.is_solved,
        has_code=work.version > 0,
    )


@app.get(
    "/progress/praks/{task_id}/notebook",
    response_model=NotebookRead,
)
def get_notebook(
    task_id: PrakTaskId,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> NotebookRead:
    work = database.scalar(
        select(
            PrakWork,
        ).where(
            PrakWork.user_id
            == current_user.id,

            PrakWork.task_id
            == task_id,
        ),
    )

    if work is None or work.saved_at is None:
        return NotebookRead(
            cells=[],
            version=0,
            saved_at=None,
        )

    return NotebookRead(
        cells=work.cells,
        version=work.version,
        saved_at=as_utc(work.saved_at),
    )


@app.put(
    "/progress/praks/{task_id}/notebook",
    response_model=NotebookRead,
)
def save_notebook(
    task_id: PrakTaskId,
    saved: NotebookWrite,
    current_user: CurrentUser,
    database: DatabaseSession,
) -> NotebookRead:
    """
    Сохраняет код, если его правили от последней
    версии. Иначе 409: в браузере спросят, какой
    код оставить.
    """
    work = get_or_create_prak_work(
        current_user.id,
        task_id,
        database,
    )

    saved_at = datetime.now(timezone.utc)

    # Проверка версии и запись одним запросом:
    # из двух одновременных сохранений пройдёт одно.
    result = database.execute(
        update(
            PrakWork,
        ).where(
            PrakWork.id == work.id,
            PrakWork.version == saved.version,
        ).values(
            cells=saved.cells,
            version=saved.version + 1,
            saved_at=saved_at,
        ).execution_options(
            synchronize_session=False,
        ),
    )

    database.commit()

    if result.rowcount == 0:
        raise HTTPException(
            status_code=(
                status.HTTP_409_CONFLICT
            ),
            detail=t(
                "Код уже изменён на другом устройстве",
                "The code was changed on another device",
            ),
        )

    return NotebookRead(
        cells=saved.cells,
        version=saved.version + 1,
        saved_at=saved_at,
    )


@app.post(
    "/password-reset/request",
    response_model=PasswordResetResponse,
)
def request_password_reset(
    reset_request: PasswordResetRequest,
    request: Request,
    database: DatabaseSession,
) -> PasswordResetResponse:
    email_normalized = (
        str(reset_request.email).casefold()
    )

    ip_key = (
        "reset-ip:"
        + get_client_ip(request)
    )
    email_key = "reset-email:" + email_normalized

    ensure_not_limited(
        database,
        ip_key,
        PASSWORD_RESETS_PER_IP,
    )

    ensure_not_limited(
        database,
        email_key,
        PASSWORD_RESETS_PER_EMAIL,
    )

    record_attempt(
        database,
        ip_key,
        email_key,
    )

    user = database.scalar(
        select(User).where(
            User.email_normalized
            == email_normalized,
        ),
    )

    # Ответ одинаковый, есть аккаунт или нет:
    # по нему нельзя узнать, кто зарегистрирован.
    if user is None:
        return PasswordResetResponse(
            message=password_reset_generic_message(),
        )

    database.execute(
        delete(
            PasswordResetToken,
        ).where(
            PasswordResetToken.user_id
            == user.id,
        ),
    )

    raw_token = (
        generate_email_verification_token()
    )

    database.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=(
                hash_email_verification_token(
                    raw_token,
                )
            ),
            expires_at=(
                utc_now()
                + timedelta(
                    minutes=(
                        PASSWORD_RESET_TOKEN_MINUTES
                    ),
                )
            ),
        ),
    )

    database.commit()

    try:
        send_password_reset_email(
            email=user.email,
            login=user.login,
            reset_url=build_password_reset_url(
                raw_token,
            ),
            valid_minutes=(
                PASSWORD_RESET_TOKEN_MINUTES
            ),
        )
    except Exception as error:
        print(f"Не удалось отправить письмо: {error!r}")

        raise HTTPException(
            status_code=(
                status.HTTP_503_SERVICE_UNAVAILABLE
            ),
            detail=t(
                "Не удалось отправить письмо. "
                "Попробуйте позже.",
                "We could not send the email. "
                "Please try again later.",
            ),
        ) from error

    return PasswordResetResponse(
        message=password_reset_generic_message(),
    )


@app.post(
    "/password-reset/confirm",
    response_model=PasswordResetResponse,
)
def confirm_password_reset(
    confirmation: PasswordResetConfirm,
    database: DatabaseSession,
) -> PasswordResetResponse:
    now = utc_now()

    token_record = database.scalar(
        select(
            PasswordResetToken,
        ).where(
            PasswordResetToken.token_hash
            == hash_email_verification_token(
                confirmation.token,
            ),

            PasswordResetToken.used_at
            .is_(None),
        ),
    )

    if (
        token_record is None
        or token_record.expires_at <= now
    ):
        raise HTTPException(
            status_code=(
                status.HTTP_400_BAD_REQUEST
            ),
            detail=t(
                "Ссылка недействительна или "
                "устарела. Запросите новую.",
                "This link is invalid or has "
                "expired. Please request a new one.",
            ),
        )

    user = database.get(
        User,
        token_record.user_id,
    )

    if user is None:
        raise HTTPException(
            status_code=(
                status.HTTP_400_BAD_REQUEST
            ),
            detail=t(
                "Ссылка недействительна или "
                "устарела. Запросите новую.",
                "This link is invalid or has "
                "expired. Please request a new one.",
            ),
        )

    user.password_hash = hash_password(
        confirmation.password,
    )

    # Ссылка пришла на эту почту, значит
    # адрес заодно подтверждён.
    if user.email_verified_at is None:
        user.email_verified_at = now

    token_record.used_at = now

    database.execute(
        delete(
            PasswordResetToken,
        ).where(
            PasswordResetToken.user_id
            == user.id,

            PasswordResetToken.id
            != token_record.id,
        ),
    )

    database.commit()

    return PasswordResetResponse(
        message=t(
            "Пароль изменён",
            "Your password has been changed",
        ),
        login=user.login,
    )
