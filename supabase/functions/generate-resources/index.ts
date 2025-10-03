// @ts-nocheck

// @deno-types="https://deno.land/std@0.168.0/http/server.ts"
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { generateGrokResources } from "./grokService.ts";
import { corsHeaders } from "./cors.ts";
import { ResourceSuggestion } from "./types.ts";

// Fixed educational videos with reliable IDs
const getFixedEducationalVideos = (subject: string, topic: string, maxResults: number = 3): ResourceSuggestion[] => {
  const subjectLower = subject.toLowerCase();
  const topicLower = (topic || '').toLowerCase();
  
  // Educational video database organized by subject
  const videosBySubject: { [key: string]: Array<{id: string, title: string, description: string}> } = {
    'mathématiques': [
      {
        id: 'kUBIJdGsD1A',
        title: `Mathématiques : ${topic || 'Concepts fondamentaux'}`,
        description: `Cours détaillé de mathématiques avec exercices pratiques`
      },
      {
        id: '9TcU5jNbGLI',
        title: `${topic || 'Algèbre'} - Méthodes de résolution`,
        description: `Techniques et méthodes pour maîtriser les concepts`
      },
      {
        id: 'f8jrJX-xlgc',
        title: `Révision ${topic || 'mathématiques'}`,
        description: `Points essentiels à retenir pour réussir`
      }
    ],
    'physique': [
      {
        id: 'jbIh9b1WPgU',
        title: `Physique : ${topic || 'Lois fondamentales'}`,
        description: `Cours de physique avec expériences et démonstrations`
      },
      {
        id: 'eXb5eNWWiN0',
        title: `${topic || 'Mécanique'} - Cours complet`,
        description: `Explication des phénomènes avec exemples concrets`
      },
      {
        id: 'NXMGMhbf8Ss',
        title: `Exercices : ${topic || 'Applications pratiques'}`,
        description: `Résolution d'exercices types avec méthodes`
      }
    ],
    'histoire': [
      {
        id: 'wDnbKiqCCAc',
        title: `Histoire : ${topic || 'Événements majeurs'}`,
        description: `Cours d'histoire avec documents et analyses`
      },
      {
        id: 'J22ty5MzXGs',
        title: `${topic || 'Histoire contemporaine'} - Analyse`,
        description: `Étude approfondie avec sources historiques`
      },
      {
        id: 'YfmIDeri0Zs',
        title: `Synthèse : ${topic || 'Points clés'}`,
        description: `Résumé des événements et de leur impact`
      }
    ],
    'biologie': [
      {
        id: '6bjfA0pFjfE',
        title: `Biologie : ${topic || 'Processus biologiques'}`,
        description: `Cours avec schémas et animations explicatives`
      },
      {
        id: 'JM9Tg-soLUM',
        title: `${topic || 'Sciences de la vie'} - Étude détaillée`,
        description: `Explication des mécanismes biologiques`
      },
      {
        id: 'kUBIJdGsD1A',
        title: `Révision : ${topic || 'Concepts essentiels'}`,
        description: `Points importants à retenir`
      }
    ]
  };
  
  // Select appropriate videos based on subject
  let selectedVideos: Array<{id: string, title: string, description: string}> = [];
  
  for (const [subjectKey, videos] of Object.entries(videosBySubject)) {
    if (subjectLower.includes(subjectKey) || subjectKey.includes(subjectLower)) {
      selectedVideos = videos;
      break;
    }
  }
  
  // Default educational videos if no specific subject match
  if (selectedVideos.length === 0) {
    selectedVideos = [
      {
        id: 'b8wUzDrj-nM',
        title: `Formation : ${topic || subject}`,
        description: `Cours éducatif complet sur ${topic || subject}`
      },
      {
        id: 'n-xd3sGkhFc',
        title: `${topic || subject} - Techniques pratiques`,
        description: `Méthodes d'apprentissage efficaces`
      },
      {
        id: 'dGiQaRgWS40',
        title: `Maîtrise de ${topic || subject}`,
        description: `Guide complet pour comprendre les concepts`
      }
    ];
  }
  
  // Generate video resources
  const results: ResourceSuggestion[] = [];
  
  for (let i = 0; i < Math.min(maxResults, selectedVideos.length); i++) {
    const video = selectedVideos[i];
    
    results.push({
      id: `fixed-video-${video.id}`,
      title: video.title,
      description: video.description,
      content: `Cette vidéo éducative présente les concepts clés de ${topic || subject} avec des explications claires et des exemples pratiques pour faciliter votre apprentissage.`,
      url: `https://www.youtube.com/watch?v=${video.id}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}?rel=0&modestbranding=1`,
      imageUrl: `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`,
      type: 'vidéo',
      source: 'Éducation Fixe',
      platform: "Éducation TV",
      videoId: video.id,
      duration: "25-45",
      difficulty: "intermédiaire"
    });
  }
  
  return results;
};

serve(async (req) => {
  console.log("=== 🚀 DÉBUT DE LA FONCTION GENERATE-RESOURCES ===");
  console.log("📝 Méthode:", req.method);
  console.log("🔗 URL:", req.url);
  console.log("📅 Timestamp:", new Date().toISOString());
  
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    console.log("✅ Requête OPTIONS reçue, retour des headers CORS");
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Parse request body
    console.log("📦 Lecture du corps de la requête...");
    const requestData = await req.json();
    console.log("📋 Données de requête reçues:", JSON.stringify(requestData, null, 2));
    
    const { 
      subject = "général",
      topic = "",
      searchQuery = "",
      responseType = "général",
      maxResults = 10 
    } = requestData;

    console.log(`🎯 Paramètres extraits:`);
    console.log(`   - Subject: ${subject}`);
    console.log(`   - Topic: ${topic}`);
    console.log(`   - SearchQuery: ${searchQuery}`);
    console.log(`   - ResponseType: ${responseType}`);
    console.log(`   - MaxResults: ${maxResults}`);

    // Get API key
    const grokApiKey = Deno.env.get("GROK_API_KEY") || "";
    
    console.log("🔑 Vérification de la clé API:");
    console.log(`   - Clé Grok: ${grokApiKey ? '✅ Présente' : '❌ Manquante'}`);

    if (!grokApiKey) {
      console.error("❌ ERREUR: Clé API Grok manquante");
      throw new Error("Clé API Grok non configurée");
    }

    let allResources: ResourceSuggestion[] = [];
    
    // Generate resources with Grok API
    try {
      console.log("🤖 Génération de ressources avec Grok...");
      
      const grokResources = await generateGrokResources(subject, topic || searchQuery, grokApiKey, searchQuery);
      allResources.push(...grokResources);
      console.log(`📊 ${grokResources.length} ressources reçues de Grok`);
      
    } catch (error) {
      console.error("❌ Erreur lors de la génération avec Grok:");
      console.error("   Message:", error.message);
      throw error;
    }

    // Add fixed educational videos (no API dependency)
    try {
      console.log("📺 Ajout de vidéos éducatives fixes...");
      
      const queryTerm = topic || searchQuery || subject;
      const fixedVideos = getFixedEducationalVideos(
        subject, 
        queryTerm,
        Math.min(3, maxResults) // Maximum 3 videos
      );
      
      allResources.push(...fixedVideos);
      
      console.log(`📺 ${fixedVideos.length} vidéos fixes ajoutées`);
      
    } catch (error) {
      console.error("❌ Erreur lors de l'ajout des vidéos fixes:");
      console.error("   Message:", error.message);
      // Continue without videos
    }

    // Shuffle and limit results
    const shuffledResources = allResources.sort(() => Math.random() - 0.5);
    const finalResources = shuffledResources.slice(0, maxResults);

    console.log(`📊 Résumé final:`);
    console.log(`   - Total ressources générées: ${allResources.length}`);
    console.log(`   - Ressources finales (après limite): ${finalResources.length}`);
    
    // Log final resources details
    finalResources.forEach((resource, index) => {
      console.log(`   📚 Ressource ${index + 1}: "${resource.title}" (${resource.type})`);
    });

    const responseData = {
      resources: finalResources,
      source: "Grok + Vidéos Fixes",
      query: {
        subject,
        topic: topic || searchQuery,
        type: responseType
      },
      timestamp: new Date().toISOString(),
      total: finalResources.length,
      breakdown: {
        grok: allResources.filter(r => r.source === "Grok AI").length,
        videos: allResources.filter(r => !!r.videoId).length
      }
    };

    console.log("✅ Réponse préparée avec succès:");
    console.log(`   - Nombre total de ressources: ${finalResources.length}`);
    console.log(`   - Ressources Grok: ${responseData.breakdown.grok}`);
    console.log(`   - Vidéos fixes: ${responseData.breakdown.videos}`);
    console.log(`   - Source: ${responseData.source}`);
    console.log(`   - Timestamp: ${responseData.timestamp}`);

    // Return the resources
    return new Response(
      JSON.stringify(responseData),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("❌ ERREUR CRITIQUE DANS GENERATE-RESOURCES:");
    console.error("   Message:", error.message);
    console.error("   Stack:", error.stack);
    console.error("   Timestamp:", new Date().toISOString());
    
    const errorResponse = {
      error: error.message,
      resources: [],
      timestamp: new Date().toISOString(),
      details: "Vérifiez les logs pour plus d'informations",
      debug: {
        message: error.message,
        stack: error.stack
      }
    };
    
    return new Response(
      JSON.stringify(errorResponse),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
