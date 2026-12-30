import { type FormEvent, useState } from "react";
import { SendIcon } from "@/shared/components/Icons";
import { Button } from "@/shared/ui/button";
import type { Channel } from "../api/chatApi";
import { useSendMessage } from "../hooks/useSendMessage";

const MAX_LENGTH = 500; // el mismo límite que la API

interface MessageFormProps {
  channel: Channel;
  placeholder: string;
}

export function MessageForm({ channel, placeholder }: MessageFormProps) {
  const [text, setText] = useState("");
  const { mutate: send, isPending } = useSendMessage();
  const contenido = text.trim();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!contenido || isPending) return;
    send({ canal: channel, contenido }, { onSuccess: () => setText("") });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex items-center gap-2 border-t px-3 py-2'>
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        // readOnly y no disabled: así no se pierde el foco al enviar.
        readOnly={isPending}
        maxLength={MAX_LENGTH}
        placeholder={placeholder}
        aria-label={placeholder}
        className='min-w-0 flex-1 rounded-full bg-secondary/50 px-4 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-brand'
      />
      <Button
        type='submit'
        size='icon-sm'
        aria-label='Enviar mensaje'
        disabled={!contenido || isPending}
        className='rounded-full bg-brand text-white hover:bg-brand/90'>
        <SendIcon />
      </Button>
    </form>
  );
}
