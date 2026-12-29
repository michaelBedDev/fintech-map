import { useMutation, useQueryClient } from "@tanstack/react-query";
import { chatApi } from "../api/chatApi";
import { messagesKeys } from "./useMessages";

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: chatApi.send,
    // El stream también avisa, pero así ves tu mensaje aunque esté desconectado.
    onSuccess: ({ provincia_id }) =>
      queryClient.invalidateQueries({ queryKey: messagesKeys.channel(provincia_id) }),
    meta: { errorMessage: "No se pudo enviar el mensaje" },
  });
}
