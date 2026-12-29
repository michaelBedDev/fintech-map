import asyncio

from alembic import context
from sqlalchemy import Connection
from sqlmodel import SQLModel

import finxmap_api.domain.models  # noqa: F401  (registra las tablas)
from finxmap_api.infra.db.config import engine


def run(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=SQLModel.metadata)
    with context.begin_transaction():
        context.run_migrations()


async def main() -> None:
    async with engine.connect() as connection:
        await connection.run_sync(run)
        await connection.commit()
    await engine.dispose()


asyncio.run(main())
