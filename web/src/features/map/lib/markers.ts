import type { Profile } from "@/features/profiles";
import type { Point } from "./geo";

export interface ProfileMarker {
  profile: Profile;
  position: Point;
}

export function groupByProvince(profiles: Profile[]): Map<string, Profile[]> {
  const groups = new Map<string, Profile[]>();
  for (const profile of profiles) {
    if (!profile.provincia) continue;
    const group = groups.get(profile.provincia);
    if (group) group.push(profile);
    else groups.set(profile.provincia, [profile]);
  }
  return groups;
}

/**
 * Dónde va cada avatar: en la posición que eligió el usuario o, si no eligió
 * ninguna, repartidos en círculo alrededor del centro de su provincia.
 */
export function placeMarkers(
  profilesByProvince: Map<string, Profile[]>,
  centers: Map<string, Point>,
): ProfileMarker[] {
  return [...profilesByProvince].flatMap(([province, profiles]) => {
    const center = centers.get(province);
    if (!center) return [];

    const placed: ProfileMarker[] = [];
    const unplaced: Profile[] = [];
    for (const profile of profiles) {
      const { marker_lat: lat, marker_lng: lng } = profile;
      if (lat !== null && lng !== null) {
        placed.push({ profile, position: { lat, lng } });
      } else {
        unplaced.push(profile);
      }
    }

    return placed.concat(
      unplaced.map((profile, index) => ({
        profile,
        position: aroundCenter(center, index, unplaced.length),
      })),
    );
  });
}

function aroundCenter(center: Point, index: number, total: number): Point {
  if (total === 1) return center;
  const angle = (2 * Math.PI * index) / total;
  const radius = Math.min(0.15 + total * 0.02, 0.5); // en grados
  return {
    lat: center.lat + Math.cos(angle) * radius,
    lng: center.lng + Math.sin(angle) * radius,
  };
}
