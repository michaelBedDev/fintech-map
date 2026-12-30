"""Pasa los perfiles y mensajes de un volcado de Supabase a la base nueva.

    python scripts/import_supabase.py supabase.sql [storage.zip] > import.sql
    psql ... < import.sql

Vale el ``pg_dump`` de DEPLOY.md o un backup completo del panel (.backup.gz). No
hace falta restaurarlo: aquí solo se leen los bloques COPY de tres tablas. Del
resto (emails, sesiones, contraseñas) no sale nada, pero ``import.sql`` lleva
nombres e ids de X: no debe acabar en el repo.

``storage.zip`` son las fotos guardadas en Supabase (*Download backups* → storage).
Van dentro de ``avatar_url`` como ``data:``, sin alojarlas en ningún sitio: pesan
unos 2 KB y las sustituye la de Clerk cuando la persona vuelve a entrar.
"""

import base64
import gzip
import re
import sys
import zipfile
from collections.abc import Iterator
from pathlib import Path

# Lo único que se copia de la base antigua.
TABLES = {
    "auth.identities": ("user_id", "provider", "provider_id", "created_at"),
    "public.profiles": (
        "id",
        "username",
        "full_name",
        "avatar_url",
        "provincia_id",
        "marker_lat",
        "marker_lng",
    ),
    "public.mensajes_chat": (
        "id",
        "contenido",
        "autor_id",
        "provincia_id",
        "created_at",
    ),
}
X_PROVIDERS = ("twitter", "x")  # OAuth 1.0a y 2.0: el id de usuario es el mismo

PHOTO = re.compile(r"avatars/([0-9a-f-]{36})/avatar\.\w+$")
COPY = re.compile(r"COPY (\S+) \((.+)\) FROM stdin;")

HEADER = r"""\set ON_ERROR_STOP on
SET client_encoding = 'UTF8';
BEGIN;
CREATE TEMP TABLE old_identities (
    user_id uuid, provider text, provider_id text, created_at timestamptz
) ON COMMIT DROP;
CREATE TEMP TABLE old_profiles (
    id uuid, username text, full_name text, avatar_url text,
    provincia_id int, marker_lat float, marker_lng float
) ON COMMIT DROP;
CREATE TEMP TABLE old_mensajes_chat (
    id uuid, contenido text, autor_id uuid, provincia_id int, created_at timestamptz
) ON COMMIT DROP;
"""

# Los perfiles sin cuenta de X son los 150 usuarios de prueba del seed antiguo.
# `clerk_user_id` queda vacío: se rellena cuando la persona vuelve a entrar.
FOOTER = r"""
-- Una cuenta de X puede tener dos usuarios antiguos: gana el que eligió provincia.
INSERT INTO profiles (id, x_user_id, username, full_name, avatar_url,
                      provincia_id, marker_lat, marker_lng, created_at, synced_at)
SELECT DISTINCT ON (i.provider_id)
    p.id, i.provider_id, p.username, p.full_name, p.avatar_url,
    p.provincia_id, p.marker_lat, p.marker_lng, coalesce(i.created_at, now()), now()
FROM old_profiles p
JOIN old_identities i ON i.user_id = p.id
ORDER BY i.provider_id, p.provincia_id IS NULL, i.created_at DESC
ON CONFLICT DO NOTHING;

-- Por cuenta de X y no por id: quien ya haya entrado en la web nueva tiene otro.
INSERT INTO mensajes_chat (id, contenido, autor_id, provincia_id, created_at)
SELECT m.id, m.contenido, p.id, m.provincia_id, coalesce(m.created_at, now())
FROM old_mensajes_chat m
JOIN old_identities i ON i.user_id = m.autor_id
JOIN profiles p ON p.x_user_id = i.provider_id
WHERE m.contenido <> ''
ON CONFLICT DO NOTHING;

SELECT
    (SELECT count(*) FROM old_profiles) AS perfiles_en_backup,
    (SELECT count(*) FROM old_profiles
      WHERE id NOT IN (SELECT user_id FROM old_identities)) AS sin_cuenta_de_x,
    (SELECT count(*) FROM profiles) AS perfiles_ahora,
    (SELECT count(*) FROM old_mensajes_chat) AS mensajes_en_backup,
    (SELECT count(*) FROM mensajes_chat) AS mensajes_ahora;
COMMIT;
"""


def read_tables(path: Path) -> dict[str, list[list[str]]]:
    """Filas de ``TABLES`` con los campos tal cual, escapados para COPY."""
    with path.open("rb") as f:
        magic = f.read(5)
    if magic == b"PGDMP":
        sys.exit("Formato binario: conviértelo con `pg_restore -f backup.sql ARCHIVO`")

    opener = gzip.open if magic.startswith(b"\x1f\x8b") else open
    tables: dict[str, list[list[str]]] = {}
    with opener(path, "rt", encoding="utf-8", newline="\n") as lines:
        for line in lines:
            if not (copy := COPY.match(line.replace('"', ""))):
                continue
            rows = _rows(lines)
            if (table := copy[1]) not in TABLES:
                for _ in rows:  # hay que consumirlas: podrían parecer un COPY
                    pass
                continue
            columns = copy[2].split(", ")
            wanted = [columns.index(c) for c in TABLES[table]]
            tables[table] = [[row[i] for i in wanted] for row in rows]
    return tables


def _rows(lines: Iterator[str]) -> Iterator[list[str]]:
    for line in lines:
        if line == "\\.\n":
            return
        yield line.removesuffix("\n").split("\t")


def read_photos(path: Path) -> dict[str, str]:
    """Fotos por id de perfil: están en ``.../avatars/<id>/avatar.<ext>``."""
    photos = {}
    with zipfile.ZipFile(path) as storage:
        for name in storage.namelist():
            if not (match := PHOTO.search(name)):
                continue
            data = storage.read(name)
            kind = "png" if data.startswith(b"\x89PNG") else "jpeg"
            encoded = base64.b64encode(data).decode()
            photos[match[1]] = f"data:image/{kind};base64,{encoded}"
    return photos


def main() -> None:
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    tables = read_tables(Path(sys.argv[1]))
    if missing := TABLES.keys() - tables.keys():
        sys.exit(f"El backup no trae: {', '.join(sorted(missing))}")

    identities = [r for r in tables["auth.identities"] if r[1] in X_PROVIDERS]
    # Sin el id numérico de X nadie recuperaría su perfil al volver a entrar.
    if not identities or not all(r[2].isdecimal() for r in identities):
        sys.exit("auth.identities no trae los ids numéricos de X")
    tables["auth.identities"] = identities

    # Las URL antiguas no sirven: las de X ya dan 404 y las de Supabase lo harán.
    photos = read_photos(Path(sys.argv[2])) if len(sys.argv) == 3 else {}
    avatar = TABLES["public.profiles"].index("avatar_url")
    for row in tables["public.profiles"]:
        row[avatar] = photos.get(row[0], "\\N")

    sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[union-attr]
    print(HEADER)
    for table, columns in TABLES.items():
        target = "old_" + table.split(".")[1]
        print(f"COPY {target} ({', '.join(columns)}) FROM stdin;")
        for row in tables[table]:
            print("\t".join(row))
        print("\\.\n")
    print(FOOTER)


if __name__ == "__main__":
    main()
