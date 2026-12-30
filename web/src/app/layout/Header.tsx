import { Link } from "@tanstack/react-router";
import { Info, Shield } from "lucide-react";
import { SignInButton, useSession } from "@/features/auth";
import { ProfileCount } from "@/features/profiles";
import { IconLink } from "@/shared/components/IconLink";
import { UserMenu } from "./UserMenu";

export function Header() {
  const { isLoaded, user } = useSession();

  return (
    <header className='flex items-center justify-between border-b bg-card px-6 py-3'>
      <div className='flex items-center gap-4'>
        <Link to='/' className='text-xl font-bold tracking-tight'>
          FinXMap
        </Link>
        <ProfileCount />
      </div>

      <nav className='flex items-center gap-3'>
        <IconLink to='/about' label='Sobre FinXMap' icon={Info} />
        {!user && (
          <IconLink to='/privacy' label='Política de Privacidad' icon={Shield} />
        )}
        {!isLoaded ? (
          <div className='h-8 w-8 animate-pulse rounded-full bg-muted' />
        ) : user ? (
          <UserMenu user={user} />
        ) : (
          <SignInButton />
        )}
      </nav>
    </header>
  );
}
