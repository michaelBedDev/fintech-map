from sqlmodel.ext.asyncio.session import AsyncSession

from finxmap_api.infra.repositories.mensaje_repository import SqlMensajeRepository
from finxmap_api.infra.repositories.profile_repository import SqlProfileRepository
from finxmap_api.infra.repositories.provincia_repository import SqlProvinciaRepository


class SqlUnitOfWork:
    """Implementa ``UnitOfWork`` sobre una ``AsyncSession``."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self.profiles = SqlProfileRepository(session)
        self.provincias = SqlProvinciaRepository(session)
        self.mensajes = SqlMensajeRepository(session)

    async def commit(self) -> None:
        await self._session.commit()
