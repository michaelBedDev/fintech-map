import type { Profile } from "@/features/profiles";

export function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: "1",
    username: "ana",
    full_name: "Ana",
    avatar_url: null,
    provincia_id: 31,
    provincia: "Lugo",
    marker_lat: null,
    marker_lng: null,
    ...overrides,
  };
}
