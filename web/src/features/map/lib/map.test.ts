import { expect, it } from "vitest";
import { makeProfile } from "@/test/profiles";
import { isInsideProvince, type ProvinceCollection, provinceCenters } from "./geo";
import { groupByProvince, placeMarkers } from "./markers";
import { provinceStyle } from "./provinceStyle";

/** Lugo: un cuadrado de 2×2 grados con esquina en lng 0, lat 40. */
const provinces: ProvinceCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Lugo" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [0, 40],
            [2, 40],
            [2, 42],
            [0, 42],
            [0, 40],
          ],
        ],
      },
    },
  ],
};
const centers = provinceCenters(provinces);

it("calcula el centro de cada provincia", () => {
  expect(centers.get("Lugo")).toEqual({ lat: 41, lng: 1 });
});

it("sabe si un punto está dentro de la provincia", () => {
  expect(isInsideProvince(provinces, "Lugo", { lat: 41, lng: 1 })).toBe(true);
  expect(isInsideProvince(provinces, "Lugo", { lat: 1, lng: 41 })).toBe(false);
  expect(isInsideProvince(provinces, "Atlantis", { lat: 41, lng: 1 })).toBe(false);
});

it("agrupa por provincia y descarta a quien no ha elegido", () => {
  const ana = makeProfile();
  const sinProvincia = makeProfile({ id: "2", provincia: null, provincia_id: null });
  expect([...groupByProvince([ana, sinProvincia])]).toEqual([["Lugo", [ana]]]);
});

it("respeta la posición elegida y reparte al resto alrededor del centro", () => {
  const placed = makeProfile({ id: "1", marker_lat: 40.5, marker_lng: 0.5 });
  const rest = [makeProfile({ id: "2" }), makeProfile({ id: "3" })];
  const markers = placeMarkers(groupByProvince([placed, ...rest]), centers);

  const positions = new Map(markers.map((m) => [m.profile.id, m.position]));
  expect(positions.get("1")).toEqual({ lat: 40.5, lng: 0.5 });
  expect(positions.get("2")).not.toEqual(positions.get("3"));
});

it("pone en el centro a quien está solo e ignora provincias sin mapa", () => {
  const solo = placeMarkers(groupByProvince([makeProfile()]), centers);
  expect(solo[0].position).toEqual({ lat: 41, lng: 1 });
  const perdido = groupByProvince([makeProfile({ provincia: "Atlantis" })]);
  expect(placeMarkers(perdido, centers)).toEqual([]);
});

it("mi provincia destaca sobre la señalada y esta sobre las ocupadas", () => {
  const occupied = new Map([["Lugo", 1]]);
  const style = (selected: string | null, hovered: string | null) =>
    provinceStyle("Lugo", { selected, hovered, occupied }).fillOpacity;
  expect(style("Lugo", "Lugo")).toBe(0.75);
  expect(style(null, "Lugo")).toBe(0.45);
  expect(style(null, null)).toBe(0.4);
  expect(style("Madrid", null)).toBe(0.4);
});
