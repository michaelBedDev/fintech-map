import type { ProvinceCollection } from "../lib/geo";
import { fetchMap } from "./fetchMap";

// Fuente: simplemaps.com (licencia gratuita).
const MAPS = [
  "/assets/maps/spain/provinces.json",
  "/assets/maps/andorra/comunidades.json",
];

export async function fetchProvinces(): Promise<ProvinceCollection> {
  const maps = await Promise.all(
    MAPS.map((url) => fetchMap<ProvinceCollection>(url)),
  );
  return {
    type: "FeatureCollection",
    features: maps.flatMap((map) => map.features),
  };
}
