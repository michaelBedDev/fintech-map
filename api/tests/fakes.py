"""Dobles de Clerk (sin red)."""

import time
from types import SimpleNamespace

import jwt
from cryptography.hazmat.primitives.asymmetric import rsa

from finxmap_api.application.ports.identity import XAccount
from finxmap_api.core.exceptions import IdentityProviderError, InvalidSessionError

KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)


class FakeKeys:
    """Hace de ``PyJWKClient`` con una sola clave."""

    def get_signing_key_from_jwt(self, token: str) -> SimpleNamespace:
        jwt.get_unverified_header(token)  # falla con basura, como el de verdad
        return SimpleNamespace(key=KEY.public_key())


def make_token(sub: str = "user_1", *, key=KEY, **overrides) -> str:
    now = int(time.time())
    claims = {
        "sub": sub,
        "iss": "https://test.clerk.accounts.dev",
        "azp": "https://finxmap.test",
        "nbf": now - 10,
        "exp": now + 60,
    } | overrides
    return jwt.encode(claims, key, algorithm="RS256")


def auth(sub: str = "user_1") -> dict[str, str]:
    return {"Authorization": f"Bearer {make_token(sub)}"}


class FakeIdentityProvider:
    def __init__(self) -> None:
        self.down = False
        self.accounts = {
            f"user_{n}": XAccount(
                x_user_id=f"x{n}",
                username=f"handle{n}",
                full_name=f"Nombre{n}",
                avatar_url=f"https://img.clerk.com/{n}",
            )
            for n in (1, 2)
        }

    async def get_x_account(self, clerk_user_id: str) -> XAccount:
        if clerk_user_id not in self.accounts:
            raise InvalidSessionError
        return self.accounts[clerk_user_id]

    async def delete_user(self, clerk_user_id: str) -> None:
        if self.down:
            raise IdentityProviderError
        self.accounts.pop(clerk_user_id, None)
