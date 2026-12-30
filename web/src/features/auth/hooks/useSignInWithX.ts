import { useSignIn } from "@clerk/react";
import { useMutation } from "@tanstack/react-query";

/** Entrar con X (OAuth 2.0). Sirve igual para registrarse. */
export function useSignInWithX() {
  const { signIn } = useSignIn();

  return useMutation({
    mutationFn: async () => {
      const { error } = await signIn.sso({
        strategy: "oauth_x",
        redirectUrl: "/",
        redirectCallbackUrl: "/sso-callback",
      });
      if (error) throw error;
    },
    meta: { errorMessage: "No se pudo iniciar sesión" },
  });
}
