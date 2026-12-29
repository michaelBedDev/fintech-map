"""Perfil del usuario actual (`/me`). Todo requiere sesión de Clerk (Bearer)."""

from fastapi import APIRouter, status

from finxmap_api.application.dtos.profile_dtos import (
    MarkerUpdate,
    ProfileDTO,
    ProvinciaUpdate,
)
from finxmap_api.core.dependencies import CurrentClerkIdDep, ProfileServiceDep

router = APIRouter(prefix="/me", tags=["me"])


@router.get("")
async def get_me(service: ProfileServiceDep, clerk_id: CurrentClerkIdDep) -> ProfileDTO:
    """Perfil propio; lo crea la primera vez que se entra."""
    return await service.get_or_sync(clerk_id)


@router.put("/provincia")
async def set_provincia(
    data: ProvinciaUpdate, service: ProfileServiceDep, clerk_id: CurrentClerkIdDep
) -> ProfileDTO:
    return await service.set_provincia(clerk_id, data.nombre)


@router.put("/marker")
async def set_marker(
    data: MarkerUpdate, service: ProfileServiceDep, clerk_id: CurrentClerkIdDep
) -> ProfileDTO:
    return await service.set_marker(clerk_id, data)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def delete_me(service: ProfileServiceDep, clerk_id: CurrentClerkIdDep) -> None:
    await service.delete_account(clerk_id)
