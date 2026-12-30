"""Avisos de error a Sentry, sin datos personales.

Por defecto el SDK recoge casi todo. Lo que se active aquí tiene que seguir cumpliendo
lo que promete la política de privacidad de la web.
"""

import logging

import sentry_sdk
from sentry_sdk.integrations.logging import LoggingIntegration

from finxmap_api.core.settings import settings


def init_sentry() -> None:
    if not settings.SENTRY_DSN:
        return
    sentry_sdk.init(
        dsn=settings.SENTRY_DSN,
        # Los errores que sí se responden (Clerk caído) solo pasan por el log. El resto
        # del log no se envía (level): uvicorn escribe la IP de cada visita.
        integrations=[LoggingIntegration(level=None, event_level=logging.ERROR)],
        data_collection={
            "user_info": False,
            "cookies": {"mode": "off"},
            # Cloudflare y Traefik pasan en ellas la IP de quien visita.
            "http_headers": {"request": {"mode": "off"}},
            "http_bodies": [],
            "database_query_data": False,
            # Incluyen perfiles, mensajes y claves.
            "stack_frame_variables": False,
        },
        # Lo anterior al error incluye las llamadas a Clerk, con el id de usuario.
        max_breadcrumbs=0,
    )
