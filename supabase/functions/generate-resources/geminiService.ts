
import { ResourceSuggestion } from './types.ts';
import { fetchYouTubeVideos } from './youtubeService.ts';

export async function generateGeminiResources(
  subject: string,
  topic: string,
  numeduApiKey: string,
  searchQuery?: string
): Promise<ResourceSuggestion[]> {
  console.log("=== 🔧 DÉBUT DE LA GÉNÉRATION DE RESSOURCES GEMINI ===");
  console.log("📝 Paramètres reçus:");
  console.log(`   - Subject: "${subject}"`);
  console.log(`   - Topic: "${topic}"`);
  console.log(`   - SearchQuery: "${searchQuery}"`);

  if (!numeduApiKey) {
    console.error("❌ Clé API numedu manquante");
    throw new Error("Clé API numedu non configurée");
  }

  console.log("✅ Clé API numedu trouvée");
  console.log(`   - Longueur de la clé: ${numeduApiKey.length} caractères`);
  console.log(`   - Début de la clé: ${numeduApiKey.substring(0, 8)}...`);

  try {
    // Construire le prompt pour Gemini
    const queryTerm = topic || searchQuery || subject;
    
    const prompt = `
    Génère une liste de 3 ressources éducatives de haute qualité pour un étudiant qui étudie ${queryTerm} en ${subject}.

    Réponds UNIQUEMENT avec un objet JSON contenant un tableau "resources". Chaque ressource doit avoir:
    - id: identifiant unique (string)
    - title: titre descriptif en français
    - type: "article", "cours", "fiche", "exercice", "quiz" ou "guide"
    - content: description détaillée en français (minimum 100 caractères)
    - url: lien vers une ressource éducative réelle et accessible
    - platform: nom de la plateforme (ex: "Khan Academy", "Académie en ligne", "Lumni")
    - duration: durée estimée en minutes (string, ex: "15", "30")
    - difficulty: "débutant", "intermédiaire" ou "avancé"

    Assure-toi que les URLs pointent vers des ressources réelles et accessibles. Privilégie les ressources françaises ou francophones.

    Format de réponse attendu:
    {
      "resources": [
        {
          "id": "resource-1",
          "title": "Titre de la ressource",
          "type": "article",
          "content": "Description détaillée...",
          "url": "https://...",
          "platform": "Nom de la plateforme",
          "duration": "20",
          "difficulty": "intermédiaire"
        }
      ]
    }
    `;

    console.log("📝 Prompt généré:");
    console.log(`   - Longueur: ${prompt.length} caractères`);
    console.log(`   - Début: ${prompt.substring(0, 120)}...`);

    const requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      }
    };

    console.log("🚀 Envoi de requête à Gemini...");
    console.log(`   - API: https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`);
    console.log(`   - Sujet: ${subject}`);
    console.log(`   - Thème: ${queryTerm}`);

    console.log("📤 Corps de la requête préparé:");
    console.log(`   - Température: ${requestBody.generationConfig.temperature}`);
    console.log(`   - Max tokens: ${requestBody.generationConfig.maxOutputTokens}`);

    const startTime = Date.now();
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${numeduApiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      }
    );

    const endTime = Date.now();
    console.log("📥 Réponse Gemini reçue:");
    console.log(`   - Status: ${response.status} ${response.statusText}`);
    console.log(`   - Temps de réponse: ${endTime - startTime}ms`);
    console.log(`   - Headers: ${JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2)}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Erreur Gemini API:");
      console.error(`   - Status: ${response.status} - ${response.statusText}`);
      console.error(`   - Response body: ${errorText}`);
      console.error(`   - Headers: ${JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2)}`);
      throw new Error(`Gemini API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log("✅ Réponse Gemini parsée avec succès");

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      console.error("❌ Format de réponse Gemini inattendu:", JSON.stringify(data, null, 2));
      throw new Error("Format de réponse Gemini invalide");
    }

    const textContent = data.candidates[0].content.parts[0].text;
    console.log("📝 Contenu textuel extrait:");
    console.log(`   - Longueur: ${textContent.length} caractères`);

    let parsedResponse;
    try {
      // Nettoyer le texte de réponse pour extraire le JSON
      const jsonMatch = textContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error("❌ Aucun JSON trouvé dans la réponse:", textContent);
        throw new Error("Pas de JSON valide trouvé dans la réponse Gemini");
      }
      
      parsedResponse = JSON.parse(jsonMatch[0]);
      console.log("✅ JSON parsé avec succès");
    } catch (parseError) {
      console.error("❌ Erreur lors du parsing JSON:", parseError);
      console.error("   - Contenu reçu:", textContent);
      throw new Error("Impossible de parser la réponse JSON de Gemini");
    }

    const resources = parsedResponse.resources || [];
    console.log(`📊 ${resources.length} ressources Gemini générées`);

    // Ajouter des IDs uniques et valider les ressources
    const validatedResources = resources.map((resource: any, index: number) => ({
      id: resource.id || `gemini-${index}-${Date.now()}`,
      title: resource.title || `Ressource ${index + 1}`,
      type: resource.type || "article",
      content: resource.content || `Contenu éducatif sur ${queryTerm}`,
      url: resource.url || "#",
      platform: resource.platform || "Ressource éducative",
      duration: resource.duration?.toString() || "20",
      difficulty: resource.difficulty || "intermédiaire"
    }));

    console.log("✅ Ressources Gemini validées et formatées");
    return validatedResources;

  } catch (error) {
    console.error("❌ Erreur lors de la génération Gemini:", error);
    throw error;
  }
}
