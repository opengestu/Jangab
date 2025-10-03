
import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/useAuth";

export interface EducationLevel {
  level?: string;    // primaire, collège, lycée, université
  series?: string;   // S, L, ES, etc.
  year?: string;     // CP, CE1, 6ème, Terminale, etc.
  displayText?: string; // Texte formaté
}

export function useEducationLevel() {
  const { user } = useAuth();
  const [educationLevel, setEducationLevel] = useState<EducationLevel>({
    level: "lycée",
    series: "S",
    year: "terminale"
  });
  
  // Récupérer les préférences éducatives de l'utilisateur depuis la base de données ET le stockage local
  useEffect(() => {
    if (user) {
      // D'abord essayer de récupérer depuis la base de données
      const fetchFromDatabase = async () => {
        try {
          const { supabase } = await import("@/integrations/supabase/client");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const { data: profile, error } = await (supabase as any)
            .from('student_profiles')
            .select('education_year')
            .eq('id', user.id)
            .single();

          if (!error && profile?.education_year) {
            console.log('Niveau récupéré depuis la DB:', profile.education_year);
            setEducationLevel({
              level: "collège", // On peut déduire ça depuis education_year
              year: profile.education_year,
              displayText: profile.education_year
            });
            return;
          }
        } catch (dbError) {
          console.error("Erreur lors de la récupération du niveau depuis la DB:", dbError);
        }

        // Fallback vers localStorage si la DB échoue
        try {
          const savedLevel = localStorage.getItem(`education_level_${user.id}`);
          if (savedLevel) {
            const parsedLevel = JSON.parse(savedLevel) as EducationLevel;
            setEducationLevel(parsedLevel);
            console.log('Niveau récupéré depuis localStorage:', parsedLevel);
          }
        } catch (error) {
          console.error("Erreur lors de la récupération du niveau éducatif:", error);
        }
      };

      fetchFromDatabase();
    }
  }, [user]);
  
  // Mettre à jour les préférences éducatives
  const updateEducationLevel = (newLevel: EducationLevel) => {
    const updatedLevel = {
      ...educationLevel,
      ...newLevel,
      displayText: formatEducationLevel({...educationLevel, ...newLevel})
    };
    
    setEducationLevel(updatedLevel);
    
    if (user) {
      try {
        localStorage.setItem(`education_level_${user.id}`, JSON.stringify(updatedLevel));
      } catch (error) {
        console.error("Erreur lors de l'enregistrement du niveau éducatif:", error);
      }
    }
  };
  
  // Format the education level for display
  const formatEducationLevel = (level: EducationLevel): string => {
    if (!level.level) return "Niveau non défini";
    
    let displayText = capitalizeFirstLetter(level.level);
    
    if (level.level === "lycée" && level.series) {
      displayText += ` - Série ${level.series}`;
    }
    
    if (level.year) {
      displayText += ` - ${capitalizeFirstLetter(level.year)}`;
    }
    
    return displayText;
  };
  
  const capitalizeFirstLetter = (string: string): string => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };
  
  // Export these functions to fix the errors in SessionResources.tsx
  const isEducationCategory = (level: string, category: string): boolean => {
    return level.toLowerCase() === category.toLowerCase();
  };
  
  // Export this function to fix the errors in SessionResources.tsx
  const getDifficultyValue = (difficulty: string): number => {
    const lower = difficulty.toLowerCase();
    if (lower.includes("débutant")) return 1;
    if (lower.includes("intermédiaire")) return 2;
    if (lower.includes("avancé")) return 3;
    return 1; // Par défaut débutant
  };
  
  // Ajouter le texte d'affichage s'il n'est pas défini
  if (!educationLevel.displayText) {
    educationLevel.displayText = formatEducationLevel(educationLevel);
  }
  
  return {
    educationLevel,
    level: educationLevel.level,
    series: educationLevel.series,
    year: educationLevel.year,
    displayText: educationLevel.displayText,
    updateEducationLevel,
    isEducationCategory,
    getDifficultyValue
  };
}

// Export these functions directly to be used outside the hook too
export const isEducationCategory = (level: string, category: string): boolean => {
  return level.toLowerCase() === category.toLowerCase();
};

export const getDifficultyValue = (difficulty: string): number => {
  const lower = difficulty.toLowerCase();
  if (lower.includes("débutant")) return 1;
  if (lower.includes("intermédiaire")) return 2;
  if (lower.includes("avancé")) return 3;
  return 1; // Par défaut débutant
};
