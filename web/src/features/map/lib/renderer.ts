import { svg, type Renderer } from "leaflet";

/**
 * Leaflet no redibuja hasta que termina el movimiento. Un arrastre recorre como
 * mucho una pantalla, más lo que deslice al soltar: con dos pantallas de margen a
 * cada lado no llega a verse el borde de lo dibujado.
 */
const PADDING = 2;

/** Tope del impulso al soltar, en px/s: unos 360 px, el ancho de un móvil. */
export const INERTIA_MAX_SPEED = 700;

export const createRenderer = (pane = "overlayPane"): Renderer =>
  svg({ padding: PADDING, pane });
