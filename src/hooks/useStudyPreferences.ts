
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth/useAuth";
import { StudyPreferences, UserPreferencesRow } from "@/types/userPreferences";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

export const useStudyPreferences = () => {
  const { user } = useAuth();
  
  const { 
    data: preferences, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['studyPreferences', user?.id],
    queryFn: async (): Promise<StudyPreferences | null> => {
      if (!user) return null;

      try {
        // Utilisation temporaire de 'any' pour contourner les types obsolètes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any)
          .from('user_preferences')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          // PGRST116 est le code pour "no rows returned" - ce n'est pas une erreur dans notre cas
          console.error("Erreur lors de la récupération des préférences:", error);
          throw error;
        }

        if (data) {
          const userPrefs = data as UserPreferencesRow;
          return {
            hoursPerDay: userPrefs.hours_per_day,
            goalType: userPrefs.goal_type,
            specificExam: userPrefs.specific_exam,
            examDate: userPrefs.exam_date,
            studyWeekends: userPrefs.study_weekends,
            studyEvenings: userPrefs.study_evenings,
            studyMornings: userPrefs.study_mornings,
            notificationsEnabled: userPrefs.notifications_enabled
          };
        }
        
        return null;
      } catch (err) {
        console.error("Erreur lors de la récupération des préférences:", err);
        throw err;
      }
    },
    enabled: !!user
  });

  const updatePreferences = async (newPreferences: Partial<StudyPreferences>) => {
    if (!user) {
      toast.error("Vous devez être connecté pour mettre à jour vos préférences");
      return false;
    }
    
    try {
      // Création d'un objet correctement typé pour l'upsert
      const dbPreferences = {
        user_id: user.id, // Toujours inclure user_id (c'est obligatoire)
        ...(newPreferences.hoursPerDay !== undefined && { hours_per_day: newPreferences.hoursPerDay }),
        ...(newPreferences.goalType !== undefined && { goal_type: newPreferences.goalType }),
        ...(newPreferences.specificExam !== undefined && { specific_exam: newPreferences.specificExam }),
        ...(newPreferences.examDate !== undefined && { exam_date: newPreferences.examDate }),
        ...(newPreferences.studyWeekends !== undefined && { study_weekends: newPreferences.studyWeekends }),
        ...(newPreferences.studyEvenings !== undefined && { study_evenings: newPreferences.studyEvenings }),
        ...(newPreferences.studyMornings !== undefined && { study_mornings: newPreferences.studyMornings }),
        ...(newPreferences.notificationsEnabled !== undefined && { notifications_enabled: newPreferences.notificationsEnabled })
      };
      
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('user_preferences')
        .upsert(dbPreferences);

      if (error) throw error;
      
      // Refresh data
      await refetch();
      return true;
    } catch (err) {
      console.error("Erreur lors de la mise à jour des préférences:", err);
      toast.error("Impossible de mettre à jour les préférences");
      return false;
    }
  };

  return { 
    preferences, 
    isLoading, 
    error,
    updatePreferences,
    refetch
  };
};
