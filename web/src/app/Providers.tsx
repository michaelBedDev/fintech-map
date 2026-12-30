import { ClerkProvider } from "@clerk/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { type ReactNode, useState } from "react";
import { env } from "@/shared/config/env";
import { Toaster } from "@/shared/ui/sonner";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { createQueryClient } from "./queryClient";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <ClerkProvider publishableKey={env.clerkPublishableKey} afterSignOutUrl='/'>
      <QueryClientProvider client={queryClient}>
        <MotionConfig reducedMotion='user'>
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </MotionConfig>
      </QueryClientProvider>
    </ClerkProvider>
  );
}
