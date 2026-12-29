export async function fetchMap<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("No se pudo cargar el mapa");
  return response.json();
}
