from fastapi import APIRouter

from .chat_router import router as chat_router
from .me_router import router as me_router
from .profiles_router import router as profiles_router
from .utils_router import router as utils_router

router = APIRouter(prefix="/v1")
router.include_router(utils_router)
router.include_router(profiles_router)
router.include_router(me_router)
router.include_router(chat_router)
