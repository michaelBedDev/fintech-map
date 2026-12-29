import { request } from "@/shared/api/httpClient";
import type { Profile } from "../model/profile";

export const profilesApi = {
  list: () => request<Profile[]>("/profiles"),

  /** Perfil propio; la API lo crea la primera vez que se entra. */
  me: () => request<Profile>("/me", { auth: true }),

  setProvince: (nombre: string) =>
    request<Profile>("/me/provincia", {
      method: "PUT",
      body: { nombre },
      auth: true,
    }),

  setMarker: (position: { lat: number; lng: number }) =>
    request<Profile>("/me/marker", { method: "PUT", body: position, auth: true }),

  /** Borra el perfil, sus mensajes y el usuario de Clerk. */
  deleteAccount: () => request<void>("/me", { method: "DELETE", auth: true }),
};
