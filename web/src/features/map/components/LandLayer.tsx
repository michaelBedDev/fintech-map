import { useState } from "react";
import { GeoJSON } from "react-leaflet";
import { useLand } from "../hooks/useLand";
import { createRenderer } from "../lib/renderer";

// Por debajo de las provincias, aunque llegue después.
const PANE = "tilePane";

/** Silueta de la tierra, de fondo. Si no carga, el mapa funciona igual. */
export function LandLayer() {
  const { data: land } = useLand();
  const [style] = useState(() => ({
    stroke: false,
    fillColor: "var(--map-land)",
    fillOpacity: 1,
    renderer: createRenderer(PANE),
  }));
  if (!land) return null;

  return <GeoJSON data={land} style={style} pane={PANE} interactive={false} />;
}
