/** Perfil tal como lo devuelve la API (ProfileDTO). */
export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  provincia_id: number | null;
  provincia: string | null;
  marker_lat: number | null;
  marker_lng: number | null;
}

/** Perfil que ya ha elegido provincia. */
export type LocatedProfile = Profile & { provincia_id: number; provincia: string };

export function isLocated(profile: Profile): profile is LocatedProfile {
  return profile.provincia_id !== null;
}

export function displayName(
  profile: Pick<Profile, "full_name" | "username">,
): string {
  return profile.full_name || profile.username || "Sin nombre";
}
