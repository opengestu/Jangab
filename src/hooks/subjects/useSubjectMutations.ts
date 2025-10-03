
import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Subject } from "@/types/subject";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/useAuth";

export const useSubjectMutations = (refreshSubjects: () => Promise<boolean>) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const { user } = useAuth();

  const handleSubjectUpdate = async (updatedSubject: Subject) => {
    if (isProcessing) return false;
    
    try {
      setIsProcessing(true);
      
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('user_subjects')
        .update({
          name: updatedSubject.name,
          priority: updatedSubject.priority,
          progress: updatedSubject.progress,
          last_studied: updatedSubject.lastStudied
        })
        .eq('id', updatedSubject.id);

      if (error) throw error;
      
      return true;
    } catch (err) {
      console.error("Erreur lors de la mise à jour:", err);
      toast.error("Erreur lors de la mise à jour de la matière");
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubjectDelete = async (subjectId: string) => {
    if (isProcessing) return false;
    
    try {
      setIsProcessing(true);
      
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('user_subjects')
        .delete()
        .eq('id', subjectId)
        .eq('user_id', user.id);

      if (error) throw error;
      
      return true;
    } catch (err) {
      console.error("Erreur lors de la suppression:", err);
      toast.error("Erreur lors de la suppression de la matière");
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    handleSubjectUpdate,
    handleSubjectDelete,
    isProcessing
  };
};
