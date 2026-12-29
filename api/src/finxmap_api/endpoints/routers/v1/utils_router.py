from fastapi import APIRouter

router = APIRouter(prefix="/utils", tags=["utils"])


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
