import type { GeometryCollection } from "geojson";
import { fetchMap } from "./fetchMap";

// Fuente: Natural Earth (dominio público), con más detalle cerca de España.
export const fetchLand = () =>
  fetchMap<GeometryCollection>("/assets/maps/world/land.json");
