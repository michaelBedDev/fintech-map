import type { LeafletMouseEvent, StyleFunction } from "leaflet";
import { useCallback, useMemo } from "react";
import { GeoJSON } from "react-leaflet";
import type { ProvinceCollection } from "../lib/geo";
import { provinceStyle } from "../lib/provinceStyle";

interface ProvinceLayerProps {
  provinces: ProvinceCollection;
  selected: string | null;
  hovered: string | null;
  occupied: ReadonlyMap<string, unknown>;
  onHover: (province: string | null) => void;
  onSelect: (province: string) => void;
}

const nameOf = (event: LeafletMouseEvent): string =>
  event.propagatedFrom.feature.properties.name;

export function ProvinceLayer({
  provinces,
  selected,
  hovered,
  occupied,
  onHover,
  onSelect,
}: ProvinceLayerProps) {
  const style = useCallback<StyleFunction<{ name: string }>>(
    (feature) =>
      feature
        ? provinceStyle(feature.properties.name, { selected, hovered, occupied })
        : {},
    [selected, hovered, occupied],
  );

  const eventHandlers = useMemo(
    () => ({
      mouseover: (event: LeafletMouseEvent) => {
        event.propagatedFrom.bringToFront(); // que no le tapen el borde
        onHover(nameOf(event));
      },
      mouseout: () => onHover(null),
      click: (event: LeafletMouseEvent) => onSelect(nameOf(event)),
    }),
    [onHover, onSelect],
  );

  return <GeoJSON data={provinces} style={style} eventHandlers={eventHandlers} />;
}
