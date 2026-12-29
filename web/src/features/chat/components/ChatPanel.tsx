import { useState } from "react";
import type { LocatedProfile } from "@/features/profiles";
import { CloseIcon, ChatIcon } from "@/shared/components/Icons";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import type { Channel } from "../api/chatApi";
import { useLiveMessages } from "../hooks/useLiveMessages";
import { useMessages } from "../hooks/useMessages";
import { ChannelTabs } from "./ChannelTabs";
import { MessageForm } from "./MessageForm";
import { MessageList } from "./MessageList";

export function ChatPanel({ me }: { me: LocatedProfile }) {
  const [isOpen, setIsOpen] = useState(false);
  const [channel, setChannel] = useState<Channel>("provincia");

  useLiveMessages();
  const { data: provinceMessages = [] } = useMessages(me.provincia_id);
  const { data: globalMessages = [] } = useMessages(null);

  if (!isOpen) {
    const total = provinceMessages.length + globalMessages.length;
    return (
      <Button
        variant='outline'
        onClick={() => setIsOpen(true)}
        className='absolute bottom-3 left-3 z-1000 rounded-full shadow-lg'>
        <ChatIcon />
        Chat
        {total > 0 && <Badge variant='secondary'>{total}</Badge>}
      </Button>
    );
  }

  return (
    <Card className='absolute right-3 bottom-3 left-3 z-1000 gap-0 overflow-hidden bg-card/95 py-0 shadow-2xl backdrop-blur max-sm:max-h-[60vh] sm:right-auto sm:w-80'>
      <header className='flex items-center gap-2 border-b py-1.5 pr-1.5 pl-4 text-sm font-semibold'>
        <ChatIcon className='text-muted-foreground' />
        Chat
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Cerrar chat'
          className='ml-auto text-muted-foreground'
          onClick={() => setIsOpen(false)}>
          <CloseIcon />
        </Button>
      </header>

      <ChannelTabs
        active={channel}
        onChange={setChannel}
        channels={[
          { id: "provincia", label: me.provincia, count: provinceMessages.length },
          { id: "global", label: "Global", count: globalMessages.length },
        ]}
      />
      <MessageList
        messages={channel === "provincia" ? provinceMessages : globalMessages}
        myId={me.id}
      />
      <MessageForm
        channel={channel}
        placeholder={
          channel === "global" ? "Mensaje global..." : `Mensaje en ${me.provincia}...`
        }
      />
    </Card>
  );
}
