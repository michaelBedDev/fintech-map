import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";

interface ConfirmProvinceDialogProps {
  open: boolean;
  current: string | null;
  candidate: string;
  isSaving: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmProvinceDialog({
  open,
  current,
  candidate,
  isSaving,
  onConfirm,
  onCancel,
}: ConfirmProvinceDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {current ? "Cambiar de provincia" : "Seleccionar provincia"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {current
              ? `¿Quieres cambiar de ${current} a ${candidate}?`
              : `¿Quieres ubicarte en ${candidate}?`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSaving}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            disabled={isSaving}
            onClick={(event) => {
              event.preventDefault(); // el diálogo sigue abierto hasta guardar
              onConfirm();
            }}>
            {isSaving ? "Guardando..." : "Confirmar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
