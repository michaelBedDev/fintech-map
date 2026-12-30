from datetime import timedelta

from finxmap_api.application.dtos.profile_dtos import MarkerUpdate, ProfileDTO
from finxmap_api.application.mappers.profile_mapper import to_profile_dto
from finxmap_api.application.ports.identity import IdentityProvider
from finxmap_api.application.ports.repositories import UnitOfWork
from finxmap_api.core.exceptions import ProfileNotFoundError, ProvinciaNotFoundError
from finxmap_api.core.utils.time import utcnow
from finxmap_api.domain.models import Profile

SYNC_EVERY = timedelta(days=1)


class ProfileService:
    def __init__(self, uow: UnitOfWork, identity: IdentityProvider) -> None:
        self.uow = uow
        self.identity = identity

    async def list_profiles(self) -> list[ProfileDTO]:
        return [to_profile_dto(p) for p in await self.uow.profiles.list_all()]

    async def get_or_sync(self, clerk_user_id: str) -> ProfileDTO:
        """Perfil propio. La primera vez lo crea y, después, copia el nombre y el
        avatar de Clerk una vez al día."""
        profile = await self.uow.profiles.get_by_clerk_id(clerk_user_id)
        if profile is None or profile.synced_at < utcnow() - SYNC_EVERY:
            account = await self.identity.get_x_account(clerk_user_id)
            await self.uow.profiles.upsert(clerk_user_id, account, utcnow())
            await self.uow.commit()
            profile = await self._get(clerk_user_id)
        return to_profile_dto(profile)

    async def set_provincia(self, clerk_user_id: str, nombre: str) -> ProfileDTO:
        profile = await self._get(clerk_user_id)
        provincia = await self.uow.provincias.get_by_nombre(nombre)
        if provincia is None:
            raise ProvinciaNotFoundError(nombre)

        profile.move_to(provincia)
        await self.uow.commit()
        return to_profile_dto(profile)

    async def set_marker(self, clerk_user_id: str, marker: MarkerUpdate) -> ProfileDTO:
        profile = await self._get(clerk_user_id)
        profile.marker_lat, profile.marker_lng = marker.lat, marker.lng
        await self.uow.commit()
        return to_profile_dto(profile)

    async def delete_account(self, clerk_user_id: str) -> None:
        """Borra el perfil, sus mensajes y el usuario de Clerk."""
        await self.uow.profiles.delete(await self._get(clerk_user_id))
        # Antes del commit: si Clerk falla no se borra nada y se puede reintentar.
        await self.identity.delete_user(clerk_user_id)
        await self.uow.commit()

    async def _get(self, clerk_user_id: str) -> Profile:
        profile = await self.uow.profiles.get_by_clerk_id(clerk_user_id)
        if profile is None:
            raise ProfileNotFoundError
        return profile
