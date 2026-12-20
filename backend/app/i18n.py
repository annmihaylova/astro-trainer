"""
Язык ответов backend: русский или английский.

Сайт передаёт выбор пользователя в заголовке
Accept-Language ("ru" или "en"). Значение,
начинающееся с "en", — английский, всё остальное
(и отсутствие заголовка) — русский.

Язык хранится в ContextVar, поэтому t() работает
и там, где нет объекта запроса: в валидаторах
Pydantic, в rate_limit и при отправке писем.
"""

from contextvars import ContextVar
from typing import Literal

from starlette.types import ASGIApp, Receive, Scope, Send


Language = Literal["ru", "en"]

DEFAULT_LANGUAGE: Language = "ru"

current_language: ContextVar[Language] = ContextVar(
    "current_language",
    default=DEFAULT_LANGUAGE,
)


def parse_accept_language(
    header_value: str | None,
) -> Language:
    if header_value and header_value.strip().lower().startswith("en"):
        return "en"

    return DEFAULT_LANGUAGE


def get_language() -> Language:
    return current_language.get()


def t(
    ru_text: str,
    en_text: str,
) -> str:
    """
    Возвращает текст на языке текущего запроса.
    """
    if current_language.get() == "en":
        return en_text

    return ru_text


class LanguageMiddleware:
    """
    Чистый ASGI-middleware: выставляет язык до
    разбора тела запроса и вызова обработчика.
    """

    def __init__(
        self,
        app: ASGIApp,
    ) -> None:
        self.app = app

    async def __call__(
        self,
        scope: Scope,
        receive: Receive,
        send: Send,
    ) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        header_value: str | None = None

        for name, value in scope.get("headers", []):
            if name == b"accept-language":
                header_value = value.decode("latin-1")
                break

        token = current_language.set(
            parse_accept_language(header_value),
        )

        try:
            await self.app(scope, receive, send)
        finally:
            current_language.reset(token)
