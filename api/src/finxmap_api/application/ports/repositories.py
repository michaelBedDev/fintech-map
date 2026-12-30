"""Puertos de persistencia: un repositorio por agregado y la unidad de trabajo.

Los servicios dependen de estos Protocols; las implementaciones SQL viven en
``infra/repositories/`` y las agrupa ``SqlUnitOfWork``. Los repositorios no
confirman nada: la transacción la cierra el servicio con ``UnitOfWork.commit``.
"""

from datetime import datetime
from typing import Protocol
from uuid import UUID

from finxmap_api.application.ports.identity import XAccount
from finxmap_api.domain.models import Mensaje, Profile, Provincia


class ProfileRepository(Protocol):
    async def list_all(self) -> list[Profile]: ...

    async def get_by_clerk_id(self, clerk_user_id: str) -> Profile | None: ...

    async def upsert(
        self, clerk_user_id: str, account: XAccount, synced_at: datetime
    ) -> None:
        """Crea o actualiza el perfil de esa cuenta de X."""
        ...

    async def delete(self, profile: Profile) -> None: ...


class ProvinciaRepository(Protocol):
    async def get_by_nombre(self, nombre: str) -> Provincia | None: ...


class MensajeRepository(Protocol):
    async def list_latest(self, provincia_id: int | None, limit: int) -> list[Mensaje]:
        """Los últimos del canal (None = global), del más antiguo al más nuevo."""
        ...

    async def count_since(self, autor_id: UUID, since: datetime) -> int: ...

    def add(self, mensaje: Mensaje) -> None: ...


class UnitOfWork(Protocol):
    """Todos los repositorios sobre una misma transacción."""

    @property
    def profiles(self) -> ProfileRepository: ...
    @property
    def provincias(self) -> ProvinciaRepository: ...
    @property
    def mensajes(self) -> MensajeRepository: ...

    async def commit(self) -> None: ...
