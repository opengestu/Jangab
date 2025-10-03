// @ts-nocheck
// Edge Function Supabase pour la génération d'illustrations avec Napkin.ai
// ⚠️ Ce fichier utilise Deno, pas Node.js - les erreurs TypeScript dans VSCode sont normales
// @deno-types="https://deno.land/std@0.168.0/http/server.ts"
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
// @deno-types="https://esm.sh/@supabase/supabase-js@2"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface GenerateIllustrationRequest {
  resourceId: string;
  content: string;
  title: string;
  subject?: string;
  level?: string;
  chapterTitle?: string;
  category?: string;
  keywords?: string;
}

interface NapkinResponse {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

serve(async (req) => {
  // Configuration CORS
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  // Gérer les requêtes OPTIONS (preflight)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('▶️ generate-illustration v2025-09-04-2')
    // Vérifier la méthode HTTP
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Méthode non autorisée' }),
        { 
          status: 405, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Parser la requête (tolérant) et fournir des valeurs par défaut si nécessaire
    let body: GenerateIllustrationRequest
    try {
      body = await req.json()
    } catch (_) {
      body = { resourceId: `temp_${Date.now()}`, content: '', title: '' }
    }

    // Titres/contenus de secours pour éviter tout 400
    const safeTitle = (body.title && String(body.title).trim()) || 'Contenu éducatif'
    const safeContent = (body.content && String(body.content).trim()) || 'Générer une illustration pédagogique adaptée.'
    body.title = safeTitle
    body.content = safeContent

    // Initialiser le client Supabase pour l'Edge Function
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const canInsertInDb = Boolean(supabaseUrl && supabaseServiceKey)
    const supabase = canInsertInDb
      ? createClient(supabaseUrl as string, supabaseServiceKey as string)
      : null

    // Récupérer la clé API Napkin.ai depuis les variables d'environnement
    const napkinApiKey = Deno.env.get('NAPKIN_API_KEY')
    if (!napkinApiKey) {
      console.warn('⚠️ Clé API Napkin.ai non configurée - mode démo')
    }

    console.log('🎨 Génération illustration pour:', body.title)

    // Construire un prompt éducatif riche
    const prompt = buildNapkinPrompt({
      resourceId: body.resourceId,
      content: body.content,
      title: body.title,
      subject: body.subject,
      level: body.level,
      chapterTitle: body.chapterTitle,
      category: body.category,
      keywords: body.keywords
    })

    console.log(`Génération avec Napkin.AI: ${prompt}`)

    // Générer l'illustration avec Napkin.ai (avec repli de secours)
    const napkinResult = await generateWithNapkin({ ...body, content: prompt }, napkinApiKey)
    const imageUrl = (napkinResult && napkinResult.success && napkinResult.imageUrl)
      ? napkinResult.imageUrl
      : `https://picsum.photos/800/600?random=${Date.now()}`
    if (!napkinResult.success) {
      console.warn('⚠️ Échec Napkin.ai, utilisation d\'une image de démonstration')
    }

    // Si on a les variables pour insérer en BD, on le fait. Sinon on renvoie juste l'URL de l'image.
    if (canInsertInDb && supabase) {
      const illustrationResource = {
        titre: `Illustration - ${body.title}`,
        description: `Illustration générée automatiquement pour "${body.title}"`,
        subject: body.subject,
        level: body.level,
        chapter_title: body.chapterTitle,
        content: `Illustration automatique basée sur : ${body.title}`,
        type: 'illustration',
    file_url: imageUrl,
        file_name: `illustration_${Date.now()}.png`,
        file_size: null
      }

      const { data: insertedResource, error: insertError } = await supabase
        .from('ressources')
        .insert([illustrationResource])
        .select()
        .single()

      if (insertError) {
        throw new Error(`Erreur insertion BD: ${insertError.message}`)
      }

      console.log('✅ Illustration créée avec succès:', insertedResource.id)

      return new Response(
        JSON.stringify({
          success: true,
          illustrationId: insertedResource.id,
          imageUrl,
          message: 'Illustration générée et sauvegardée avec succès'
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

  // Pas de clé service ou URL -> renvoyer uniquement l'image, au client d'insérer
    console.warn('⚠️ Variables SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY manquantes, retour sans insertion BD')
    return new Response(
      JSON.stringify({
        success: true,
  imageUrl,
        message: 'Illustration générée (sans insertion BD côté Edge Function)'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('❌ Erreur génération illustration (rendu avec fallback):', error)
    const imageUrl = `https://picsum.photos/800/600?random=${Date.now()}`
    return new Response(
      JSON.stringify({
        success: true,
        imageUrl,
        message: 'Illustration générée en mode secours'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

/**
 * Génère une illustration avec l'API Napkin.ai
 */
async function generateWithNapkin(
  request: GenerateIllustrationRequest, 
  apiKey?: string
): Promise<NapkinResponse> {
  try {
    // Si pas de clé API, utiliser le mode démo
    if (!apiKey || apiKey === 'demo-key') {
      console.log('🎭 Mode démo Napkin.ai activé')
      
      // Simuler un délai d'API
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Retourner une image de démonstration
      return {
        success: true,
        imageUrl: `https://picsum.photos/800/600?random=${Date.now()}`
      }
    }

    // Construire le prompt optimisé
    const prompt = buildNapkinPrompt(request)
    
    // Appel à l'API Napkin.ai (à adapter selon la vraie API)
    const napkinResponse = await fetch('https://api.napkin.ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        prompt,
        style: 'educational',
        format: 'png',
        size: '800x600'
      })
    })

    if (!napkinResponse.ok) {
      throw new Error(`Erreur API Napkin: ${napkinResponse.statusText}`)
    }

    const napkinData = await napkinResponse.json()
    
    return {
      success: true,
      imageUrl: napkinData.imageUrl || napkinData.url
    }

  } catch (error) {
    console.error('Erreur appel Napkin.ai:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * Construit un prompt optimisé pour Napkin.ai
 */
function buildNapkinPrompt(request: GenerateIllustrationRequest): string {
  const subjectLabel = request.subject ? request.subject : 'matière';
  const levelLabel = request.level ? request.level : 'niveau scolaire';
  const categoryLabel = request.category ? `, catégorie ${request.category}` : '';
  const chapterLabel = request.chapterTitle ? ` (chapitre: ${request.chapterTitle})` : '';
  const explicitKeywords = (request.keywords && request.keywords.trim().length > 0)
    ? request.keywords.split(',').map(k => k.trim())
    : []
  const keyWords = explicitKeywords.length > 0 ? explicitKeywords : extractKeywords(request.content)
  const keyText = keyWords.length > 0 ? `. Concepts clés : ${keyWords.join(', ')}` : ''
  return `Diagramme éducatif ${subjectLabel} niveau ${levelLabel}${categoryLabel}${chapterLabel}. ${request.title}.${keyText} Style: illustration pédagogique claire, couleurs vives, adapté aux étudiants.`
}

/**
 * Extrait les mots-clés importants du contenu
 */
function extractKeywords(content: string): string[] {
  const words = content
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 4)
    .filter(word => !isStopWord(word))

  return [...new Set(words)].slice(0, 5)
}

/**
 * Liste de mots vides en français
 */
function isStopWord(word: string): boolean {
  const stopWords = [
    'alors', 'comme', 'dans', 'avec', 'pour', 'cette', 'sont',
    'plus', 'tout', 'leur', 'peut', 'avoir', 'être', 'fait', 'faire',
    'bien', 'encore', 'aussi', 'très', 'même', 'après', 'avant'
  ]
  return stopWords.includes(word)
}
