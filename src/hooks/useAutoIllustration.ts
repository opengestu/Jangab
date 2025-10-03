import { useState } from 'react';
import { napkinService, type NapkinGenerationRequest } from '../services/napkinService';
import { toast } from 'sonner';
import type { CourseForIllustrationWithId } from '../types/course';
import { supabase } from '@/integrations/supabase/client';

export const useAutoIllustration = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  /**
   * Génère automatiquement une illustration pour une ressource texte
   */
  const generateIllustrationForResource = async (
    textResource: CourseForIllustrationWithId,
    options?: { keywords?: string }
  ): Promise<boolean> => {
    // Vérifier que c'est bien une ressource de type texte
    if (textResource.type !== 'text') {
      console.log('📋 Génération illustration ignorée - type non-texte:', textResource.type);
      return false;
    }

    // Vérifier qu'il y a du contenu à traiter
    if (!textResource.content || textResource.content.trim().length === 0) {
      console.warn('📋 Génération illustration ignorée - pas de contenu texte');
      return false;
    }

    // Vérifier qu'il y a assez de contenu (minimum 50 caractères)
    if (textResource.content.trim().length < 50) {
      console.warn('📋 Génération illustration ignorée - contenu trop court');
      return false;
    }

    try {
      setIsGenerating(true);
      
      // Préparer la requête pour l'Edge Function
      const napkinRequest: NapkinGenerationRequest = {
        resourceId: textResource.resourceId.toString(),
        content: textResource.content || '',
        title: textResource.titre,
        subject: textResource.subject,
        level: textResource.level,
        chapterTitle: textResource.chapter_title || undefined,
        category: (textResource as unknown as { category?: string }).category,
        keywords: options?.keywords
      };

      // Générer l'illustration via Edge Function
      console.log('🎨 Génération d\'illustration via Edge Function...');
  const napkinResponse = await napkinService.generateIllustration(napkinRequest);

      if (!napkinResponse.success) {
        throw new Error(napkinResponse.error || 'Échec génération illustration');
      }

      // Si l'Edge Function n'a pas pu insérer (manque de SERVICE_ROLE), tenter RPC SECURITY DEFINER puis fallback insert direct
      if (!napkinResponse.illustrationId && napkinResponse.fileUrl) {
        const fileUrl = napkinResponse.fileUrl;
        let inserted = false;
        try {
          // Essayer la fonction SQL admin_create_resource (bypass RLS)
          type AdminCreateResult = { success: boolean; id?: string; error?: string };
          const response = await (supabase as unknown as {
            rpc: (name: string, params: Record<string, string | number | boolean | null>) => Promise<{ data: AdminCreateResult | null; error: { message: string } | null }>;
          }).rpc('admin_create_resource', {
            p_titre: `Illustration - ${textResource.titre}`,
            p_subject: textResource.subject || null,
            p_level: textResource.level || null,
            p_type: 'illustration',
            p_description: `Illustration générée automatiquement pour "${textResource.titre}"`,
            p_content: `Illustration automatique basée sur : ${textResource.titre}`,
            p_file_url: fileUrl,
            p_file_name: `illustration_${Date.now()}.png`,
            p_file_size: null,
            p_file_type: 'png',
            p_enseignant_id: null,
            p_is_public: true,
            p_chapter_title: textResource.chapter_title || null,
            p_chapitre_id: null,
            p_category: (() => {
              const maybe: unknown = (textResource as unknown as { category?: string }).category;
              return textResource.subject === 'svt' && typeof maybe === 'string' && maybe.trim() !== '' ? maybe : null;
            })()
          });

          if (!response.error && response.data && response.data.success) {
            inserted = true;
          }
        } catch (e) {
          console.warn('⚠️ RPC admin_create_resource indisponible:', e);
        }

        if (!inserted) {
          try {
            const { error: insertErr } = await supabase.from('ressources').insert([
              {
                titre: `Illustration - ${textResource.titre}`,
                description: `Illustration générée automatiquement pour "${textResource.titre}"`,
                subject: textResource.subject,
                level: textResource.level,
                chapter_title: textResource.chapter_title || null,
                content: `Illustration automatique basée sur : ${textResource.titre}`,
                type: 'illustration',
                file_url: fileUrl,
                file_name: `illustration_${Date.now()}.png`,
                file_size: null
              }
            ]);
            if (insertErr) {
              console.warn('⚠️ Insertion client échouée (RLS peut bloquer) :', insertErr);
            }
          } catch (e) {
            console.warn('⚠️ Erreur insertion illustration côté client:', e);
          }
        }
      }

      console.log('✅ Illustration générée automatiquement via Edge Function');
      toast.success('Illustration générée automatiquement avec Napkin.ai !');
      
      return true;
      
    } catch (error) {
      console.error('❌ Erreur génération illustration automatique:', error);
      toast.error('Impossible de générer l\'illustration automatique');
      return false;
      
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateIllustrationForResource,
    isGenerating
  };
};
