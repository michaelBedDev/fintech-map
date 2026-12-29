"""Validación de los tokens de sesión de Clerk (JWT firmados con RS256)."""

import jwt

from finxmap_api.core.exceptions import IdentityProviderError, InvalidSessionError


class ClerkTokenVerifier:
    def __init__(
        self, issuer: str, allowed_origins: frozenset[str], keys: jwt.PyJWKClient
    ) -> None:
        self._issuer = issuer
        self._allowed_origins = allowed_origins
        self._keys = keys  # descarga y cachea las claves públicas de Clerk

    def verify(self, token: str) -> str:
        """Devuelve el id del usuario de Clerk. Bloqueante: puede ir a la red."""
        try:
            claims = jwt.decode(
                token,
                self._keys.get_signing_key_from_jwt(token).key,
                algorithms=["RS256"],
                issuer=self._issuer,
                leeway=5,
                options={"require": ["exp", "nbf", "iss", "sub"]},
            )
        except jwt.PyJWKClientConnectionError as e:
            raise IdentityProviderError from e
        except jwt.PyJWTError as e:
            raise InvalidSessionError from e

        # `azp` es el origen que pidió el token: rechaza los de otras webs.
        if "azp" in claims and claims["azp"] not in self._allowed_origins:
            raise InvalidSessionError("Origen no permitido")
        user_id: str = claims["sub"]
        return user_id
