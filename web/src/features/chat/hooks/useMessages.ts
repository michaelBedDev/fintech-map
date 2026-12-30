import { useQuery } from "@tanstack/react-query";
import { chatApi } from "../api/chatApi";

export const messagesKeys = {
  all: ["chat"] as const,
  channel: (provinciaId: number | null) => ["chat", provinciaId] as const,
};

/** Mensajes de una provincia o, con null, del chat global. */
export const useMessages = (provinciaId: number | null) =>
  useQuery({
    queryKey: messagesKeys.channel(provinciaId),
    queryFn: () => chatApi.list(provinciaId),
    staleTime: Infinity, // useLiveMessages avisa cuando hay que refrescar
  });
