"""Traduce las excepciones de dominio a respuestas HTTP.

Los servicios lanzan la excepción y aquí se decide el status. El cuerpo es
``{"detail": str(exc)}``, el mismo formato que usa ``HTTPException``.
"""

from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from finxmap_api.core.exceptions import (
    IdentityProviderError,
    InvalidSessionError,
    NotAnXAccountError,
    ProfileNotFoundError,
    ProvinciaNotFoundError,
    ProvinciaNotSelectedError,
    TooManyMessagesError,
)

_EXCEPTION_STATUS: dict[type[Exception], int] = {
    InvalidSessionError: 401,
    NotAnXAccountError: 403,
    ProfileNotFoundError: 404,
    ProvinciaNotFoundError: 404,
    ProvinciaNotSelectedError: 409,
    TooManyMessagesError: 429,
    IdentityProviderError: 502,
}


def _make_handler(
    status_code: int,
) -> Callable[[Request, Exception], Awaitable[JSONResponse]]:
    async def handler(_request: Request, exc: Exception) -> JSONResponse:
        return JSONResponse(status_code=status_code, content={"detail": str(exc)})

    return handler


async def _invalid_request(_request: Request, _exc: Exception) -> JSONResponse:
    """La respuesta de FastAPI repite lo recibido, y con un NaN ni se puede generar."""
    return JSONResponse(status_code=422, content={"detail": "Datos no válidos"})


def register_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(RequestValidationError, _invalid_request)
    for exc_type, status_code in _EXCEPTION_STATUS.items():
        app.add_exception_handler(exc_type, _make_handler(status_code))
