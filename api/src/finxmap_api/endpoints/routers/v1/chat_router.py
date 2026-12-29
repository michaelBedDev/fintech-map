"""Chat global y por provincia. Leer es público; escribir requiere sesión."""

from collections.abc import AsyncIterable
from contextlib import aclosing
from typing import Annotated

from fastapi import APIRouter, Query, status
from fastapi.sse import EventSourceResponse

from finxmap_api.application.dtos.chat_dtos import (
    CanalActualizado,
    MensajeCreate,
    MensajeDTO,
)
from finxmap_api.core.dependencies import (
    ChatEventsDep,
    ChatServiceDep,
    CurrentClerkIdDep,
)

router = APIRouter(prefix="/chat", tags=["chat"])


@router.get("/messages")
async def list_messages(
    service: ChatServiceDep,
    provincia_id: Annotated[int | None, Query(ge=1, le=1000)] = None,
) -> list[MensajeDTO]:
    """Los últimos mensajes de una provincia o, sin indicarla, del chat global."""
    return await service.list_messages(provincia_id)


@router.post("/messages", status_code=status.HTTP_201_CREATED)
async def send_message(
    data: MensajeCreate, service: ChatServiceDep, clerk_id: CurrentClerkIdDep
) -> MensajeDTO:
    return await service.send_message(clerk_id, data)


@router.get("/stream", response_class=EventSourceResponse)
async def stream(events: ChatEventsDep) -> AsyncIterable[CanalActualizado]:
    """Avisa de qué canal tiene mensajes nuevos; el navegador los pide aparte."""
    async with aclosing(events.subscribe()) as subscription:
        async for event in subscription:
            yield event
