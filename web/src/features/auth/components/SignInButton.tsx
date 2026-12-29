import { XIcon } from "@/shared/components/Icons";
import { Button } from "@/shared/ui/button";
import { useSignInWithX } from "../hooks/useSignInWithX";

export function SignInButton() {
  const { mutate: signIn, isPending } = useSignInWithX();

  return (
    <Button
      onClick={() => signIn()}
      disabled={isPending}
      className='gap-2 transition-all active:scale-95'>
      <XIcon size={16} />
      {isPending ? "Conectando..." : "Iniciar sesión con X"}
    </Button>
  );
}
