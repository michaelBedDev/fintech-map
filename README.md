# FinXMap

Mapa de España y Andorra donde la comunidad de X se ubica en su provincia y
charla en un chat por provincia y otro global.

| Carpeta | Qué es |
| --- | --- |
| [`web/`](web) | React 19, Vite, TanStack Router y Query, Tailwind, Leaflet |
| [`api/`](api) | FastAPI, SQLModel, Alembic, PostgreSQL |

Se entra solo con X, a través de [Clerk](https://clerk.com). Para ponerlo en
producción, ver [DEPLOY.md](DEPLOY.md).

## Desarrollo

Hacen falta Docker, [uv](https://docs.astral.sh/uv/), Node 22, pnpm y una
aplicación de Clerk en modo desarrollo (gratis) con X como único método de
entrada. En desarrollo Clerk pone sus propias credenciales de X.

```bash
docker compose -f docker-compose.dev.yml up -d

cd api
cp .env.example .env              # claves de Clerk
uv run alembic upgrade head
docker compose -f ../docker-compose.dev.yml exec -T db psql -U finxmap < seed.sql   # opcional: 150 usuarios de prueba
uv run uvicorn main:app --reload --timeout-graceful-shutdown 1   # http://localhost:8000/api/docs

cd web
cp .env.example .env.local        # clave pública de Clerk
pnpm install
pnpm dev                          # http://localhost:3000
```

### Comprobaciones

```bash
cd api && uv run ruff check . && uv run mypy && uv run pytest   # necesita la base finxmap_test
cd web && pnpm typecheck && pnpm test && pnpm build
```

La base de los tests se crea una vez:
`docker compose -f docker-compose.dev.yml exec db createdb -U finxmap finxmap_test`

## Arquitectura

### API

Por capas; cada una solo conoce a las de más adentro.

```
endpoints/     routers HTTP
application/   servicios (casos de uso), DTOs y puertos (interfaces)
domain/        modelos
infra/         lo que implementa los puertos: Postgres, Clerk y avisos del chat
core/          configuración, dependencias, seguridad y errores
```

### Web

```
routes/        una página por archivo: solo componen
app/           arranque, proveedores y cabecera
features/      auth, profiles, map, chat
shared/        cliente HTTP, componentes base y utilidades
```

Dentro de cada feature: `api/` habla con el servidor, `hooks/` tiene el estado,
`components/` pinta, y `lib/` o `model/` son funciones puras. Las features se
usan entre ellas solo a través de su `index.ts`, y `shared/` no importa ninguna.
Que detrás del inicio de sesión está Clerk solo lo saben `features/auth`,
`shared/api/httpClient.ts` y `app/Providers.tsx`.

### Chat en tiempo real

`GET /api/v1/chat/stream` (Server-Sent Events) solo avisa de qué canal tiene
mensajes nuevos; el navegador vuelve a pedir ese canal. Los avisos viven en la
memoria de la API, así que tiene que correr en **un solo proceso**.
