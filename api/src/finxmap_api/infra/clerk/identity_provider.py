"""``IdentityProvider`` sobre la Backend API de Clerk."""

from typing import Any

import httpx

from finxmap_api.application.ports.identity import XAccount
from finxmap_api.core.exceptions import (
    IdentityProviderError,
    InvalidSessionError,
    NotAnXAccountError,
)


def _is_verified(account: dict[str, Any]) -> bool:
    """Si alguien empieza a vincular una cuenta y no termina, Clerk la guarda igual."""
    status = (account.get("verification") or {}).get("status", "verified")
    return status == "verified" and bool(account["provider_user_id"])


class ClerkIdentityProvider:
    def __init__(
        self, secret_key: str, transport: httpx.AsyncBaseTransport | None = None
    ) -> None:
        self._secret_key = secret_key
        self._transport = transport  # los tests ponen uno falso

    async def get_x_account(self, clerk_user_id: str) -> XAccount:
        response = await self._request("GET", clerk_user_id)
        if response.status_code == 404:
            # Cuenta recién borrada cuyo token aún no ha caducado.
            raise InvalidSessionError("La cuenta ya no existe")
        user = response.json()

        # Aunque alguien active otra vía de entrada en el panel de Clerk.
        x = next(
            (
                account
                for account in user["external_accounts"]
                if account["provider"].removeprefix("oauth_") == "x"
                and _is_verified(account)
            ),
            None,
        )
        if x is None:
            raise NotAnXAccountError

        name = " ".join(filter(None, [user.get("first_name"), user.get("last_name")]))
        username = x.get("username") or user.get("username")
        return XAccount(
            x_user_id=x["provider_user_id"],
            username=username,
            full_name=name or username,
            # Copia servida por Clerk: no se rompe si el usuario cambia su foto en
            # X. Sin foto propia, None: la web pinta las iniciales.
            avatar_url=user.get("image_url") if user.get("has_image") else None,
        )

    async def delete_user(self, clerk_user_id: str) -> None:
        await self._request("DELETE", clerk_user_id)

    async def _request(self, method: str, clerk_user_id: str) -> httpx.Response:
        """Un 404 no es un error aquí: cada operación decide qué significa."""
        try:
            async with httpx.AsyncClient(
                base_url="https://api.clerk.com/v1",
                headers={"Authorization": f"Bearer {self._secret_key}"},
                timeout=10,
                transport=self._transport,
            ) as client:
                response = await client.request(method, f"/users/{clerk_user_id}")
            if response.status_code != 404:
                response.raise_for_status()
        except httpx.HTTPError as e:
            raise IdentityProviderError from e
        return response
