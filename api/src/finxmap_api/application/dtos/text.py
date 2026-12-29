"""Texto que Postgres puede guardar."""

from pydantic import AfterValidator


def _storable(text: str) -> str:
    if "\x00" in text:
        raise ValueError("Contiene caracteres no válidos")
    try:
        text.encode()
    except UnicodeEncodeError:  # medio emoji suelto, p. ej. "\\ud800"
        raise ValueError("Contiene caracteres no válidos") from None
    return text


Storable = AfterValidator(_storable)
