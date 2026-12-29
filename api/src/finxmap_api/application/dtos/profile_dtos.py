from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, Field

from finxmap_api.application.dtos.text import Storable


class ProfileDTO(BaseModel):
    id: UUID
    username: str | None
    full_name: str | None
    avatar_url: str | None
    provincia_id: int | None
    provincia: str | None
    marker_lat: float | None
    marker_lng: float | None


class ProvinciaUpdate(BaseModel):
    nombre: Annotated[str, Storable]


class MarkerUpdate(BaseModel):
    lat: Annotated[float, Field(ge=-90, le=90)]
    lng: Annotated[float, Field(ge=-180, le=180)]
