import { useClerk } from "@clerk/react";
import { useMutation } from "@tanstack/react-query";

export function useSignOut() {
  const { signOut } = useClerk();

  return useMutation({
    mutationFn: () => signOut(),
    meta: { errorMessage: "No se pudo cerrar sesión" },
  });
}
