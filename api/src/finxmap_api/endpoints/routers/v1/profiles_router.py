"""Perfiles públicos: lo que se pinta en el mapa."""

from fastapi import APIRouter

from finxmap_api.application.dtos.profile_dtos import ProfileDTO
from finxmap_api.core.dependencies import ProfileServiceDep

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.get("")
async def list_profiles(service: ProfileServiceDep) -> list[ProfileDTO]:
    return await service.list_profiles()
