import { HandleSSOCallback } from "@clerk/react";
import { Spinner } from "@/shared/components/Spinner";

/** Vuelta de X cuando a Clerk aún le falta terminar el alta o la entrada. */
export function SsoCallback({ onError }: { onError: () => void }) {
  return (
    <div className='flex h-screen items-center justify-center'>
      <Spinner />
      <HandleSSOCallback
        // decorateUrl puede devolver una URL absoluta de Clerk (la necesita Safari).
        navigateToApp={({ decorateUrl }) => window.location.assign(decorateUrl("/"))}
        navigateToSignIn={onError}
        navigateToSignUp={onError}
      />
    </div>
  );
}
