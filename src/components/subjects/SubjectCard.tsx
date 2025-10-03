
import { useState, useCallback, useEffect } from "react";
import { BookOpen, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Subject } from "@/types/subject";
import { EditSubjectDialog } from "./EditSubjectDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { getSubjectBackground } from "./utils/subjectColors";
import { SubjectActionsDropdown } from "./SubjectActionsDropdown";
import { SubjectProgressSection } from "./SubjectProgress";
import { SubjectHeader } from "./SubjectHeader";
import { useSubjectActions } from "./useSubjectActions";
import { toast } from "sonner";

interface SubjectCardProps {
  subject: Subject;
  onUpdate?: (updatedSubject: Subject) => void;
  onDelete?: (subjectId: string) => void;
  index: number;
}

export function SubjectCard({ subject, onUpdate, onDelete, index = 0 }: SubjectCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentSubject, setCurrentSubject] = useState<Subject>(subject);
  const [isActionInProgress, setIsActionInProgress] = useState(false);

  useEffect(() => {
    setCurrentSubject(subject);
  }, [subject]);
  
  const { 
    handlePlanSession, 
    handleDeleteConfirm,
    isProcessing
  } = useSubjectActions(currentSubject, onUpdate, onDelete);

  const handleEditClick = useCallback(() => {
    if (isActionInProgress || isProcessing) return;
    setIsEditDialogOpen(true);
  }, [isActionInProgress, isProcessing]);
  
  const handleDeleteClick = useCallback(() => {
    if (isActionInProgress || isProcessing) return;
    setIsDeleteDialogOpen(true);
  }, [isActionInProgress, isProcessing]);

  const handleSaveEdit = useCallback(async (updatedSubject: Subject) => {
    if (isActionInProgress || isProcessing) return;
    
    try {
      console.log("Début de la sauvegarde des modifications:", updatedSubject.id);
      setIsActionInProgress(true);
      setCurrentSubject(updatedSubject);
      
      if (onUpdate) {
        await onUpdate(updatedSubject);
      }
      
      setIsEditDialogOpen(false);
      toast.success("Matière mise à jour avec succès");
      console.log("Fin de la sauvegarde des modifications:", updatedSubject.id);
    } catch (error) {
      console.error("Erreur lors de la sauvegarde des modifications:", error);
      toast.error("Une erreur est survenue lors de la mise à jour de la matière.");
    } finally {
      setIsActionInProgress(false);
    }
  }, [onUpdate, isActionInProgress, isProcessing]);

  const safeHandleDeleteConfirm = useCallback(async () => {
    if (isActionInProgress || isProcessing) return Promise.resolve(false);
    
    try {
      console.log("Début de la suppression:", currentSubject.id);
      setIsActionInProgress(true);
      await handleDeleteConfirm();
      console.log("Fin de la suppression:", currentSubject.id);
      return true;
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      toast.error("Une erreur est survenue lors de la suppression de la matière.");
      return false;
    } finally {
      setIsActionInProgress(false);
    }
  }, [handleDeleteConfirm, isActionInProgress, isProcessing, currentSubject.id]);

  const safeHandlePlanSession = useCallback(() => {
    if (isActionInProgress || isProcessing) return;
    
    try {
      console.log("Début de la planification de session:", currentSubject.id);
      setIsActionInProgress(true);
      handlePlanSession();
      console.log("Fin de la planification de session:", currentSubject.id);
    } catch (error) {
      console.error("Erreur lors de la planification de session:", error);
      toast.error("Une erreur est survenue lors de la planification de session.");
    } finally {
      setIsActionInProgress(false);
    }
  }, [handlePlanSession, isActionInProgress, isProcessing, currentSubject.id]);
  
  const isLoading = isActionInProgress || isProcessing;
  
  return (
    <>
      <Card 
        key={currentSubject.id} 
        className={`overflow-hidden transition-all hover:shadow-md ${getSubjectBackground(index)} backdrop-blur-sm border-0`}
      >
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <SubjectHeader subject={currentSubject} />
            <SubjectActionsDropdown
              onEditClick={handleEditClick}
              onDeleteClick={handleDeleteClick}
              onPlanSession={safeHandlePlanSession}
              isDisabled={isLoading}
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <SubjectProgressSection progress={currentSubject.progress} />
              <div className="mt-4">
                {/* action removed - subjects feature deprecated; users should use 'Apprendre' */}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <EditSubjectDialog 
        subject={currentSubject}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSave={handleSaveEdit}
      />

      <DeleteConfirmDialog
        title="Supprimer la matière"
        description="Êtes-vous sûr de vouloir supprimer cette matière ? Cette action ne peut pas être annulée."
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={safeHandleDeleteConfirm}
      />
    </>
  );
}
