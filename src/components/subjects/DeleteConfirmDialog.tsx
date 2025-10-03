
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { Loader2 } from "lucide-react";

interface DeleteConfirmDialogProps {
  title: string;
  description: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void | boolean>;
}

export function DeleteConfirmDialog({
  title,
  description,
  open,
  onOpenChange,
  onConfirm,
}: DeleteConfirmDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirm = async () => {
    if (isProcessing) return;
    
    try {
      console.log("Début de la confirmation de suppression");
      setIsProcessing(true);
      const result = await onConfirm();
      console.log("Résultat de la suppression:", result);
    } catch (error) {
      console.error("Erreur lors de la confirmation:", error);
    } finally {
      setIsProcessing(false);
      // Toujours fermer la boîte de dialogue après traitement, même en cas d'erreur
      onOpenChange(false);
      console.log("Fin de la confirmation de suppression, dialogue fermé");
    }
  };

  const handleCancel = () => {
    if (isProcessing) {
      console.log("Annulation ignorée car une action est en cours");
      return;
    }
    console.log("Annulation, fermeture du dialogue");
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={(newState) => {
      // Ne permettre la fermeture que si nous ne sommes pas en train de traiter
      if (isProcessing && !newState) {
        console.log("Tentative de fermeture du dialogue bloquée pendant le traitement");
        return;
      }
      console.log("Changement d'état du dialogue:", newState);
      onOpenChange(newState);
    }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel} disabled={isProcessing}>Annuler</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleConfirm();
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Suppression...
              </>
            ) : (
              "Supprimer"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
