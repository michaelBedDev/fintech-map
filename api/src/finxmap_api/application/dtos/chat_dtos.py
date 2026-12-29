from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, StringConstraints

from finxmap_api.application.dtos.text import Storable


class MensajeCreate(BaseModel):
    canal: Literal["provincia", "global"]
    contenido: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1, max_length=500),
        Storable,
    ]


class AutorDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    username: str | None
    full_name: str | None
    avatar_url: str | None


class MensajeDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    contenido: str
    autor_id: UUID
    autor: AutorDTO
    provincia_id: int | None
    created_at: datetime


class CanalActualizado(BaseModel):
    """Aviso de que hay mensajes nuevos en un canal (None = global)."""

    provincia_id: int | None
