import { Link, type LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

interface IconLinkProps {
  to: LinkProps["to"];
  label: string;
  icon: LucideIcon;
}

export function IconLink({ to, label, icon: Icon }: IconLinkProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button asChild variant='ghost' size='icon'>
          <Link to={to} aria-label={label}>
            <Icon className='text-muted-foreground' />
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent side='bottom'>{label}</TooltipContent>
    </Tooltip>
  );
}
