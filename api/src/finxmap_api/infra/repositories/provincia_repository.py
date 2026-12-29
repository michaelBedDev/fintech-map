from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from finxmap_api.domain.models import Provincia


class SqlProvinciaRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_nombre(self, nombre: str) -> Provincia | None:
        stmt = select(Provincia).where(Provincia.nombre == nombre)
        return (await self.session.exec(stmt)).one_or_none()
