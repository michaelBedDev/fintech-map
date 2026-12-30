import { useEffect, useRef } from "react";
import { displayName, ProfileAvatar } from "@/features/profiles";
import { cn } from "@/shared/lib/cn";
import { formatTime } from "@/shared/lib/format";
import type { Message } from "../api/chatApi";

interface MessageListProps {
  messages: Message[];
  myId: string;
}

export function MessageList({ messages, myId }: MessageListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const lastId = messages.at(-1)?.id;

  // Al llegar un mensaje o cambiar de canal, al final de la conversación.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `lastId` es lo que avisa.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [lastId]);

  return (
    <div
      ref={listRef}
      className='min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-2 sm:h-96 sm:flex-none'>
      {messages.length === 0 && (
        <p className='py-8 text-center text-xs text-muted-foreground'>
          No hay mensajes aún. ¡Sé el primero!
        </p>
      )}
      {messages.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          isMine={message.autor_id === myId}
        />
      ))}
    </div>
  );
}

function MessageItem({ message, isMine }: { message: Message; isMine: boolean }) {
  const author = displayName(message.autor);

  return (
    <div className={cn("flex gap-2", isMine && "flex-row-reverse")}>
      <ProfileAvatar
        name={author}
        url={message.autor.avatar_url}
        className='mt-0.5 h-6 w-6'
      />
      <div
        className={cn(
          "flex max-w-[75%] flex-col gap-0.5",
          isMine ? "items-end" : "items-start",
        )}>
        {!isMine && (
          <span className='px-1 text-[10px] text-muted-foreground'>{author}</span>
        )}
        <p
          className={cn(
            "rounded-2xl px-3 py-1.5 text-sm wrap-anywhere",
            isMine ? "rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-secondary",
          )}>
          {message.contenido}
        </p>
        <time
          dateTime={message.created_at}
          className='px-1 text-[9px] text-muted-foreground/60'>
          {formatTime(message.created_at)}
        </time>
      </div>
    </div>
  );
}
