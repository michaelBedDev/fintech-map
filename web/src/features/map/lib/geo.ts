import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";
import L from "leaflet";

export type ProvinceFeature = Feature<Polygon | MultiPolygon, { name: string }>;
export type ProvinceCollection = FeatureCollection<
  ProvinceFeature["geometry"],
  ProvinceFeature["properties"]
>;

export interface Point {
  lat: number;
  lng: number;
}

/** Centro del recuadro de cada provincia, por nombre. */
export function provinceCenters(provinces: ProvinceCollection): Map<string, Point> {
  return new Map(
    provinces.features.map((feature) => {
      const { lat, lng } = L.geoJSON(feature).getBounds().getCenter();
      return [feature.properties.name, { lat, lng }];
    }),
  );
}

export function isInsideProvince(
  provinces: ProvinceCollection,
  name: string,
  { lat, lng }: Point,
): boolean {
  const feature = provinces.features.find((f) => f.properties.name === name);
  return feature !== undefined && booleanPointInPolygon([lng, lat], feature);
}
