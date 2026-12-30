import { LogOut, Trash2 } from "lucide-react";
import { useState } from "react";
import { type SessionUser, useSignOut } from "@/features/auth";
import { DeleteAccountDialog, ProfileAvatar } from "@/features/profiles";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

export function UserMenu({ user }: { user: SessionUser }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: signOut } = useSignOut();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            aria-label={`Cuenta de ${user.name}`}
            className='rounded-full px-2'>
            <ProfileAvatar name={user.name} url={user.avatarUrl} className='h-7 w-7' />
            <span className='hidden sm:inline'>{user.name}</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align='end' className='w-52'>
          <DropdownMenuItem
            variant='destructive'
            onSelect={() => setIsDeleteOpen(true)}>
            <Trash2 />
            Eliminar mi cuenta
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => signOut()}>
            <LogOut />
            Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteAccountDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen} />
    </>
  );
}
