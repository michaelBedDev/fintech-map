import { cn } from "@/shared/lib/cn";
import { Badge } from "@/shared/ui/badge";
import type { Channel } from "../api/chatApi";

interface ChannelTabsProps {
  channels: { id: Channel; label: string; count: number }[];
  active: Channel;
  onChange: (channel: Channel) => void;
}

export function ChannelTabs({ channels, active, onChange }: ChannelTabsProps) {
  return (
    <div role='tablist' className='flex border-b'>
      {channels.map(({ id, label, count }) => (
        <button
          key={id}
          type='button'
          role='tab'
          aria-selected={id === active}
          onClick={() => onChange(id)}
          className={cn(
            "flex-1 cursor-pointer border-b-2 py-2 text-xs font-medium transition-colors",
            id === active
              ? "border-brand"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}>
          {label}
          {count > 0 && (
            <Badge variant='secondary' className='ml-1.5 px-1 py-0 text-[9px]'>
              {count}
            </Badge>
          )}
        </button>
      ))}
    </div>
  );
}
