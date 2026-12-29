import asyncio

import pytest

from tests.fakes import auth


async def login(client, provincia=None):
    await client.get("/me", headers=auth())
    if provincia:
        await client.put("/me/provincia", json={"nombre": provincia}, headers=auth())


async def send(client, contenido, canal="global"):
    data = {"canal": canal, "contenido": contenido}
    return await client.post("/chat/messages", json=data, headers=auth())


async def test_channels_are_separate(client):
    await login(client, provincia="Lugo")
    await send(client, "a todos")
    sent = (await send(client, " a Lugo ", canal="provincia")).json()

    globales = (await client.get("/chat/messages")).json()
    lugo = (await client.get("/chat/messages?provincia_id=31")).json()
    assert [m["contenido"] for m in globales] == ["a todos"]
    assert lugo == [sent]
    assert sent["contenido"] == "a Lugo"
    assert sent["autor"]["username"] == "handle1"


async def test_returns_the_latest_50_in_order(client):
    await login(client)
    for i in range(52):
        await send(client, str(i))
    messages = (await client.get("/chat/messages")).json()
    assert [m["contenido"] for m in messages] == [str(i) for i in range(2, 52)]


@pytest.mark.parametrize("contenido", ["", "   ", "x" * 501])
async def test_invalid_content(client, contenido):
    await login(client)
    assert (await send(client, contenido)).status_code == 422


async def test_needs_session_profile_and_province(client):
    data = {"canal": "global", "contenido": "a"}
    assert (await client.post("/chat/messages", json=data)).status_code == 401
    assert (await send(client, "a")).status_code == 404
    await login(client)
    assert (await send(client, "a", canal="provincia")).status_code == 409


async def test_sending_announces_the_channel(client, events):
    await login(client, provincia="Lugo")
    subscription = events.subscribe()
    pending = asyncio.ensure_future(anext(subscription))
    await asyncio.sleep(0)
    await send(client, "hola", canal="provincia")
    assert (await asyncio.wait_for(pending, 1)).provincia_id == 31
    await subscription.aclose()
    assert not events._subscribers
