import type { PathOptions } from "leaflet";

const STYLES = {
  idle: {
    fillColor: "var(--map-idle)",
    fillOpacity: 0.7,
    color: "var(--map-border)",
    weight: 1,
  },
  occupied: {
    fillColor: "var(--map-occupied)",
    fillOpacity: 0.4,
    color: "var(--map-occupied)",
    weight: 1,
  },
  hovered: {
    fillColor: "var(--map-active)",
    fillOpacity: 0.45,
    color: "var(--map-active)",
    weight: 2,
  },
  selected: {
    fillColor: "var(--map-active)",
    fillOpacity: 0.75,
    color: "var(--map-active)",
    weight: 2.5,
  },
} satisfies Record<string, PathOptions>;

interface ProvinceState {
  selected: string | null;
  hovered: string | null;
  occupied: ReadonlyMap<string, unknown>;
}

/** De más a menos importante: la mía, la que señalo, con gente, vacía. */
export function provinceStyle(
  name: string,
  { selected, hovered, occupied }: ProvinceState,
): PathOptions {
  if (name === selected) return STYLES.selected;
  if (name === hovered) return STYLES.hovered;
  if (occupied.has(name)) return STYLES.occupied;
  return STYLES.idle;
}
