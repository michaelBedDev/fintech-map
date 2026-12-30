import asyncio
from dataclasses import replace

from sqlalchemy import text

from finxmap_api.infra.db.config import engine
from tests.fakes import auth


async def test_requires_session(client):
    assert (await client.get("/me")).status_code == 401


async def test_first_login_creates_profile_from_x(client):
    me = (await client.get("/me", headers=auth())).json()
    assert me["username"] == "handle1"
    assert me["full_name"] == "Nombre1"
    assert me["avatar_url"] == "https://img.clerk.com/1"
    assert me["provincia"] is None
    assert (await client.get("/profiles")).json() == [me]


async def test_simultaneous_first_logins_create_one_profile(client):
    responses = await asyncio.gather(
        *(client.get("/me", headers=auth()) for _ in range(5))
    )
    assert {r.status_code for r in responses} == {200}
    assert len((await client.get("/profiles")).json()) == 1


async def test_syncs_with_clerk_once_a_day(client, identity):
    await client.get("/me", headers=auth())
    account = identity.accounts["user_1"]
    identity.accounts["user_1"] = replace(account, full_name="Cambiado")
    assert (await client.get("/me", headers=auth())).json()["full_name"] == "Nombre1"

    async with engine.begin() as connection:
        await connection.execute(
            text("UPDATE profiles SET synced_at = now() - interval '2 days'")
        )
    assert (await client.get("/me", headers=auth())).json()["full_name"] == "Cambiado"


async def test_same_x_account_with_new_clerk_user_keeps_profile(client, identity):
    before = (await client.get("/me", headers=auth())).json()
    identity.accounts["user_nuevo"] = identity.accounts.pop("user_1")
    after = (await client.get("/me", headers=auth("user_nuevo"))).json()
    assert after["id"] == before["id"]


async def test_changing_province_resets_marker(client):
    await client.get("/me", headers=auth())
    r = await client.put("/me/provincia", json={"nombre": "Lugo"}, headers=auth())
    assert (r.json()["provincia"], r.json()["provincia_id"]) == ("Lugo", 31)

    r = await client.put("/me/marker", json={"lat": 43, "lng": -7.5}, headers=auth())
    assert (r.json()["marker_lat"], r.json()["marker_lng"]) == (43, -7.5)

    r = await client.put("/me/provincia", json={"nombre": "Madrid"}, headers=auth())
    assert (r.json()["marker_lat"], r.json()["marker_lng"]) == (None, None)
    assert (await client.get("/profiles")).json() == [r.json()]


async def test_unknown_province_and_bad_marker(client):
    await client.get("/me", headers=auth())
    r = await client.put("/me/provincia", json={"nombre": "Atlantis"}, headers=auth())
    assert r.status_code == 404
    assert r.json() == {"detail": 'No existe la provincia "Atlantis"'}
    r = await client.put("/me/marker", json={"lat": 91, "lng": 0}, headers=auth())
    assert r.status_code == 422


async def test_delete_account_removes_everything(client, identity):
    await client.get("/me", headers=auth())
    mensaje = {"canal": "global", "contenido": "hola"}
    await client.post("/chat/messages", json=mensaje, headers=auth())

    assert (await client.delete("/me", headers=auth())).status_code == 204
    assert "user_1" not in identity.accounts
    assert (await client.get("/profiles")).json() == []
    assert (await client.get("/chat/messages")).json() == []
    # El token sigue vivo un rato, pero no puede resucitar el perfil.
    assert (await client.get("/me", headers=auth())).status_code == 401


async def test_delete_account_keeps_data_if_clerk_fails(client, identity):
    await client.get("/me", headers=auth())
    identity.down = True
    assert (await client.delete("/me", headers=auth())).status_code == 502
    assert len((await client.get("/profiles")).json()) == 1


async def test_nan_marker(client):
    await client.get("/me", headers=auth())
    headers = auth() | {"Content-Type": "application/json"}
    response = await client.put(
        "/me/marker", content='{"lat": NaN, "lng": 1}', headers=headers
    )
    assert response.status_code == 422
