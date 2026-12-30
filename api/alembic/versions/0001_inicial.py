"""Esquema inicial y provincias

Revision ID: 0001
Revises:
"""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

# (id, nombre, código INE). Los ids son los mismos que tenía la base de Supabase.
PROVINCIAS = [
    (1, "A Coruña", "15"),
    (2, "Alacant/Alicante", "03"),
    (3, "Albacete", "02"),
    (4, "Almería", "04"),
    (5, "Araba/Álava", "01"),
    (6, "Asturias", "33"),
    (7, "Badajoz", "06"),
    (8, "Barcelona", "08"),
    (9, "Bizkaia/Vizcaya", "48"),
    (10, "Burgos", "09"),
    (11, "Cantabria", "39"),
    (12, "Castelló/Castellón", "12"),
    (13, "Ceuta", "51"),
    (14, "Ciudad Real", "13"),
    (15, "Cuenca", "16"),
    (16, "Cáceres", "10"),
    (17, "Cádiz", "11"),
    (18, "Córdoba", "14"),
    (19, "Gipuzkoa/Guipúzcoa", "20"),
    (20, "Girona", "17"),
    (21, "Granada", "18"),
    (22, "Guadalajara", "19"),
    (23, "Huelva", "21"),
    (24, "Huesca", "22"),
    (25, "Illes Balears", "07"),
    (26, "Jaén", "23"),
    (27, "La Rioja", "26"),
    (28, "Las Palmas", "35"),
    (29, "León", "24"),
    (30, "Lleida", "25"),
    (31, "Lugo", "27"),
    (32, "Madrid", "28"),
    (33, "Melilla", "52"),
    (34, "Murcia", "30"),
    (35, "Málaga", "29"),
    (36, "Navarra", "31"),
    (37, "Ourense", "32"),
    (38, "Palencia", "34"),
    (39, "Pontevedra", "36"),
    (40, "Salamanca", "37"),
    (41, "Santa Cruz De Tenerife", "38"),
    (42, "Segovia", "40"),
    (43, "Sevilla", "41"),
    (44, "Soria", "42"),
    (45, "Tarragona", "43"),
    (46, "Teruel", "44"),
    (47, "Toledo", "45"),
    (48, "Valladolid", "47"),
    (49, "València/Valencia", "46"),
    (50, "Zamora", "49"),
    (51, "Zaragoza", "50"),
    (52, "Ávila", "05"),
    (53, "Andorra la Vella", "AD-01"),
]


def _timestamp(name: str) -> sa.Column:
    return sa.Column(name, sa.DateTime(timezone=True), nullable=False)


def upgrade() -> None:
    provincias = op.create_table(
        "provincias",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("nombre", sa.String, nullable=False, unique=True),
        sa.Column("codigo_ine", sa.String, nullable=False, unique=True),
    )
    op.bulk_insert(
        provincias,
        [{"id": i, "nombre": n, "codigo_ine": c} for i, n, c in PROVINCIAS],
    )

    op.create_table(
        "profiles",
        sa.Column("id", sa.Uuid, primary_key=True),
        sa.Column("x_user_id", sa.String, nullable=False, unique=True),
        sa.Column("clerk_user_id", sa.String, unique=True),
        sa.Column("username", sa.String),
        sa.Column("full_name", sa.String),
        sa.Column("avatar_url", sa.String),
        sa.Column("provincia_id", sa.Integer, sa.ForeignKey("provincias.id")),
        sa.Column("marker_lat", sa.Float),
        sa.Column("marker_lng", sa.Float),
        _timestamp("created_at"),
        _timestamp("synced_at"),
        sa.CheckConstraint(
            "(marker_lat IS NULL) = (marker_lng IS NULL)", name="chk_marker_position"
        ),
    )

    op.create_table(
        "mensajes_chat",
        sa.Column("id", sa.Uuid, primary_key=True),
        sa.Column("contenido", sa.String, nullable=False),
        sa.Column(
            "autor_id",
            sa.Uuid,
            sa.ForeignKey("profiles.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("provincia_id", sa.Integer, sa.ForeignKey("provincias.id")),
        _timestamp("created_at"),
        sa.CheckConstraint(
            "char_length(contenido) BETWEEN 1 AND 500", name="chk_contenido"
        ),
    )
    op.create_index("ix_mensajes_chat_autor_id", "mensajes_chat", ["autor_id"])
    op.create_index(
        "idx_mensajes_chat_canal", "mensajes_chat", ["provincia_id", "created_at"]
    )


def downgrade() -> None:
    op.drop_table("mensajes_chat")
    op.drop_table("profiles")
    op.drop_table("provincias")
