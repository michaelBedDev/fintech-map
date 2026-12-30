import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { SsoCallback } from "@/features/auth";

export const Route = createFileRoute("/sso-callback")({ component: SsoCallbackPage });

function SsoCallbackPage() {
  const navigate = useNavigate();

  return (
    <SsoCallback
      onError={() => {
        toast.error("No se pudo completar el inicio de sesión con X");
        navigate({ to: "/" });
      }}
    />
  );
}
