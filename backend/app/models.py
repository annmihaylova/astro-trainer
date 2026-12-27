from datetime import datetime

from sqlalchemy import (
    BigInteger,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    UniqueConstraint,
    func,
)

from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    last_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    email: Mapped[str] = mapped_column(
        String(320),
        nullable=False,
    )

    email_normalized: Mapped[str] = mapped_column(
        String(320),
        unique=True,
        index=True,
        nullable=False,
    )

    login: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
    )

    login_normalized: Mapped[str] = mapped_column(
        String(32),
        unique=True,
        index=True,
        nullable=False,
    )

    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    email_verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

class EmailVerificationToken(Base):
    __tablename__ = "email_verification_tokens"

    id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE",
        ),
        index=True,
        nullable=False,
    )

    token_hash: Mapped[str] = mapped_column(
        String(64),
        unique=True,
        index=True,
        nullable=False,
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(),
        nullable=False,
    )

    used_at: Mapped[datetime | None] = mapped_column(
        DateTime(),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        nullable=False,
    )


class LearningProgress(Base):
    __tablename__ = "learning_progress"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "deck",
            "item_id",
            name=(
                "uq_learning_progress_"
                "user_deck_item"
            ),
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE",
        ),
        index=True,
        nullable=False,
    )

    deck: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    item_id: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    streak: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    correct_answers: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    wrong_answers: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    learned: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    next_prompt_kind: Mapped[
        str | None
    ] = mapped_column(
        String(30),
        nullable=True,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

class TrainingState(Base):
    __tablename__ = "training_states"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "deck",
            name=(
                "uq_training_state_"
                "user_deck"
            ),
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE",
        ),
        index=True,
        nullable=False,
    )

    deck: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    queue: Mapped[list[str]] = mapped_column(
        JSON,
        default=list,
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )


class SkyChartResult(Base):
    """
    Итог одного проверенного скайчарта.

    Повторная отправка той же проверки не создаёт
    дубль: её узнаём по упражнению и времени
    проверки в браузере (session_checked_at).
    Если решить ту же карту заново, время будет
    другим, и появится новая строка.
    """

    __tablename__ = "sky_chart_results"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "exercise_id",
            "session_checked_at",
            name=(
                "uq_sky_chart_result_"
                "user_exercise_session"
            ),
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE",
        ),
        index=True,
        nullable=False,
    )

    exercise_id: Mapped[str] = mapped_column(
        String(120),
        nullable=False,
    )

    # Строка из браузера, только для сравнения.
    session_checked_at: Mapped[str] = mapped_column(
        String(40),
        nullable=False,
    )

    # До 2^32 - 1: в обычный INTEGER не помещается.
    seed: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
    )

    parameters: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
    )

    earned_score: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    max_score: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    # Список {"kind", "earned", "max"}.
    tasks: Mapped[list[dict]] = mapped_column(
        JSON,
        nullable=False,
    )

    checked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )


class PrakWork(Base):
    """
    Работа над задачей прака: код из ноутбука
    и отметка «решено».

    version растёт с каждым сохранением кода.
    Браузер присылает номер, от которого правил:
    если он устарел, код уже изменили на другом
    устройстве, и молча его не затираем.
    """

    __tablename__ = "prak_works"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "task_id",
            name="uq_prak_work_user_task",
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE",
        ),
        index=True,
        nullable=False,
    )

    # Например "Q26S3_D1".
    task_id: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    is_solved: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # Код ячеек по порядку. Пусто, пока его не писали.
    cells: Mapped[list[str]] = mapped_column(
        JSON,
        default=list,
        nullable=False,
    )

    version: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    # Когда последний раз сохранили код.
    saved_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )


class AuthAttempt(Base):
    """
    Попытки входа, регистрации и запроса письма.

    По ним считается ограничение частоты запросов.
    Хранится в базе, а не в памяти: на Vercel
    одновременно может работать несколько копий
    функции, и у каждой своя память.
    """

    __tablename__ = "auth_attempts"

    id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    # Например "login-user:anna" или "register-ip:1.2.3.4".
    key: Mapped[str] = mapped_column(
        String(200),
        index=True,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        index=True,
        nullable=False,
    )


class PasswordResetToken(Base):
    """
    Одноразовая ссылка для восстановления пароля.
    Хранится только хэш токена, сам токен уходит
    в письме.
    """

    __tablename__ = "password_reset_tokens"

    id: Mapped[int] = mapped_column(
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE",
        ),
        index=True,
        nullable=False,
    )

    token_hash: Mapped[str] = mapped_column(
        String(64),
        unique=True,
        index=True,
        nullable=False,
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(),
        nullable=False,
    )

    used_at: Mapped[datetime | None] = mapped_column(
        DateTime(),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        nullable=False,
    )
