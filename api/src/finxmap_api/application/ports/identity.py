"""Puerto del proveedor de identidad. Los servicios no saben que detrás está Clerk."""

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class XAccount:
    x_user_id: str
    username: str | None
    full_name: str | None
    avatar_url: str | None


class IdentityProvider(Protocol):
    async def get_x_account(self, clerk_user_id: str) -> XAccount:
        """``InvalidSessionError`` si el usuario ya no existe y
        ``NotAnXAccountError`` si entró por otra vía."""
        ...

    async def delete_user(self, clerk_user_id: str) -> None:
        """Idempotente: que ya no exista no es un error."""
        ...
