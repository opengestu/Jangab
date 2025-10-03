// Service pour l'intégration avec Napkin.ai via Supabase Edge Functions
import { supabase } from '../integrations/supabase/client';

export interface NapkinGenerationRequest {
  resourceId?: string;
  content: string;
  title?: string;
  subject?: string;
  level?: string;
  chapterTitle?: string;
  category?: string;
  keywords?: string;
}

export interface NapkinGenerationResponse {
  success: boolean;
  illustrationId?: string;
  fileUrl?: string;  // Changé de imageUrl vers fileUrl pour cohérence avec la base de données
  message?: string;
  error?: string;
}

class NapkinService {
  /**
   * Génère une illustration via l'Edge Function Supabase
   */
  async generateIllustration(request: NapkinGenerationRequest): Promise<NapkinGenerationResponse> {
    try {
      console.log('🚀 Appel Edge Function pour génération illustration...');

      // Appeler l'Edge Function via Supabase
      const { data, error } = await supabase.functions.invoke('generate-illustration', {
        body: {
          resourceId: request.resourceId || `temp_${Date.now()}`,
          content: request.content,
          title: request.title || 'Contenu éducatif',
          subject: request.subject,
          level: request.level,
          chapterTitle: request.chapterTitle,
          category: request.category,
          keywords: request.keywords
        }
      });

      if (error) {
        console.warn('⚠️ Erreur Edge Function, fallback client vers image de démo:', error);
        return {
          success: true,
          fileUrl: `https://picsum.photos/800/600?random=${Date.now()}`,
          message: 'Fallback client (Edge non-2xx)'
        };
      }

      console.log('✅ Réponse Edge Function:', data);

      return {
        success: data.success,
        illustrationId: data.illustrationId,
        fileUrl: data.fileUrl || data.imageUrl,  // Support des deux noms pour compatibilité
        message: data.message,
        error: data.error
      };

    } catch (error) {
      console.warn('⚠️ Erreur service Napkin, fallback client vers image de démo:', error);
      return {
        success: true,
        fileUrl: `https://picsum.photos/800/600?random=${Date.now()}`,
        message: 'Fallback client (exception)'
      };
    }
  }

  /**
   * Vérifier le statut du service
   */
  async checkStatus(): Promise<boolean> {
    try {
      const { data, error } = await supabase.functions.invoke('generate-illustration', {
        body: { ping: true }
      });
      
      return !error;
    } catch (error) {
      console.warn('Service Napkin non disponible:', error);
      return false;
    }
  }
}

export const napkinService = new NapkinService();
