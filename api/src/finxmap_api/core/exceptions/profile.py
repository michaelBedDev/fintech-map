class ProfileNotFoundError(Exception):
    def __init__(self) -> None:
        super().__init__("Todavía no tienes perfil")


class ProvinciaNotFoundError(Exception):
    def __init__(self, nombre: str) -> None:
        self.nombre = nombre
        super().__init__(f'No existe la provincia "{nombre}"')


class ProvinciaNotSelectedError(Exception):
    def __init__(self) -> None:
        super().__init__("Elige antes tu provincia")
