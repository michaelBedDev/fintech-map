import asyncio
from collections.abc import AsyncGenerator

from finxmap_api.application.dtos.chat_dtos import CanalActualizado


class InMemoryChatEvents:
    """``ChatEvents`` en memoria: exige que la API corra en UN solo proceso.

    Con varios, cada uno avisaría solo a sus navegadores; haría falta otra
    implementación (p. ej. con LISTEN/NOTIFY de Postgres).
    """

    def __init__(self) -> None:
        self._subscribers: set[asyncio.Queue[CanalActualizado]] = set()

    def publish(self, event: CanalActualizado) -> None:
        for queue in self._subscribers:
            queue.put_nowait(event)

    async def subscribe(self) -> AsyncGenerator[CanalActualizado]:
        queue: asyncio.Queue[CanalActualizado] = asyncio.Queue()
        self._subscribers.add(queue)
        try:
            while True:
                yield await queue.get()
        finally:
            self._subscribers.discard(queue)
