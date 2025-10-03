
import React, { useState } from "react";
import { MoreVertical, Edit, Trash, Calendar } from "lucide-react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface SubjectActionsDropdownProps {
  onEditClick: () => void;
  onDeleteClick: () => void;
  onPlanSession: () => void;
  isDisabled?: boolean;
}

export function SubjectActionsDropdown({
  onEditClick,
  onDeleteClick,
  onPlanSession,
  isDisabled = false
}: SubjectActionsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Gérer les actions avec des fonctions qui assurent la fermeture du menu
  const handleAction = (actionFn: () => void, actionName: string) => (e: React.MouseEvent) => {
    if (isDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    
    e.preventDefault();
    e.stopPropagation();
    
    try {
      // Fermer le menu déroulant avant d'exécuter l'action
      setIsOpen(false);
      
      // Timeout pour permettre la fermeture du menu avant d'exécuter l'action
      setTimeout(() => {
        actionFn();
      }, 10);
    } catch (error) {
      console.error(`Erreur lors de l'action ${actionName}:`, error);
      toast.error(`Erreur lors de l'action ${actionName}`);
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isDisabled}>
          <MoreVertical className="h-4 w-4" />
          <span className="sr-only">Menu Actions</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleAction(onPlanSession, "planifier session")} disabled={isDisabled}>
          <Calendar className="h-4 w-4 mr-2" />
          Planifier une session
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleAction(onEditClick, "modifier")} disabled={isDisabled}>
          <Edit className="h-4 w-4 mr-2" />
          Modifier
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          onClick={handleAction(onDeleteClick, "supprimer")} 
          className="text-red-600"
          disabled={isDisabled}
        >
          <Trash className="h-4 w-4 mr-2" />
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
