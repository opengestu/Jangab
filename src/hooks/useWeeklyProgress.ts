
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth/useAuth";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { useStudyPreferences } from "./useStudyPreferences";

interface DayProgress {
  jour: string;
  heures: number;
  objectif: number;
}

export const useWeeklyProgress = () => {
  const { user } = useAuth();
  const [weeklyProgress, setWeeklyProgress] = useState<DayProgress[]>([]);
  
  // Utiliser le hook des préférences existant
  const { preferences } = useStudyPreferences();

  useEffect(() => {
    const fetchWeeklyProgress = async () => {
      if (!user) return;

      try {
        const currentDate = new Date();
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay() + 1);
        startOfWeek.setHours(0, 0, 0, 0);

        const days: DayProgress[] = [];
        for (let i = 0; i < 7; i++) {
          const date = new Date(startOfWeek);
          date.setDate(startOfWeek.getDate() + i);
          
          const { data: daySessions } = await supabase
            .from('session_history')
            .select('duration')
            .eq('user_id', user.id)
            .gte('completed_date', date.toISOString())
            .lt('completed_date', new Date(date.getTime() + 24*60*60*1000).toISOString());

          const totalHours = (daySessions?.reduce((acc, session) => acc + (session.duration || 0), 0) || 0) / 60;

          // Calculer l'objectif basé sur les préférences utilisateur
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
          let targetHours = 2; // Valeur par défaut
          
          if (preferences) {
            // Si c'est un week-end et que l'utilisateur ne veut pas étudier le week-end
            if (isWeekend && !preferences.studyWeekends) {
              targetHours = 0;
            } else {
              // Utiliser les heures par jour définies par l'utilisateur
              targetHours = preferences.hoursPerDay;
            }
          }
          
          const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
          
          days.push({
            jour: dayNames[date.getDay()],
            heures: Number(totalHours.toFixed(1)),
            objectif: targetHours
          });
        }

        setWeeklyProgress(days);
      } catch (error) {
        console.error('Error fetching weekly progress:', error);
        toast.error("Impossible de charger la progression hebdomadaire");
      }
    };

    fetchWeeklyProgress();
  }, [user, preferences]); // Ajouter preferences comme dépendance

  return weeklyProgress;
};
