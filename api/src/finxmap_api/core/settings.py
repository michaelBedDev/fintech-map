import base64
import os

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL


class Settings(BaseSettings):
    DB_USER: str = "finxmap"
    DB_PASSWORD: SecretStr
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "finxmap"

    CLERK_PUBLISHABLE_KEY: str
    CLERK_SECRET_KEY: SecretStr

    # Orígenes de la web (coma-separado). Se comparan con el `azp` del token.
    ALLOWED_ORIGINS: str = "http://localhost:3000"

    # Vacío, no se avisa de los errores a nadie.
    SENTRY_DSN: str = ""

    model_config = SettingsConfigDict(
        # Los tests lo apuntan a os.devnull para no depender del .env local.
        env_file=os.getenv("FINXMAP_API_ENV_FILE", ".env"),
        extra="ignore",
    )

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> URL:
        # El objeto URL, no una cadena: la password admite cualquier carácter.
        return URL.create(
            drivername="postgresql+asyncpg",
            username=self.DB_USER,
            password=self.DB_PASSWORD.get_secret_value(),
            host=self.DB_HOST,
            port=self.DB_PORT,
            database=self.DB_NAME,
        )

    @property
    def clerk_issuer(self) -> str:
        """La clave pública lleva dentro el dominio: pk_test_<base64("dominio$")>."""
        encoded = self.CLERK_PUBLISHABLE_KEY.split("_", 2)[2]
        padding = "=" * (-len(encoded) % 4)
        return f"https://{base64.b64decode(encoded + padding).decode().rstrip('$')}"

    @property
    def allowed_origins(self) -> frozenset[str]:
        origins = (o.strip().rstrip("/") for o in self.ALLOWED_ORIGINS.split(","))
        return frozenset(o for o in origins if o)


settings: Settings = Settings()  # pyright: ignore[reportCallIssue]
