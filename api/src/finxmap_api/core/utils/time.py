from datetime import UTC, datetime


def utcnow() -> datetime:
    """Ahora, en UTC y con zona. Único origen de fechas de la aplicación."""
    return datetime.now(UTC)
