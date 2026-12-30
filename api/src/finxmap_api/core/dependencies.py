"""Cableado: qué implementación recibe cada servicio."""

from functools import lru_cache
from typing import Annotated

import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlmodel.ext.asyncio.session import AsyncSession

from finxmap_api.application.ports.chat_events import ChatEvents
from finxmap_api.application.ports.identity import IdentityProvider
from finxmap_api.application.ports.repositories import UnitOfWork
from finxmap_api.application.services import ChatService, ProfileService
from finxmap_api.core.exceptions import InvalidSessionError
from finxmap_api.core.security.clerk_token import ClerkTokenVerifier
from finxmap_api.core.settings import settings
from finxmap_api.infra.clerk.identity_provider import ClerkIdentityProvider
from finxmap_api.infra.db.config import get_async_session
from finxmap_api.infra.events.in_memory import InMemoryChatEvents
from finxmap_api.infra.repositories import SqlUnitOfWork


# ============================================================
# Infraestructura
# ============================================================
def get_uow(
    session: Annotated[AsyncSession, Depends(get_async_session)],
) -> UnitOfWork:
    return SqlUnitOfWork(session)


UnitOfWorkDep = Annotated[UnitOfWork, Depends(get_uow)]


@lru_cache
def get_identity_provider() -> IdentityProvider:
    return ClerkIdentityProvider(settings.CLERK_SECRET_KEY.get_secret_value())


IdentityProviderDep = Annotated[IdentityProvider, Depends(get_identity_provider)]


@lru_cache  # uno por proceso: lo comparten quien publica y quien escucha
def get_chat_events() -> ChatEvents:
    return InMemoryChatEvents()


ChatEventsDep = Annotated[ChatEvents, Depends(get_chat_events)]


# ============================================================
# Servicios
# ============================================================
def get_profile_service(
    uow: UnitOfWorkDep, identity: IdentityProviderDep
) -> ProfileService:
    return ProfileService(uow, identity)


ProfileServiceDep = Annotated[ProfileService, Depends(get_profile_service)]


def get_chat_service(uow: UnitOfWorkDep, events: ChatEventsDep) -> ChatService:
    return ChatService(uow, events)


ChatServiceDep = Annotated[ChatService, Depends(get_chat_service)]


# ============================================================
# Sesión
# ============================================================
bearer_scheme = HTTPBearer(auto_error=False)


@lru_cache
def get_token_verifier() -> ClerkTokenVerifier:
    issuer = settings.clerk_issuer
    return ClerkTokenVerifier(
        issuer=issuer,
        allowed_origins=settings.allowed_origins,
        keys=jwt.PyJWKClient(f"{issuer}/.well-known/jwks.json"),
    )


# `def` y no `async def`: verificar puede descargar claves de forma bloqueante, y
# así FastAPI lo ejecuta en un hilo aparte.
def get_current_clerk_id(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    verifier: Annotated[ClerkTokenVerifier, Depends(get_token_verifier)],
) -> str:
    if credentials is None:
        raise InvalidSessionError("Falta iniciar sesión")
    return verifier.verify(credentials.credentials)


CurrentClerkIdDep = Annotated[str, Depends(get_current_clerk_id)]
