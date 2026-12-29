/** Número redondeado hacia abajo: 7, 20+, 400+, 1.2k+ */
export function formatCount(n: number): string {
  if (n < 10) return `${n}`;
  if (n < 100) return `${Math.floor(n / 10) * 10}+`;
  if (n < 1_000) return `${Math.floor(n / 100) * 100}+`;
  if (n < 10_000) return `${Math.floor(n / 100) / 10}k+`;
  return `${Math.floor(n / 1_000)}k+`;
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
