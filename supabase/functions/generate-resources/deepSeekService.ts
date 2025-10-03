
// DeepSeek API service pour la génération de ressources éducatives
import { ResourceSuggestion } from './types.ts';

// Clé API DeepSeek (utilise le nom de secret "projang" configuré par l'utilisateur)
const DEEPSEEK_API_KEY = Deno.env.get("projang") || "";

/**
 * Génère des suggestions de ressources éducatives en utilisant l'API DeepSeek
 * 
 * @param subject - La matière principale
 * @param topic - Le sujet spécifique
 * @param searchQuery - Requête de recherche complémentaire
 * @returns Un tableau de suggestions de ressources
 */
export async function generateDeepSeekResources(
  subject: string,
  topic: string,
  searchQuery?: string
): Promise<ResourceSuggestion[]> {
  console.log("=== 🔧 DÉBUT DE LA GÉNÉRATION DE RESSOURCES DEEPSEEK ===");
  console.log("📝 Paramètres reçus:");
  console.log(`   - Subject: "${subject}"`);
  console.log(`   - Topic: "${topic}"`);
  console.log(`   - SearchQuery: "${searchQuery}"`);
  
  // Vérification de la clé API
  if (!DEEPSEEK_API_KEY) {
    console.error("❌ ERREUR CRITIQUE: Clé API DeepSeek non configurée");
    console.error("   Secret 'projang' manquant dans les variables d'environnement");
    console.log("📋 Variables d'environnement disponibles:", Object.keys(Deno.env.toObject()));
    console.log("⚠️ Assurez-vous que le secret 'projang' est configuré dans Supabase");
    return [];
  }
  
  console.log("✅ Clé API DeepSeek trouvée");
  console.log(`   - Longueur de la clé: ${DEEPSEEK_API_KEY.length} caractères`);
  console.log(`   - Début de la clé: ${DEEPSEEK_API_KEY.substring(0, 8)}...`);
  
  try {
    const prompt = buildPrompt(subject, topic, searchQuery);
    console.log("📝 Prompt généré:");
    console.log(`   - Longueur: ${prompt.length} caractères`);
    console.log(`   - Début: ${prompt.substring(0, 200)}...`);
    
    console.log("🚀 Envoi de requête à DeepSeek...");
    console.log(`   - API: https://api.deepseek.com/v1/chat/completions`);
    console.log(`   - Sujet: ${subject}`);
    console.log(`   - Thème: ${topic}`);
    
    const requestBody = {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: 'Tu es un expert en éducation qui génère des recommandations de ressources pédagogiques de haute qualité pour les élèves. Génère uniquement du JSON valide.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2048,
      response_format: { type: "json_object" }
    };
    
    console.log("📤 Corps de la requête préparé:");
    console.log(`   - Modèle: ${requestBody.model}`);
    console.log(`   - Température: ${requestBody.temperature}`);
    console.log(`   - Max tokens: ${requestBody.max_tokens}`);
    console.log(`   - Format de réponse: ${requestBody.response_format.type}`);
    
    const startTime = Date.now();
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });
    const endTime = Date.now();

    console.log("📥 Réponse DeepSeek reçue:");
    console.log(`   - Status: ${response.status} ${response.statusText}`);
    console.log(`   - Temps de réponse: ${endTime - startTime}ms`);
    console.log(`   - Headers: ${JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2)}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Erreur DeepSeek API:`);
      console.error(`   - Status: ${response.status} - ${response.statusText}`);
      console.error(`   - Response body: ${errorText}`);
      console.error(`   - Headers: ${JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2)}`);
      
      // Analyser le type d'erreur
      if (response.status === 401) {
        console.error("🔑 Erreur d'authentification - Vérifiez la clé API");
      } else if (response.status === 429) {
        console.error("⏱️ Limite de taux atteinte - Trop de requêtes");
      } else if (response.status >= 500) {
        console.error("🔧 Erreur serveur DeepSeek");
      }
      
      return [];
    }

    const data = await response.json();
    console.log("✅ Données JSON reçues de DeepSeek:");
    console.log(`   - Structure: ${JSON.stringify(Object.keys(data), null, 2)}`);
    
    if (data.choices && data.choices.length > 0) {
      console.log(`   - Nombre de choix: ${data.choices.length}`);
      console.log(`   - Premier choix: ${JSON.stringify(data.choices[0], null, 2)}`);
    }
    
    if (!data.choices || !data.choices[0]?.message?.content) {
      console.error("❌ Format de réponse DeepSeek invalide:");
      console.error(`   - Data: ${JSON.stringify(data, null, 2)}`);
      console.error("   - Manque: choices[0].message.content");
      return [];
    }

    const content = data.choices[0].message.content;
    console.log("📄 Contenu de la réponse DeepSeek:");
    console.log(`   - Longueur: ${content.length} caractères`);
    console.log(`   - Début: ${content.substring(0, 300)}...`);
    
    // Analyser le contenu JSON
    try {
      const parsedContent = JSON.parse(content);
      console.log("✅ Contenu JSON analysé avec succès:");
      console.log(`   - Structure: ${JSON.stringify(Object.keys(parsedContent), null, 2)}`);
      
      if (Array.isArray(parsedContent.resources)) {
        console.log(`🎯 ${parsedContent.resources.length} ressources trouvées dans la réponse`);
        
        // Transformer et valider le format des ressources
        const transformedResources = parsedContent.resources.map((resource: any, index: number) => {
          console.log(`🔄 Transformation de la ressource ${index + 1}:`);
          console.log(`   - Titre original: "${resource.title}"`);
          console.log(`   - Type original: "${resource.type}"`);
          console.log(`   - URL originale: "${resource.url}"`);
          
          const transformed = {
            id: resource.id || `deepseek-${Date.now()}-${index}`,
            title: resource.title || `Ressource sur ${topic || subject}`,
            type: resource.type || "article",
            url: resource.url || "#",
            videoId: resource.videoId || null,
            embedUrl: resource.embedUrl || null,
            imageUrl: resource.imageUrl || null,
            content: resource.content || `Contenu éducatif sur ${topic || subject}`,
            platform: resource.platform || "DeepSeek Education",
            duration: resource.duration || "10-15",
            difficulty: resource.difficulty || "intermédiaire"
          };
          
          console.log(`   - Ressource transformée: "${transformed.title}" (${transformed.type})`);
          return transformed;
        });
        
        console.log("=== ✅ FIN DE LA GÉNÉRATION DE RESSOURCES DEEPSEEK (SUCCÈS) ===");
        console.log(`🎉 ${transformedResources.length} ressources générées avec succès`);
        
        return transformedResources;
      }
      
      console.error("❌ Format de ressources DeepSeek invalide:");
      console.error(`   - ParsedContent: ${JSON.stringify(parsedContent, null, 2)}`);
      console.error("   - Manque: resources array");
      return [];
      
    } catch (parseError) {
      console.error("❌ Erreur d'analyse JSON DeepSeek:");
      console.error(`   - Erreur: ${parseError.message}`);
      console.error(`   - Stack: ${parseError.stack}`);
      console.error(`   - Contenu qui a causé l'erreur: ${content}`);
      return [];
    }
    
  } catch (error) {
    console.error("❌ Erreur lors de l'appel à DeepSeek:");
    console.error(`   - Message: ${error.message}`);
    console.error(`   - Stack: ${error.stack}`);
    console.error(`   - Type: ${error.constructor.name}`);
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      console.error("🌐 Erreur de réseau - Problème de connectivité");
    }
    
    console.log("=== ❌ FIN DE LA GÉNÉRATION DE RESSOURCES DEEPSEEK (ÉCHEC) ===");
    return [];
  }
}

/**
 * Construit un prompt détaillé pour l'API DeepSeek
 */
function buildPrompt(subject: string, topic: string, searchQuery?: string): string {
  const searchTerm = topic || searchQuery || "les concepts généraux";
  
  return `Génère une liste de 5 ressources éducatives de haute qualité pour un étudiant qui étudie ${searchTerm} en ${subject}.

Réponds UNIQUEMENT avec un objet JSON contenant un tableau nommé "resources" avec des objets ayant la structure suivante:
{
  "resources": [
    {
      "id": "un identifiant unique",
      "title": "titre descriptif et engageant",
      "type": "vidéo, article, cours, illustration, ou schéma",
      "url": "lien vers la ressource",
      "videoId": "identifiant YouTube si c'est une vidéo",
      "embedUrl": "URL d'intégration si disponible",
      "imageUrl": "lien vers une image d'illustration",
      "content": "description détaillée du contenu (100-150 mots)",
      "platform": "plateforme ou source",
      "duration": "durée estimée en minutes",
      "difficulty": "débutant, intermédiaire, ou avancé"
    }
  ]
}

Les ressources doivent:
- Être variées (vidéos, articles, illustrations)
- Être adaptées au niveau scolaire
- Avoir des URLs réelles et fonctionnelles
- Inclure au moins 2 vidéos YouTube avec des videoId valides
- Avoir des descriptions détaillées et informatives

N'inclus PAS de commentaires ou de texte en dehors de l'objet JSON.`;
}
