
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { Subject } from "@/types/subject";

export const useSubjectActions = (
  subject: Subject,
  onUpdate?: (updatedSubject: Subject) => void,
  onDelete?: (subjectId: string) => void
) => {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePlanSession = useCallback(() => {
    try {
      navigate('/session-create', { 
        state: { 
          selectedSubject: subject.id,
          fromSubject: true
        } 
      });
      return true;
    } catch (err) {
      console.error("Erreur lors de la navigation:", err);
      toast.error("Erreur lors de la création d'une session");
      return false;
    }
  }, [navigate, subject.id]);

  const handleDeleteConfirm = useCallback(async () => {
    if (isProcessing) return Promise.reject(new Error("Une action est déjà en cours"));
    
    try {
      setIsProcessing(true);
      if (onDelete) {
        await onDelete(subject.id);
        toast.success("Matière supprimée avec succès");
        return true;
      }
      return Promise.resolve(false);
    } catch (err) {
      console.error("Erreur lors de la suppression:", err);
      toast.error("Erreur lors de la suppression de la matière");
      return Promise.reject(err);
    } finally {
      setIsProcessing(false);
    }
  }, [subject.id, onDelete, isProcessing]);

  return {
    handlePlanSession,
    handleDeleteConfirm,
    isProcessing
  };
};
