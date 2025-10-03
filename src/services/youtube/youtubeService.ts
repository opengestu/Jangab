
import { toast } from 'sonner';

// Interface pour les vidéos YouTube
interface YouTubeVideo {
  id: string;
  title: string;
  url: string;
  videoId: string;
  embedUrl: string;
  imageUrl?: string;
  content?: string;
  platform?: string;
  duration?: string;
  difficulty?: string;
  type: string;
}

// Liste de videoIds fonctionnels garantis (testés et vérifiés)
const reliableVideoIds = [
  "9TcU5jNbGLI",  // Khan Academy - Géométrie
  "f8jrJX-xlgc",  // Cours de maths
  "wDnbKiqCCAc",  // Mathrix - Trigonométrie
  "J22ty5MzXGs",  // Équations à une inconnue
  "YfmIDeri0Zs",  // Pythagore et Thalès
  "kUBIJdGsD1A",  // Loi de Newton - Exemple
  "eXb5eNWWiN0",  // Principes fondamentaux
  "NXMGMhbf8Ss",  // Cours magistral
  "jbIh9b1WPgU",  // Physique - cours complet
  "6bjfA0pFjfE",  // Analyse mathématique
  "JM9Tg-soLUM"   // Intégrales définies
];

// Fonction pour récupérer des vidéos YouTube par sujet
export async function fetchYouTubeVideos(
  subject: string,
  topic: string,
  maxResults: number = 3
): Promise<YouTubeVideo[]> {
  try {
    // Construire la chaîne de requête
    const searchQuery = topic 
      ? `${subject} ${topic} cours explication` 
      : `${subject} cours`;
      
    console.log(`Recherche vidéo pour: ${searchQuery}`);
    
    // Pour la démonstration, nous utilisons des données simulées avec des IDs fiables
    const demoTitles = [
      `Cours complet sur ${topic || subject}`,
      `${topic || subject}: tout ce que vous devez savoir`,
      `Révision rapide de ${topic || subject} pour vos examens`,
      `Les fondamentaux de ${topic || subject} pour débutants`,
      `Approfondissement en ${topic || subject}`,
      `${topic || subject} - Exemples pratiques et exercices`,
      `Comprendre ${topic || subject} facilement`,
      `Préparation au bac: ${topic || subject}`
    ];
    
    // Simuler un délai de chargement réaliste
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Générer les résultats - limité à maxResults (3 par défaut)
    const results: YouTubeVideo[] = [];
    
    for (let i = 0; i < Math.min(maxResults, reliableVideoIds.length); i++) {
      const videoId = reliableVideoIds[i];
      
      results.push({
        id: `youtube-${videoId}`,
        title: demoTitles[i % demoTitles.length],
        url: `https://www.youtube.com/watch?v=${videoId}`,
        videoId: videoId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        imageUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        content: `Cette vidéo explique en détail les concepts de ${topic || subject} avec des exemples pratiques.`,
        platform: "YouTube",
        duration: "30+",
        difficulty: "intermédiaire",
        type: "vidéo"
      });
    }
    
    console.log(`${results.length} vidéos simulées générées`);
    return results;
  } catch (error) {
    console.error("Erreur lors de la recherche de vidéos YouTube:", error);
    toast.error("Impossible de charger les vidéos YouTube");
    return [];
  }
}
