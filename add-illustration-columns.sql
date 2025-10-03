-- Code Edge Function à utiliser dans Supabase Dashboard
-- Remplacez le code de votre Edge Function 'generate-illustration' par ceci :

/*
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { prompt, resourceId, subject, level } = await req.json()
    
    const napkinApiKey = Deno.env.get('NAPKIN_API_KEY')
    if (!napkinApiKey) {
      throw new Error('NAPKIN_API_KEY manquante')
    }

    // Créer un prompt éducatif optimisé
    const educationalPrompt = `Diagramme éducatif ${subject} niveau ${level}: ${prompt}. Style: illustration pédagogique claire, couleurs vives, adapté aux étudiants.`

    console.log('Génération avec Napkin.AI:', educationalPrompt)

    // Appeler l'API Napkin.AI
    const napkinResponse = await fetch('https://api.napkin.ai/v1/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${napkinApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: educationalPrompt,
        width: 1024,
        height: 768,
        format: 'png'
      })
    })

    if (!napkinResponse.ok) {
      const errorDetails = await napkinResponse.text()
      console.error('Erreur Napkin.AI:', errorDetails)
      throw new Error(`API Napkin erreur: ${napkinResponse.status}`)
    }

    const result = await napkinResponse.json()
    console.log('Illustration créée:', result)

    // Mettre à jour la ressource avec l'illustration dans file_url
    if (resourceId && result.image_url) {
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!
      const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      const supabase = createClient(supabaseUrl, serviceKey)

      const { error: updateError } = await supabase
        .from('ressources')
        .update({ 
          file_url: result.image_url,
          file_name: `illustration_${resourceId}.png`,
          file_type: 'image/png',
          type: 'illustration'
        })
        .eq('id', resourceId)

      if (updateError) {
        console.error('Erreur mise à jour ressource:', updateError)
      } else {
        console.log('Ressource mise à jour avec illustration')
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Illustration générée et sauvegardée',
        fileUrl: result.image_url,   // Changé de imageUrl vers fileUrl
        imageUrl: result.image_url,  // Gardé pour compatibilité
        prompt: educationalPrompt
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Erreur génération:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      }
    )
  }
})
*/
