const COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#2563eb",
];

/** Inicial y color para quien no tiene foto. El mismo nombre da siempre lo mismo. */
export function initialsOf(name: string): { initial: string; color: string } {
  const [first = "?"] = name; // por caracteres completos: respeta los emojis
  const hash = [...name].reduce((sum, char) => sum + (char.codePointAt(0) ?? 0), 0);
  return { initial: first.toUpperCase(), color: COLORS[hash % COLORS.length] };
}
