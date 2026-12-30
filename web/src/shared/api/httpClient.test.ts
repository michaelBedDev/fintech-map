import { afterEach, expect, it, vi } from "vitest";
import { request } from "./httpClient";

function respond(body: BodyInit | null, status = 200) {
  const fetchMock = vi.fn(
    async (_url: string, _init: RequestInit) => new Response(body, { status }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

it("pide sin token por defecto", async () => {
  const fetchMock = respond('[{"id":"1"}]');
  await expect(request("/profiles")).resolves.toEqual([{ id: "1" }]);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe("/api/v1/profiles");
  expect(new Headers(init.headers).has("Authorization")).toBe(false);
});

it("envía el cuerpo y el token de la sesión", async () => {
  const fetchMock = respond("{}");
  await request("/me/provincia", {
    method: "PUT",
    body: { nombre: "Lugo" },
    auth: true,
  });
  const [, init] = fetchMock.mock.calls[0];
  const headers = new Headers(init.headers);
  expect(init.method).toBe("PUT");
  expect(init.body).toBe('{"nombre":"Lugo"}');
  expect(headers.get("Authorization")).toBe("Bearer token");
  expect(headers.get("Content-Type")).toBe("application/json");
});

it("acepta respuestas sin contenido", async () => {
  respond(null, 204);
  await expect(request("/me", { method: "DELETE" })).resolves.toBeUndefined();
});

it.each([
  ['{"detail":"No existe"}', 404, "No existe"],
  ["<html>Bad Gateway</html>", 502, "Error del servidor (502)"],
  ['{"detail":[{"msg":"x"}]}', 422, "Error del servidor (422)"],
])("convierte el error %s en un mensaje", async (body, status, message) => {
  respond(body, status);
  await expect(request("/x")).rejects.toMatchObject({ status, message });
});
