
import { ResourceSuggestion } from './types.ts';

export async function generateOpenAIResources(
  subject: string, 
  topic: string,
  apiKey: string,
  searchQuery?: string
): Promise<ResourceSuggestion[]> {
  if (!apiKey) {
    console.log("Pas de clé API OpenAI fournie, génération de ressources OpenAI ignorée");
    return [];
  }

  try {
    const query = searchQuery || `${subject} ${topic}`;
    console.log(`Génération de ressources OpenAI pour: ${query}`);
    
    const prompt = `
    Génère 3 suggestions d'articles ou de cours sur le sujet suivant: "${subject} ${topic}".
    Crée du contenu éducatif de haute qualité avec des titres accrocheurs, des descriptions pertinentes.
    
    Format de sortie: JSON array
    [
      {
        "type": "article" ou "cours",
        "title": "titre accrocheur",
        "description": "description détaillée du contenu (entre 2-3 phrases)",
        "difficulty": "débutant" ou "intermédiaire" ou "avancé",
        "platform": "nom d'une plateforme éducative",
        "duration": "estimation en minutes ou heures"
      }
    ]
    
    Génère uniquement le JSON, sans texte supplémentaire.
    `;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "Tu es un expert en éducation qui génère des ressources pédagogiques de haute qualité." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 800
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Erreur OpenAI API (${response.status}): ${errorText}`);
      return [];
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim();
    
    if (!content) {
      console.log("Pas de contenu généré par OpenAI");
      return [];
    }

    // Extraire le JSON du texte de réponse
    let jsonMatch = content.match(/\[\s*\{.*\}\s*\]/s);
    if (!jsonMatch) {
      console.error("Format JSON non trouvé dans la réponse OpenAI");
      return [];
    }
    
    try {
      const resources = JSON.parse(jsonMatch[0]);
      
      // Transformer en ResourceSuggestion
      return resources.map((item: any, index: number) => ({
        id: `openai-${Date.now()}-${index}`,
        title: item.title,
        description: item.description || `Ressource sur ${topic} en ${subject}`,
        type: item.type || "article",
        content: item.description,
        platform: item.platform || "OpenAI Éducation",
        duration: item.duration || "20-30",
        difficulty: item.difficulty || "intermédiaire",
        source: "OpenAI"
      }));
      
    } catch (error) {
      console.error("Erreur lors de la conversion de la réponse OpenAI en JSON:", error);
      return [];
    }

  } catch (error) {
    console.error("Erreur lors de la génération des ressources avec OpenAI:", error);
    return [];
  }
}
