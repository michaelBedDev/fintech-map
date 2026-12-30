from sqlmodel import Field, SQLModel


class Provincia(SQLModel, table=True):
    __tablename__ = "provincias"

    id: int = Field(primary_key=True)
    # Coincide con el nombre de la provincia en el GeoJSON del mapa.
    nombre: str = Field(unique=True)
    codigo_ine: str = Field(unique=True)
