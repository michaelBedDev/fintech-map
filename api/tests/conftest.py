"""Los tests de endpoints usan un Postgres de verdad (base ``finxmap_test``).

De Clerk se sustituyen el proveedor de identidad y las claves públicas, con
``dependency_overrides``: el resto es el código de producción.
"""

import base64
import os

CLERK_DOMAIN = "test.clerk.accounts.dev"
ORIGIN = "https://finxmap.test"

os.environ["FINXMAP_API_ENV_FILE"] = os.devnull
os.environ.setdefault("DB_PASSWORD", "finxmap")
os.environ["DB_NAME"] = "finxmap_test"
os.environ["CLERK_PUBLISHABLE_KEY"] = "pk_test_" + base64.b64encode(
    f"{CLERK_DOMAIN}$".encode()
).decode().rstrip("=")
os.environ["CLERK_SECRET_KEY"] = "sk_test_x"
os.environ["ALLOWED_ORIGINS"] = ORIGIN

from collections.abc import AsyncIterator
from pathlib import Path

import httpx
import pytest
from alembic import command
from alembic.config import Config
from fastapi import FastAPI
from sqlalchemy import text

from finxmap_api.core.dependencies import (
    get_chat_events,
    get_identity_provider,
    get_token_verifier,
)
from finxmap_api.core.security.clerk_token import ClerkTokenVerifier
from finxmap_api.infra.db.config import engine
from finxmap_api.infra.events.in_memory import InMemoryChatEvents
from main import create_app
from tests.fakes import FakeIdentityProvider, FakeKeys


@pytest.fixture(scope="session")
def database() -> None:
    config = Config(Path(__file__).parent.parent / "alembic.ini")
    command.downgrade(config, "base")
    command.upgrade(config, "head")


@pytest.fixture
def identity() -> FakeIdentityProvider:
    return FakeIdentityProvider()


@pytest.fixture
def events() -> InMemoryChatEvents:
    return InMemoryChatEvents()


@pytest.fixture
def verifier() -> ClerkTokenVerifier:
    return ClerkTokenVerifier(
        f"https://{CLERK_DOMAIN}", frozenset({ORIGIN}), FakeKeys()
    )


@pytest.fixture
async def app(database, identity, events, verifier) -> FastAPI:
    async with engine.begin() as connection:
        await connection.execute(text("TRUNCATE profiles CASCADE"))
    app = create_app()
    app.dependency_overrides = {
        get_identity_provider: lambda: identity,
        get_chat_events: lambda: events,
        get_token_verifier: lambda: verifier,
    }
    return app


@pytest.fixture
async def client(app) -> AsyncIterator[httpx.AsyncClient]:
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app), base_url="http://api/api/v1"
    ) as c:
        yield c
