from dataclasses import asdict
from datetime import datetime

from sqlalchemy.dialects.postgresql import insert
from sqlmodel import col, select
from sqlmodel.ext.asyncio.session import AsyncSession

from finxmap_api.application.ports.identity import XAccount
from finxmap_api.domain.models import Profile


class SqlProfileRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_all(self) -> list[Profile]:
        stmt = select(Profile).order_by(col(Profile.created_at).desc())
        return list((await self.session.exec(stmt)).all())

    async def get_by_clerk_id(self, clerk_user_id: str) -> Profile | None:
        # populate_existing: tras un upsert, la sesión aún guarda la fila vieja.
        stmt = (
            select(Profile)
            .where(Profile.clerk_user_id == clerk_user_id)
            .execution_options(populate_existing=True)
        )
        return (await self.session.exec(stmt)).one_or_none()

    async def upsert(
        self, clerk_user_id: str, account: XAccount, synced_at: datetime
    ) -> None:
        # Conflicto por cuenta de X: aguanta dos pestañas entrando a la vez y
        # recupera el perfil si el usuario de Clerk se ha recreado.
        data = {
            **asdict(account),
            "clerk_user_id": clerk_user_id,
            "synced_at": synced_at,
        }
        await self.session.exec(
            insert(Profile)
            .values(**data)
            .on_conflict_do_update(index_elements=["x_user_id"], set_=data)
        )

    async def delete(self, profile: Profile) -> None:
        await self.session.delete(profile)
        await self.session.flush()
