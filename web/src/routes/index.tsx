import { CatchBoundary, createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/app/layout/Header";
import { ChatPanel } from "@/features/chat";
import { CommunityMap } from "@/features/map";
import { isLocated, type Profile, useMe, useProfiles } from "@/features/profiles";
import { Badge } from "@/shared/ui/badge";

export const Route = createFileRoute("/")({ component: HomePage });

const NO_PROFILES: Profile[] = [];

function HomePage() {
  const { data: profiles = NO_PROFILES } = useProfiles();
  const { data: me } = useMe();

  return (
    <div className='flex h-dvh flex-col overflow-hidden'>
      <Header />

      <main className='relative min-h-0 flex-1'>
        <CatchBoundary getResetKey={() => "map"} errorComponent={MapError}>
          <CommunityMap profiles={profiles} me={me} />
        </CatchBoundary>

        {me && isLocated(me) && (
          <>
            <Badge className='absolute right-3 bottom-3 z-1000 px-3 py-1.5 text-sm shadow-lg max-sm:hidden'>
              Tu provincia: {me.provincia}
            </Badge>
            <ChatPanel me={me} />
          </>
        )}
      </main>

      <footer className='flex justify-center gap-3 py-1 text-[10px] text-muted-foreground'>
        Hecho por MichaelBed con ❤️
        <Link to='/privacy' className='underline underline-offset-2'>
          Política de Privacidad
        </Link>
      </footer>
    </div>
  );
}

function MapError() {
  return (
    <p className='p-8 text-center text-sm text-muted-foreground'>
      El mapa ha fallado. Prueba a recargar la página.
    </p>
  );
}
