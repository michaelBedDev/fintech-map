from datetime import timedelta

from finxmap_api.application.dtos.chat_dtos import (
    CanalActualizado,
    MensajeCreate,
    MensajeDTO,
)
from finxmap_api.application.ports.chat_events import ChatEvents
from finxmap_api.application.ports.repositories import UnitOfWork
from finxmap_api.core.exceptions import (
    ProfileNotFoundError,
    ProvinciaNotSelectedError,
    TooManyMessagesError,
)
from finxmap_api.core.utils.time import utcnow
from finxmap_api.domain.models import Mensaje

PAGE_SIZE = 50
# Lo que puede escribir una persona, sumando todos los canales.
MAX_MESSAGES = 20
MAX_MESSAGES_WINDOW = timedelta(minutes=1)


class ChatService:
    def __init__(self, uow: UnitOfWork, events: ChatEvents) -> None:
        self.uow = uow
        self.events = events

    async def list_messages(self, provincia_id: int | None) -> list[MensajeDTO]:
        mensajes = await self.uow.mensajes.list_latest(provincia_id, PAGE_SIZE)
        return [MensajeDTO.model_validate(m) for m in mensajes]

    async def send_message(self, clerk_user_id: str, data: MensajeCreate) -> MensajeDTO:
        autor = await self.uow.profiles.get_by_clerk_id(clerk_user_id)
        if autor is None:
            raise ProfileNotFoundError
        # La provincia sale del perfil: nadie escribe en el chat de otra.
        if data.canal == "provincia" and autor.provincia_id is None:
            raise ProvinciaNotSelectedError
        since = utcnow() - MAX_MESSAGES_WINDOW
        if await self.uow.mensajes.count_since(autor.id, since) >= MAX_MESSAGES:
            raise TooManyMessagesError

        mensaje = Mensaje(
            contenido=data.contenido,
            autor_id=autor.id,
            autor=autor,
            provincia_id=autor.provincia_id if data.canal == "provincia" else None,
        )
        self.uow.mensajes.add(mensaje)
        await self.uow.commit()

        self.events.publish(CanalActualizado(provincia_id=mensaje.provincia_id))
        return MensajeDTO.model_validate(mensaje)
