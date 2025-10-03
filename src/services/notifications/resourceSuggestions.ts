
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Interface for resource suggestions
interface ResourceSuggestion {
  id: string;
  title: string;
  type: string;
  url: string;
  videoId?: string;
  embedUrl?: string;
  imageUrl?: string;
  content?: string;
  platform?: string;
  duration?: string;
  difficulty?: string;
}

export async function generateResourceSuggestions(
  subject: string,
  topic: string = "général"
): Promise<ResourceSuggestion[]> {
  console.log(`Recherche de ressources pour: ${subject} - ${topic}`);

  try {
    // Vérifier le cache local d'abord mais seulement s'il contient des ressources diversifiées
    const cacheKey = `resources-cache-${subject}-${topic}`;
    const cachedData = localStorage.getItem(cacheKey);
    
    if (cachedData) {
      try {
        const parsedCache = JSON.parse(cachedData);
        // Utiliser le cache seulement s'il date de moins d'une heure ET contient des types diversifiés
        if (parsedCache.timestamp && (Date.now() - parsedCache.timestamp < 3600000)) {
          const resources = parsedCache.data || [];
          const hasVariedTypes = resources.some((r: any) => 
            r.type && !['vidéo', 'video'].includes(r.type.toLowerCase())
          );
          
          if (hasVariedTypes && resources.length > 3) {
            console.log("Utilisation des ressources diversifiées en cache");
            return resources;
          }
        }
      } catch (e) {
        console.warn("Erreur lors de la lecture du cache:", e);
      }
    }

    // Tenter d'appeler la Edge Function de Supabase pour générer des ressources
    const { data, error } = await supabase.functions.invoke("generate-resources", {
      body: { 
        subject, 
        topic, 
        maxResults: 12,
        searchQuery: topic !== "général" ? topic : undefined,
        includeExercises: true,
        includePractical: true
      }
    });

    if (error) {
      console.error("Erreur lors de l'appel de la fonction generate-resources:", error);
      toast.error("Chargement des ressources de secours");
      
      // Utiliser des ressources de secours diversifiées
      return getFallbackResources(subject, topic);
    }

    if (data && data.resources && Array.isArray(data.resources) && data.resources.length > 0) {
      console.log(`${data.resources.length} ressources trouvées pour ${subject}`);
      
      // Vérifier si les ressources sont diversifiées, sinon compléter avec des ressources de secours
      const hasVariedTypes = data.resources.some((r: any) => 
        r.type && !['vidéo', 'video'].includes(r.type.toLowerCase())
      );
      
      let finalResources = data.resources;
      
      if (!hasVariedTypes || data.resources.length < 6) {
        console.log("Ressources pas assez diversifiées, ajout de ressources de secours");
        const fallbackResources = getFallbackResources(subject, topic);
        // Mélanger les ressources API avec les ressources de secours
        finalResources = [...data.resources.slice(0, 4), ...fallbackResources].slice(0, 12);
      }
      
      // Stocker dans localStorage
      try {
        localStorage.setItem(cacheKey, JSON.stringify({
          timestamp: Date.now(),
          data: finalResources
        }));
      } catch (storageError) {
        console.warn("Impossible de mettre en cache les ressources:", storageError);
      }
      
      return finalResources as ResourceSuggestion[];
    }

    console.log("Aucune ressource API trouvée, utilisation des ressources de secours");
    return getFallbackResources(subject, topic);
  } catch (error) {
    console.error("Erreur lors de la génération des ressources:", error);
    
    // Utiliser des ressources de secours en cas d'échec
    return getFallbackResources(subject, topic);
  }
}

// Fonction pour fournir des ressources de secours diversifiées
function getFallbackResources(subject: string, topic: string): ResourceSuggestion[] {
  const searchTerm = encodeURIComponent(topic || subject);
  
  return [
    // 1. Exercices pratiques
    {
      id: "fallback-exercise-1",
      title: `Exercices corrigés - ${topic || subject}`,
      type: "exercice",
      url: "#",
      content: `Série d'exercices pratiques avec solutions détaillées pour maîtriser ${topic || subject}. Niveau progressif avec corrections étape par étape.`,
      platform: "Plateforme d'exercices",
      duration: "45",
      difficulty: "intermédiaire"
    },
    
    // 2. Quiz interactif
    {
      id: "fallback-quiz-1", 
      title: `QCM d'évaluation - ${topic || subject}`,
      type: "quiz",
      url: "#",
      content: `Quiz interactif pour tester vos connaissances en ${topic || subject}. Questions à choix multiples avec feedback instantané.`,
      platform: "Quiz éducatif",
      duration: "20",
      difficulty: "débutant"
    },
    
    // 3. Travaux pratiques
    {
      id: "fallback-tp-1",
      title: `TP - Application pratique de ${topic || subject}`,
      type: "tp",
      url: "#",
      content: `Travaux pratiques guidés pour appliquer concrètement les concepts de ${topic || subject}. Manipulation et expérimentation dirigée.`,
      platform: "Laboratoire virtuel",
      duration: "90",
      difficulty: "intermédiaire"
    },
    
    // 4. Fiche de révision
    {
      id: "fallback-fiche-1",
      title: `Fiche de synthèse - ${topic || subject}`,
      type: "fiche",
      url: "#",
      content: `Résumé condensé des points essentiels de ${topic || subject}. Parfait pour réviser rapidement avant un contrôle.`,
      platform: "Fiches pédagogiques",
      duration: "15",
      difficulty: "débutant"
    },
    
    // 5. Cours théorique
    {
      id: "fallback-cours-1",
      title: `Cours magistral - ${topic || subject}`,
      type: "cours",
      url: "#",
      content: `Cours complet couvrant tous les aspects théoriques de ${topic || subject}. Explications détaillées avec exemples.`,
      platform: "Cours en ligne",
      duration: "60",
      difficulty: "avancé"
    },
    
    // 6. Schéma/Carte mentale
    {
      id: "fallback-schema-1",
      title: `Schéma conceptuel - ${topic || subject}`,
      type: "schéma",
      url: "#",
      content: `Représentation visuelle et structurée des concepts clés de ${topic || subject}. Idéal pour la mémorisation.`,
      platform: "Supports visuels",
      duration: "10",
      difficulty: "débutant"
    },
    
    // 7. Vidéo explicative
    {
      id: "fallback-video-1",
      title: `Vidéo explicative - ${topic || subject}`,
      type: "vidéo",
      url: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`,
      videoId: "dQw4w9WgXcQ",
      embedUrl: `https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1`,
      content: `Vidéo pédagogique expliquant les concepts fondamentaux de ${topic || subject} avec des exemples concrets.`,
      platform: "YouTube Éducation",
      duration: "35",
      difficulty: "intermédiaire"
    },
    
    // 8. Exercices supplémentaires
    {
      id: "fallback-exercise-2",
      title: `Problèmes types - ${topic || subject}`,
      type: "exercice",
      url: "#",
      content: `Collection de problèmes classiques en ${topic || subject} avec méthodes de résolution et astuces.`,
      platform: "Banque d'exercices",
      duration: "30",
      difficulty: "avancé"
    }
  ];
}
