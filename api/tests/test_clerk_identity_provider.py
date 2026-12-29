import httpx
import pytest

from finxmap_api.core.exceptions import (
    IdentityProviderError,
    InvalidSessionError,
    NotAnXAccountError,
)
from finxmap_api.infra.clerk.identity_provider import ClerkIdentityProvider

X = {
    "provider": "oauth_x",
    "provider_user_id": "99",
    "username": "handle",
    "verification": {"status": "verified"},
}
USER = {
    "first_name": "Ana",
    "last_name": "García",
    "username": None,
    "has_image": True,
    "image_url": "https://img.clerk.com/1",
    "external_accounts": [X],
}


def provider(status: int = 200, **overrides) -> ClerkIdentityProvider:
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url == "https://api.clerk.com/v1/users/user_1"
        assert request.headers["Authorization"] == "Bearer sk"
        return httpx.Response(status, json=USER | overrides)

    return ClerkIdentityProvider("sk", httpx.MockTransport(handler))


async def test_reads_x_account():
    account = await provider().get_x_account("user_1")
    assert account.x_user_id == "99"
    assert account.username == "handle"
    assert account.full_name == "Ana García"
    assert account.avatar_url == "https://img.clerk.com/1"


async def test_name_and_avatar_fallbacks():
    account = await provider(
        first_name=None, last_name=None, has_image=False
    ).get_x_account("user_1")
    assert account.full_name == "handle"
    assert account.avatar_url is None


async def test_rejects_users_without_x():
    google = {"provider": "oauth_google", "provider_user_id": "1"}
    with pytest.raises(NotAnXAccountError):
        await provider(external_accounts=[google]).get_x_account("user_1")


@pytest.mark.parametrize(
    "unfinished",
    [{"verification": {"status": "unverified"}}, {"provider_user_id": ""}],
)
async def test_rejects_unverified_x_account(unfinished):
    with pytest.raises(NotAnXAccountError):
        await provider(external_accounts=[X | unfinished]).get_x_account("user_1")


async def test_missing_user():
    with pytest.raises(InvalidSessionError):
        await provider(404).get_x_account("user_1")
    await provider(404).delete_user("user_1")  # ya no existe: no es un error


async def test_clerk_down():
    with pytest.raises(IdentityProviderError):
        await provider(500).delete_user("user_1")
