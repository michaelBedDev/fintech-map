import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession, useSignOut } from "@/features/auth";
import { profilesApi } from "../api/profilesApi";
import type { Profile } from "../model/profile";
import { meQuery, profilesQuery } from "./queries";

/** Guarda el perfil que devuelve la API y refresca el de la lista del mapa. */
function useSaveMe() {
  const queryClient = useQueryClient();
  const { user } = useSession();

  return (me: Profile) => {
    queryClient.setQueryData(meQuery(user?.id).queryKey, me);
    return queryClient.invalidateQueries({ queryKey: profilesQuery.queryKey });
  };
}

export function useSetProvince() {
  return useMutation({
    mutationFn: profilesApi.setProvince,
    onSuccess: useSaveMe(),
    meta: { errorMessage: "No se pudo cambiar la provincia" },
  });
}

export function useSetMarker() {
  return useMutation({
    mutationFn: profilesApi.setMarker,
    onSuccess: useSaveMe(),
    meta: { errorMessage: "No se pudo guardar la posición" },
  });
}

export function useDeleteAccount() {
  const { mutateAsync: signOut } = useSignOut();

  return useMutation({
    mutationFn: async () => {
      await profilesApi.deleteAccount();
      // El usuario ya no existe en Clerk, así que cerrar la sesión puede fallar:
      // recargar limpia lo que quede en el navegador.
      await signOut().catch(() => undefined);
      window.location.assign("/");
    },
    meta: { errorMessage: "No se pudo eliminar la cuenta" },
  });
}
