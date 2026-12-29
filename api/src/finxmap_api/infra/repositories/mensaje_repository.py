from sqlmodel import col, select
from sqlmodel.ext.asyncio.session import AsyncSession

from finxmap_api.domain.models import Mensaje


class SqlMensajeRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_latest(self, provincia_id: int | None, limit: int) -> list[Mensaje]:
        stmt = (
            select(Mensaje)
            # Con None genera IS NULL (el chat global) y usa el índice del canal.
            .where(col(Mensaje.provincia_id) == provincia_id)
            .order_by(col(Mensaje.created_at).desc())
            .limit(limit)
        )
        return list(reversed((await self.session.exec(stmt)).all()))

    def add(self, mensaje: Mensaje) -> None:
        self.session.add(mensaje)
