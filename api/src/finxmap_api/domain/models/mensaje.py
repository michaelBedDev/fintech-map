from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, Index
from sqlmodel import Field, Relationship, SQLModel

from finxmap_api.core.utils.time import utcnow
from finxmap_api.domain.models.profile import Profile


class Mensaje(SQLModel, table=True):
    __tablename__ = "mensajes_chat"
    __table_args__ = (
        CheckConstraint(
            "char_length(contenido) BETWEEN 1 AND 500", name="chk_contenido"
        ),
        Index("idx_mensajes_chat_canal", "provincia_id", "created_at"),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    contenido: str
    autor_id: UUID = Field(foreign_key="profiles.id", ondelete="CASCADE", index=True)
    # NULL = chat global.
    provincia_id: int | None = Field(default=None, foreign_key="provincias.id")
    created_at: datetime = Field(
        default_factory=utcnow, sa_type=DateTime(timezone=True)
    )

    autor: Profile = Relationship(
        sa_relationship_kwargs={"lazy": "joined", "innerjoin": True}
    )
