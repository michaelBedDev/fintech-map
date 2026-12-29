import { useUser } from "@clerk/react";

export interface SessionUser {
  id: string;
  name: string;
  avatarUrl: string | null;
}

/** Quién ha iniciado sesión. El resto de la app no sabe que detrás está Clerk. */
export function useSession(): { isLoaded: boolean; user: SessionUser | null } {
  const { isLoaded, user } = useUser();

  return {
    isLoaded,
    user: user
      ? {
          id: user.id,
          name: user.fullName || user.username || "Usuario",
          // Sin foto propia, Clerk da una genérica: mejor nuestras iniciales.
          avatarUrl: user.hasImage ? user.imageUrl : null,
        }
      : null,
  };
}
