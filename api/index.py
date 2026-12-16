"""
Точка входа backend на Vercel.

Vercel запускает этот файл как Python-функцию по адресу /api.
Правило в vercel.json переписывает /api/<путь> на /api/index
и передаёт исходный путь в параметре __path, поэтому здесь
путь восстанавливается до того вида, который ждёт FastAPI:
/api/login -> /login.

Локально backend по-прежнему запускается из папки backend:
python -m uvicorn app.main:app --reload
"""

import sys
from pathlib import Path
from urllib.parse import parse_qsl, urlencode


BACKEND_DIRECTORY = Path(__file__).resolve().parent.parent / "backend"

sys.path.insert(0, str(BACKEND_DIRECTORY))

from app.database import Base, engine  # noqa: E402
from app.main import app as backend_app  # noqa: E402


# На Vercel lifespan может не запуститься, поэтому таблицы
# создаются при холодном старте функции. create_all ничего
# не меняет, если таблицы уже есть.
Base.metadata.create_all(bind=engine)


API_PREFIX = "/api"
ORIGINAL_PATH_PARAMETER = "__path"


def restore_path(scope: dict) -> dict:
    scope = dict(scope)
    path = scope.get("path", "/")

    query = parse_qsl(
        scope.get("query_string", b"").decode("latin-1"),
        keep_blank_values=True,
    )
    original_paths = [
        value
        for key, value in query
        if key == ORIGINAL_PATH_PARAMETER
    ]

    if original_paths:
        path = "/" + original_paths[0].lstrip("/")
        query = [
            (key, value)
            for key, value in query
            if key != ORIGINAL_PATH_PARAMETER
        ]
        scope["query_string"] = urlencode(query).encode("latin-1")
    elif path == API_PREFIX or path.startswith(API_PREFIX + "/"):
        path = path[len(API_PREFIX):] or "/"

    scope["path"] = path
    scope["raw_path"] = path.encode("utf-8")
    scope["root_path"] = ""

    return scope


async def app(scope, receive, send):
    if scope["type"] in ("http", "websocket"):
        scope = restore_path(scope)

    await backend_app(scope, receive, send)
