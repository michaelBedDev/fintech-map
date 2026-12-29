import { request } from "@/shared/api/httpClient";

export type Channel = "provincia" | "global";

export interface Message {
  id: string;
  contenido: string;
  autor_id: string;
  autor: {
    username: string | null;
    full_name: string | null;
    avatar_url: string | null;
  };
  /** null = chat global */
  provincia_id: number | null;
  created_at: string;
}

export const chatApi = {
  /** Los últimos mensajes de una provincia o, con null, del chat global. */
  list: (provinciaId: number | null) =>
    request<Message[]>(
      provinciaId === null
        ? "/chat/messages"
        : `/chat/messages?provincia_id=${provinciaId}`,
    ),

  send: (message: { canal: Channel; contenido: string }) =>
    request<Message>("/chat/messages", { method: "POST", body: message, auth: true }),
};
