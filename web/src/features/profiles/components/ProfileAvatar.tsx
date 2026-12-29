import { cn } from "@/shared/lib/cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { initialsOf } from "../model/initials";

interface ProfileAvatarProps {
  name: string;
  url: string | null;
  className?: string;
}

/** Foto del usuario o, si no tiene o no carga, su inicial. */
export function ProfileAvatar({ name, url, className }: ProfileAvatarProps) {
  const { initial, color } = initialsOf(name);

  return (
    <Avatar className={cn("shrink-0", className)}>
      {url && <AvatarImage src={url} alt='' />}
      <AvatarFallback
        // Con foto se espera un poco, para que la inicial no parpadee mientras carga.
        delayMs={url ? 600 : undefined}
        className='text-[10px] font-semibold text-white'
        style={{ backgroundColor: color }}>
        {initial}
      </AvatarFallback>
    </Avatar>
  );
}
