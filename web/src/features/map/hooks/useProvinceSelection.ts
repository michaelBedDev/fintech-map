import { useState } from "react";
import { toast } from "sonner";
import { type Profile, useSetProvince } from "@/features/profiles";

/** Elegir provincia: clic en el mapa → confirmar → guardar. */
export function useProvinceSelection(me: Profile | undefined) {
  const [isOpen, setIsOpen] = useState(false);
  // Se conserva al cerrar para que el texto no cambie durante la animación.
  const [candidate, setCandidate] = useState("");
  const { mutate: setProvince, isPending: isSaving } = useSetProvince();

  const select = (province: string) => {
    if (!me) {
      toast.error("Inicia sesión para seleccionar tu provincia");
    } else if (province === me.provincia) {
      toast.info("Ya estás en esta provincia");
    } else {
      setCandidate(province);
      setIsOpen(true);
    }
  };

  const confirm = () =>
    setProvince(candidate, {
      onSuccess: () => {
        setIsOpen(false);
        toast.success(`Te has ubicado en ${candidate}`);
      },
    });

  return {
    candidate,
    isOpen,
    isSaving,
    select,
    confirm,
    cancel: () => setIsOpen(false),
  };
}
