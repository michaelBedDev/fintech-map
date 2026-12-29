import type { ProvinceCollection } from "../lib/geo";

// Fuente: simplemaps.com (licencia gratuita).
const MAPS = [
  "/assets/maps/spain/provinces.json",
  "/assets/maps/andorra/comunidades.json",
];

export async function fetchProvinces(): Promise<ProvinceCollection> {
  const maps = await Promise.all(MAPS.map(fetchMap));
  return {
    type: "FeatureCollection",
    features: maps.flatMap((map) => map.features),
  };
}

async function fetchMap(url: string): Promise<ProvinceCollection> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("No se pudo cargar el mapa");
  return response.json();
}
