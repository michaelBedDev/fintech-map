"""Un error de verdad, desde la petición hasta lo que saldría hacia Sentry."""

import logging

import httpx
import pytest
import sentry_sdk
from sentry_sdk.transport import Transport

from finxmap_api.core.dependencies import get_profile_service
from finxmap_api.core.sentry import init_sentry
from finxmap_api.core.settings import settings
from tests.fakes import auth

IP = "203.0.113.7"


class FakeTransport(Transport):
    def __init__(self) -> None:
        super().__init__()
        self.events = []
        self.raw = b""

    def capture_envelope(self, envelope) -> None:
        self.raw += envelope.serialize()
        if event := envelope.get_event():
            self.events.append(event)


@pytest.fixture
def sent(monkeypatch):
    monkeypatch.setattr(settings, "SENTRY_DSN", "https://clave@sentry.test/1")
    init_sentry()
    client = sentry_sdk.get_client()
    client.transport = FakeTransport()
    yield client.transport
    sentry_sdk.get_global_scope().set_client(None)


async def test_unexpected_error_is_sent_without_personal_data(app, sent):
    class BrokenService:
        async def set_provincia(self, _clerk_id, nombre):
            secreto = f"variable {nombre}"
            raise RuntimeError("se ha roto") from ValueError(len(secreto))

    app.dependency_overrides[get_profile_service] = BrokenService
    headers = auth() | {
        "CF-Connecting-IP": IP,
        "X-Forwarded-For": IP,
        "Cookie": "__session=galleta",
    }
    transport = httpx.ASGITransport(app, raise_app_exceptions=False, client=(IP, 1))
    async with httpx.AsyncClient(transport=transport, base_url="http://api") as c:
        response = await c.put(
            "/api/v1/me/provincia", json={"nombre": "Lugo"}, headers=headers
        )

    assert response.status_code == 500
    # La línea de acceso de uvicorn, que lleva la IP.
    logging.getLogger("uvicorn.access").warning('%s - "PUT /me/provincia"', IP)
    sentry_sdk.flush()

    [event] = sent.events
    assert event["exception"]["values"][-1]["value"] == "se ha roto"
    assert event["request"]["url"].endswith("/api/v1/me/provincia")
    token = headers["Authorization"].removeprefix("Bearer ")
    for private in (IP, token, "galleta", "Lugo", "user_1"):
        assert private.encode() not in sent.raw


async def test_clerk_failure_is_sent(client, identity, sent):
    await client.get("/me", headers=auth())
    identity.down = True
    assert (await client.delete("/me", headers=auth())).status_code == 502
    [event] = sent.events
    assert event["exception"]["values"][-1]["type"] == "IdentityProviderError"


async def test_user_errors_are_not_sent(client, sent):
    assert (await client.get("/me")).status_code == 401
    response = await client.put("/me/provincia", json={}, headers=auth())
    assert response.status_code == 422
    assert sent.events == []
