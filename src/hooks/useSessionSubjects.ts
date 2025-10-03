
import * as React from 'react';
import { senegalHighSchoolSubjects, getSubjectsBySeries } from '@/data/defaultSubjects';
import { useEducationLevel } from '@/hooks/useEducationLevel';

export function useSessionSubjects() {
  const [availableSubjects, setAvailableSubjects] = React.useState<Array<{ id: string; name: string }>>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);
  const { educationLevel } = useEducationLevel();

  React.useEffect(() => {
    console.info('Initialisation de useSessionSubjects');
    
    const fetchSubjects = async () => {
      console.info('Début du chargement des matières pour la session');
      try {
        // Essayer de récupérer les matières depuis le localStorage
        const storedSubjects = localStorage.getItem('user-subjects');
        
        if (storedSubjects) {
          const parsedSubjects = JSON.parse(storedSubjects);
          setAvailableSubjects(parsedSubjects);
          console.info('Matières trouvées dans le localStorage:', parsedSubjects.length);
        }
        // Si aucune matière n'est trouvée, utiliser les matières par défaut adaptées à la série
        else {
          console.info('Aucune matière trouvée dans le localStorage, utilisation des matières par défaut');
          
          // Filtrer les matières selon la série si un niveau lycée est détecté
          let filteredSubjects = senegalHighSchoolSubjects;
          
          if (educationLevel.level && educationLevel.level.toLowerCase().includes('lycée')) {
            const series = educationLevel.series || null;
            filteredSubjects = getSubjectsBySeries(series);
            console.info(`Matières filtrées pour la série ${series || 'toutes'}:`, filteredSubjects.length);
          }
          
          setAvailableSubjects(filteredSubjects);
          console.info('Matières chargées:', filteredSubjects.length);
        }
      } catch (err) {
        console.error('Erreur lors du chargement des matières:', err);
        setError(err instanceof Error ? err : new Error('Erreur inconnue'));
        // Fallback aux matières par défaut
        setAvailableSubjects(senegalHighSchoolSubjects);
      } finally {
        setIsLoading(false);
        console.info('Fin du chargement des matières pour la session');
      }
    };

    fetchSubjects();
  }, [educationLevel]);

  return { availableSubjects, isLoading, error };
}
