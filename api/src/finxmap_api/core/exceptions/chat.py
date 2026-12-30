class TooManyMessagesError(Exception):
    def __init__(self) -> None:
        super().__init__("Vas muy rápido: espera un momento")
