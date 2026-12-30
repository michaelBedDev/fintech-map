from fastapi import FastAPI

from finxmap_api.core.exceptions.handlers import register_exception_handlers
from finxmap_api.core.sentry import init_sentry
from finxmap_api.endpoints.routers.v1 import router as v1_router


def create_app() -> FastAPI:
    app = FastAPI(
        title="finXMap API", docs_url="/api/docs", openapi_url="/api/openapi.json"
    )
    register_exception_handlers(app)
    app.include_router(v1_router, prefix="/api")
    return app


init_sentry()
app = create_app()
