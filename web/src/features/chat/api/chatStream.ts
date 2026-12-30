import { API_URL } from "@/shared/api/httpClient";

const RECONNECT_MS = 5000;

interface ChatStreamHandlers {
  /** Al conectar y al reconectar: puede haber mensajes perdidos entremedias. */
  onOpen: () => void;
  /** Hay mensajes nuevos en ese canal (null = global). */
  onChannelUpdate: (provinciaId: number | null) => void;
}

/** Escucha los avisos del chat. Devuelve la función para desconectar. */
export function openChatStream(handlers: ChatStreamHandlers): () => void {
  let source: EventSource;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const connect = () => {
    source = new EventSource(`${API_URL}/chat/stream`);
    source.onopen = handlers.onOpen;
    source.onmessage = (event) =>
      handlers.onChannelUpdate(JSON.parse(event.data).provincia_id);
    source.onerror = () => {
      // EventSource reintenta solo los cortes de red. Ante un error HTTP (un 502
      // mientras se despliega la API) se cierra para siempre.
      if (source.readyState === EventSource.CLOSED) {
        retry = setTimeout(connect, RECONNECT_MS);
      }
    };
  };

  connect();
  return () => {
    clearTimeout(retry);
    source.close();
  };
}
