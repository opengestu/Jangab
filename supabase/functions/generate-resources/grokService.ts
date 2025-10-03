
import { ResourceSuggestion } from './types.ts';

export async function generateGrokResources(
  subject: string,
  topic: string,
  apiKey: string,
  searchQuery?: string
): Promise<ResourceSuggestion[]> {
  try {
    console.log("=== 🤖 DÉBUT DE LA GÉNÉRATION DE RESSOURCES GROK ===");
    console.log(`📝 Paramètres reçus:`);
    console.log(`   - Sujet: "${subject}"`);
    console.log(`   - Thème: "${topic}"`);
    console.log(`   - SearchQuery: "${searchQuery || 'N/A'}"`);

    if (!apiKey) {
      console.error("❌ Clé API Grok manquante");
      throw new Error("Clé API Grok non configurée");
    }

    console.log("✅ Clé API Grok trouvée");
    console.log(`   - Longueur de la clé: ${apiKey.length} caractères`);
    console.log(`   - Début de la clé: ${apiKey.substring(0, 8)}...`);

    // Construire le prompt pour Grok avec inclusion des TP
    const finalTopic = topic || searchQuery || subject;
    const prompt = `
Génère une liste de 8 ressources éducatives de haute qualité pour un étudiant qui étudie "${finalTopic}" en ${subject}.

Les ressources doivent être variées et inclure OBLIGATOIREMENT :
- 2 articles/fiches de révision
- 2 exercices/quiz pratiques  
- 1 cours magistral/guide
- 1 ressource interactive/schéma
- 1 TP (Travaux Pratiques) avec manipulations concrètes
- 1 vidéo éducative

Pour chaque ressource, fournis EXACTEMENT ce format JSON (sans markdown, juste le JSON) :

[
  {
    "id": "unique-id-1",
    "title": "Titre précis de la ressource",
    "description": "Description détaillée en 2-3 phrases",
    "content": "Contenu éducatif détaillé expliquant les concepts clés avec des exemples pratiques",
    "type": "article|exercice|cours|fiche|quiz|schéma|tp|vidéo",
    "url": "https://example.com/resource-url",
    "platform": "Nom de la plateforme",
    "duration": "15",
    "difficulty": "débutant|intermédiaire|avancé",
    "source": "Grok AI"
  }
]

IMPORTANT : Assure-toi d'inclure au moins un TP (Travaux Pratiques) avec des manipulations concrètes.
Concentre-toi sur "${finalTopic}" en ${subject}. Assure-toi que le contenu soit éducatif et adapté au niveau scolaire/universitaire.
`;

    console.log("📝 Prompt généré:");
    console.log(`   - Longueur: ${prompt.length} caractères`);
    console.log(`   - Début: \n    ${prompt.substring(0, 100).replace(/\n/g, '\\n')}...`);

    console.log("🚀 Envoi de requête à Grok...");
    console.log(`   - API: https://api.x.ai/v1/chat/completions`);
    console.log(`   - Modèle: grok-2-1212`);
    console.log(`   - Température: 0.7`);

    const requestBody = {
      messages: [
        {
          role: "system",
          content: "Tu es un expert en éducation qui génère des ressources pédagogiques de haute qualité incluant des TP pratiques. Réponds UNIQUEMENT avec du JSON valide, sans markdown ni formatage supplémentaire."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: "grok-2-1212",
      temperature: 0.7,
      max_tokens: 3000 // Augmenté pour plus de contenu
    };

    console.log("📤 Corps de la requête préparé:");
    console.log(`   - Messages: ${requestBody.messages.length}`);
    console.log(`   - Modèle: ${requestBody.model}`);
    console.log(`   - Max tokens: ${requestBody.max_tokens}`);

    const startTime = Date.now();
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const responseTime = Date.now() - startTime;
    console.log("📥 Réponse Grok reçue:");
    console.log(`   - Status: ${response.status} ${response.statusText}`);
    console.log(`   - Temps de réponse: ${responseTime}ms`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Erreur Grok API:");
      console.error(`   - Status: ${response.status} - ${response.statusText}`);
      console.error(`   - Response body: ${errorText}`);
      console.error(`   - Headers: ${JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2)}`);
      throw new Error(`Grok API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log("✅ Données Grok reçues avec succès");

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error("❌ Structure de réponse Grok invalide:", data);
      throw new Error("Structure de réponse Grok invalide");
    }

    const generatedContent = data.choices[0].message.content.trim();
    console.log("📝 Contenu généré:");
    console.log(`   - Longueur: ${generatedContent.length} caractères`);
    console.log(`   - Début: ${generatedContent.substring(0, 200)}...`);

    // Parser le JSON
    let parsedResources;
    try {
      // Nettoyer le contenu (enlever les éventuels markdown)
      const cleanContent = generatedContent
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();
      
      parsedResources = JSON.parse(cleanContent);
      console.log("✅ JSON parsé avec succès");
    } catch (parseError) {
      console.error("❌ Erreur de parsing JSON:", parseError);
      console.error("❌ Contenu à parser:", generatedContent);
      throw new Error(`Erreur de parsing des ressources Grok: ${parseError.message}`);
    }

    // Valider et transformer les ressources
    if (!Array.isArray(parsedResources)) {
      console.error("❌ Les ressources ne sont pas un tableau:", parsedResources);
      throw new Error("Format de ressources invalide");
    }

    const validResources: ResourceSuggestion[] = parsedResources
      .filter((resource: any) => {
        const isValid = resource && 
          typeof resource.title === 'string' && 
          typeof resource.type === 'string';
        
        if (!isValid) {
          console.warn("⚠️ Ressource invalide filtrée:", resource);
        }
        
        return isValid;
      })
      .map((resource: any, index: number) => ({
        id: resource.id || `grok-${Date.now()}-${index}`,
        title: resource.title || `Ressource ${index + 1}`,
        description: resource.description || `Ressource éducative sur ${finalTopic}`,
        content: resource.content || `Contenu éducatif détaillé sur ${finalTopic} en ${subject}`,
        url: resource.url || "#",
        type: resource.type || "article",
        source: "Grok AI",
        platform: resource.platform || "Grok Education",
        duration: resource.duration || "20",
        difficulty: resource.difficulty || "intermédiaire"
      }));

    console.log(`✅ ${validResources.length} ressources Grok validées`);
    validResources.forEach((resource, index) => {
      console.log(`   📚 Ressource ${index + 1}: "${resource.title}" (${resource.type})`);
    });

    console.log("=== ✅ FIN DE LA GÉNÉRATION DE RESSOURCES GROK ===");
    return validResources;

  } catch (error) {
    console.error("❌ ERREUR CRITIQUE DANS GROK SERVICE:");
    console.error("   Message:", error.message);
    console.error("   Stack:", error.stack);
    throw error;
  }
}
