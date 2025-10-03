
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth/useAuth";
import { toast } from "sonner";
import { useStudyPreferences } from "../useStudyPreferences";

export type UserStats = {
  studyTime: number;
  studyTimeProgress: number;
  activeSubjects: number;
  scheduledSessions: number;
};

export const useUserStats = () => {
  const { user } = useAuth();
  const { preferences } = useStudyPreferences();

  return useQuery({
    queryKey: ['userStats', user?.id, preferences?.hoursPerDay],
    queryFn: async (): Promise<UserStats> => {
      if (!user) {
        throw new Error("User not authenticated");
      }

      try {
        console.log("Fetching user stats for user ID:", user.id);
        
        // Fetch active subjects count
        // Utilisation temporaire de 'any' pour contourner les types obsolètes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: subjects, error: subjectsError } = await (supabase as any)
          .from('user_subjects')
          .select('id')
          .eq('user_id', user.id);

        if (subjectsError) {
          console.error("Error fetching subjects:", subjectsError);
          throw subjectsError;
        }
        
        const activeSubjects = subjects?.length || 0;
        console.log(`Found ${activeSubjects} active subjects`);
        
        // Fetch upcoming sessions count
        const now = new Date();
        
        // Utilisation temporaire de 'any' pour contourner les types obsolètes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: sessions, error: sessionsError } = await (supabase as any)
          .from('sessions')
          .select('id')
          .eq('user_id', user.id)
          .eq('status', 'scheduled')
          .gte('date', now.toISOString());

        if (sessionsError) {
          console.error("Error fetching scheduled sessions:", sessionsError);
          throw sessionsError;
        }
        
        const scheduledSessions = sessions?.length || 0;
        console.log(`Found ${scheduledSessions} scheduled sessions`);

        // Calculate study time from session_history for current week
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)); // Monday
        startOfWeek.setHours(0, 0, 0, 0);

        // Utilisation temporaire de 'any' pour contourner les types obsolètes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: completedSessions, error: historyError } = await (supabase as any)
          .from('session_history')
          .select('duration')
          .eq('user_id', user.id)
          .gte('completed_date', startOfWeek.toISOString())
          .lte('completed_date', now.toISOString());

        if (historyError) {
          console.error("Error fetching session history:", historyError);
          throw historyError;
        }
        
        // Calculate total hours from minutes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const totalMinutes = completedSessions?.reduce((acc: number, session: any) => acc + (session.duration || 0), 0) || 0;
        const studyTime = parseFloat((totalMinutes / 60).toFixed(1));
        console.log(`Total study time this week: ${studyTime}h (${totalMinutes} minutes)`);
        console.log(`User preferences - hours per day: ${preferences?.hoursPerDay || 'not loaded'}`);
        
        // Get previous week's data for comparison
        const startOfPrevWeek = new Date(startOfWeek);
        startOfPrevWeek.setDate(startOfPrevWeek.getDate() - 7);
        
        const endOfPrevWeek = new Date(startOfWeek);
        endOfPrevWeek.setMilliseconds(endOfPrevWeek.getMilliseconds() - 1);
        
        // Utilisation temporaire de 'any' pour contourner les types obsolètes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: prevWeekSessions, error: prevWeekError } = await (supabase as any)
          .from('session_history')
          .select('duration')
          .eq('user_id', user.id)
          .gte('completed_date', startOfPrevWeek.toISOString())
          .lt('completed_date', endOfPrevWeek.toISOString());
          
        if (prevWeekError) {
          console.error("Error fetching previous week session history:", prevWeekError);
          throw prevWeekError;
        }
        
        // Calculate progress percentage compared to previous week
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const prevWeekMinutes = prevWeekSessions?.reduce((acc: number, session: any) => acc + (session.duration || 0), 0) || 0;
        const studyTimeProgress = prevWeekMinutes ? 
          Math.round((totalMinutes - prevWeekMinutes) / prevWeekMinutes * 100) : 
          (totalMinutes > 0 ? 100 : 0);
        
        // Return all stats
        const stats = {
          studyTime,
          studyTimeProgress,
          activeSubjects,
          scheduledSessions
        };
        
        console.log("Final user stats:", stats);
        return stats;
      } catch (error) {
        console.error("Error fetching user stats:", error);
        toast.error("Impossible de charger les statistiques");
        throw error;
      }
    },
    enabled: !!user,
    staleTime: 60000, // Don't refetch within 1 minute
    refetchOnWindowFocus: true, // Refetch when tab gets focus
  });
};
