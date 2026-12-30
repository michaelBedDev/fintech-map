import { AnimatePresence, motion } from "motion/react";
import { displayName, type Profile, ProfileAvatar } from "@/features/profiles";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent } from "@/shared/ui/card";

const MAX_VISIBLE = 8;

interface ProvinceSummaryProps {
  province: string | null;
  profiles: Profile[];
}

/** Quién hay en la provincia que se está señalando. */
export function ProvinceSummary({ province, profiles }: ProvinceSummaryProps) {
  const hidden = profiles.length - MAX_VISIBLE;

  return (
    <AnimatePresence>
      {profiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className='pointer-events-none absolute top-4 right-4 z-1000 flex flex-col items-end gap-3'>
          <Badge
            variant='secondary'
            className='border-border/50 bg-background/80 px-3 py-1 text-sm shadow-md backdrop-blur-md'>
            {province}
            <span className='ml-2 text-muted-foreground tabular-nums'>
              ({profiles.length})
            </span>
          </Badge>

          <Card className='w-60 border-border/50 bg-background/80 py-0 shadow-xl backdrop-blur-md'>
            <CardContent className='space-y-2 p-3'>
              {profiles.slice(0, MAX_VISIBLE).map((profile) => (
                <div key={profile.id} className='flex items-center gap-2'>
                  <ProfileAvatar
                    name={displayName(profile)}
                    url={profile.avatar_url}
                    className='h-7 w-7 border'
                  />
                  <span className='truncate text-xs font-medium text-foreground/90'>
                    {displayName(profile)}
                  </span>
                </div>
              ))}

              {hidden > 0 && (
                <p className='border-t border-border/50 pt-2 text-center text-[10px] font-medium text-muted-foreground'>
                  y {hidden} más
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
