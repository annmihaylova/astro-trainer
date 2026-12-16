from collections.abc import Generator
from os import getenv
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import (
    create_engine,
    event,
)
from sqlalchemy.orm import (
    DeclarativeBase,
    Session,
    sessionmaker,
)


BACKEND_DIRECTORY = (
    Path(__file__).resolve().parent.parent
)

load_dotenv(
    BACKEND_DIRECTORY / ".env",
)


def normalize_database_url(
    url: str,
) -> str:
    """
    Neon и другие хостинги выдают адрес вида
    postgres:// или postgresql://. SQLAlchemy
    нужно явно указать драйвер psycopg (v3).
    """
    for prefix in (
        "postgres://",
        "postgresql://",
    ):
        if url.startswith(prefix):
            return (
                "postgresql+psycopg://"
                + url[len(prefix):]
            )

    return url


raw_database_url = getenv("DATABASE_URL")

if (
    raw_database_url is None
    and getenv("VERCEL")
):
    # На Vercel файловая система только для чтения,
    # SQLite там работать не будет.
    raise RuntimeError(
        "На Vercel нужна переменная DATABASE_URL "
        "с адресом PostgreSQL",
    )


DATABASE_URL = normalize_database_url(
    raw_database_url
    or (
        "sqlite:///"
        + (
            BACKEND_DIRECTORY
            / "astro_trainer.db"
        ).as_posix()
    ),
)


is_sqlite_database = (
    DATABASE_URL.startswith("sqlite")
)


engine_options: dict = {
    "pool_pre_ping": True,
}


if not is_sqlite_database:
    # Serverless-функция может «заснуть» между
    # запросами, поэтому держим мало соединений
    # и не используем слишком старые.
    engine_options["pool_size"] = 2
    engine_options["max_overflow"] = 3
    engine_options["pool_recycle"] = 300


if is_sqlite_database:
    engine_options["connect_args"] = {
        "check_same_thread": False,
    }


engine = create_engine(
    DATABASE_URL,
    **engine_options,
)


if is_sqlite_database:
    @event.listens_for(
        engine,
        "connect",
    )
    def enable_sqlite_foreign_keys(
        dbapi_connection,
        _connection_record,
    ) -> None:
        cursor = dbapi_connection.cursor()

        cursor.execute(
            "PRAGMA foreign_keys=ON",
        )

        cursor.close()


SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


def get_database_session(
) -> Generator[Session, None, None]:
    database = SessionLocal()

    try:
        yield database
    finally:
        database.close()