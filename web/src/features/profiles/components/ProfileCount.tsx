import { AnimatePresence, motion } from "motion/react";
import { formatCount } from "@/shared/lib/format";
import { useProfileCount } from "../hooks/queries";

const EASE = [0.4, 0, 0.2, 1] as const;

/** Contador de usuarios de la cabecera. */
export function ProfileCount() {
  const { data: count } = useProfileCount();

  return (
    <AnimatePresence>
      {count !== undefined && (
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className='flex cursor-default items-center gap-1.5 rounded-md bg-secondary/60 px-2.5 py-1 select-none'>
          <LiveDot />
          <span className='text-[13px] leading-5 font-semibold tabular-nums'>
            {formatCount(count)}
          </span>
          <span className='hidden text-[11px] font-medium text-muted-foreground sm:inline'>
            usuarios
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LiveDot() {
  return (
    <span className='relative flex h-2 w-2'>
      <span className='absolute h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping' />
      <span className='relative h-2 w-2 rounded-full bg-emerald-500' />
    </span>
  );
}
