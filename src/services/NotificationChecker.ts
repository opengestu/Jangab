
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { NotificationService } from './SmartNotificationService';

export function useNotificationChecker() {
  useEffect(() => {
    // Vérifier les notifications planifiées
    const checkScheduledNotifications = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Récupérer les notifications planifiées qui n'ont pas encore été délivrées et qui sont dues
        const { data, error } = await supabase
          .from('scheduled_notifications')
          .select('*')
          .eq('user_id', user.id)
          .eq('delivered', false)
          .lt('scheduled_for', new Date().toISOString());

        if (error) {
          throw error;
        }

        // Traiter chaque notification due
        if (data && data.length > 0) {
          for (const notification of data) {
            // Convertir data en Record<string, any> explicitement
            const notificationData = notification.data as Record<string, any> || {};
            
            // Envoyer la notification locale
            NotificationService.createLocalNotification(
              notification.title,
              notification.body,
              notification.type as any,
              notificationData
            );

            // Marquer la notification comme délivrée
            await supabase
              .from('scheduled_notifications')
              .update({ 
                delivered: true,
                delivered_at: new Date().toISOString()
              })
              .eq('id', notification.id);
          }
        }
      } catch (error) {
        console.error('Erreur lors de la vérification des notifications planifiées:', error);
      }
    };

    // Vérifier immédiatement au chargement
    checkScheduledNotifications();

    // Puis vérifier toutes les minutes
    const interval = setInterval(checkScheduledNotifications, 60000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return null;
}
