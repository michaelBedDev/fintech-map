import { useCallback } from "react";
import { toast } from "sonner";
import { type Profile, useSetMarker } from "@/features/profiles";
import { isInsideProvince, type Point, type ProvinceCollection } from "../lib/geo";

/** Guarda la posición elegida al arrastrar mi avatar. Devuelve false si no vale. */
export function useMoveMarker(
  me: Profile | undefined,
  provinces: ProvinceCollection | undefined,
) {
  const { mutateAsync: setMarker } = useSetMarker();
  const myProvince = me?.provincia;

  return useCallback(
    async (position: Point): Promise<boolean> => {
      if (!myProvince || !provinces) return false;

      if (!isInsideProvince(provinces, myProvince, position)) {
        toast.error("La posición debe estar dentro de tu provincia");
        return false;
      }

      try {
        await setMarker(position);
        toast.success("Posición guardada");
        return true;
      } catch {
        return false; // el error ya se muestra de forma global
      }
    },
    [myProvince, provinces, setMarker],
  );
}
