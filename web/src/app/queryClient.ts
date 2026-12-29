import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** Qué estaba intentando el usuario: "No se pudo enviar el mensaje". */
      errorMessage?: string;
    };
  }
}

/** Los errores de red se muestran aquí, una vez, y no en cada hook. */
function showError(error: Error, context?: string) {
  const message = context ? `${context}. ${error.message}` : error.message;
  toast.error(message, { id: message }); // el mismo error no se apila
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: (error) => showError(error) }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _result, mutation) =>
        showError(error, mutation.meta?.errorMessage),
    }),
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
  });
}
