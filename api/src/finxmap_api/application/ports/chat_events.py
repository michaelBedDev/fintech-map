"""Puerto de los avisos en directo del chat."""

from collections.abc import AsyncGenerator
from typing import Protocol

from finxmap_api.application.dtos.chat_dtos import CanalActualizado


class ChatEvents(Protocol):
    def publish(self, event: CanalActualizado) -> None: ...

    def subscribe(self) -> AsyncGenerator[CanalActualizado]:
        """Avisos desde este momento, hasta que se cierre el generador."""
        ...
