from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime
from sqlmodel import Field, Relationship, SQLModel

from finxmap_api.core.utils.time import utcnow
from finxmap_api.domain.models.provincia import Provincia


class Profile(SQLModel, table=True):
    __tablename__ = "profiles"
    __table_args__ = (
        CheckConstraint(
            "(marker_lat IS NULL) = (marker_lng IS NULL)", name="chk_marker_position"
        ),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    # La identidad estable es la cuenta de X; el usuario de Clerk puede recrearse.
    x_user_id: str = Field(unique=True)
    clerk_user_id: str | None = Field(default=None, unique=True)
    username: str | None = None
    full_name: str | None = None
    avatar_url: str | None = None
    provincia_id: int | None = Field(default=None, foreign_key="provincias.id")
    marker_lat: float | None = None
    marker_lng: float | None = None
    created_at: datetime = Field(
        default_factory=utcnow, sa_type=DateTime(timezone=True)
    )
    # Última vez que se copiaron nombre y avatar desde Clerk.
    synced_at: datetime = Field(default_factory=utcnow, sa_type=DateTime(timezone=True))

    provincia: Provincia | None = Relationship(
        sa_relationship_kwargs={"lazy": "joined"}
    )

    def move_to(self, provincia: Provincia) -> None:
        self.provincia = provincia
        # La posición a medida era de la provincia anterior.
        self.marker_lat = self.marker_lng = None
