import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { openChatStream } from "../api/chatStream";
import { messagesKeys } from "./useMessages";

/** Mantiene los mensajes al día mientras el componente esté montado. */
export function useLiveMessages(): void {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      openChatStream({
        onOpen: () => queryClient.invalidateQueries({ queryKey: messagesKeys.all }),
        onChannelUpdate: (provinciaId) =>
          queryClient.invalidateQueries({
            queryKey: messagesKeys.channel(provinciaId),
          }),
      }),
    [queryClient],
  );
}
