class InvalidSessionError(Exception):
    def __init__(self, message: str = "Sesión no válida") -> None:
        super().__init__(message)


class NotAnXAccountError(Exception):
    """El usuario de Clerk no tiene cuenta de X, que es la única vía de entrada."""

    def __init__(self) -> None:
        super().__init__("Hay que iniciar sesión con X")


class IdentityProviderError(Exception):
    """Clerk no responde o devuelve un error."""

    def __init__(self) -> None:
        super().__init__("Error al contactar con Clerk")
