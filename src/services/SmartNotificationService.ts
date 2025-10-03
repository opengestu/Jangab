
import { supabase } from "@/integrations/supabase/client";
import { getFirebaseMessaging } from "@/integrations/firebase/client";
import { getToken, onMessage, type Messaging } from "firebase/messaging";
import { toast } from "sonner";

export type NotificationPreferences = {
  sessionReminders: boolean;
  goalReminders: boolean;
  progressUpdates: boolean;
  inactivityReminders: boolean;
  resourceSuggestions: boolean;
  wellnessReminders: boolean;
  dailySummary: boolean;
  weeklySummary: boolean;
  socialInteractions: boolean;
  studyChallenges: boolean;
  reminderTiming: string; // '5min' | '10min' | '15min' | '30min'
};

export type NotificationType = {
  id: string;
  title: string;
  body: string;
  icon?: string;
  data?: Record<string, unknown>;
  timestamp: number;
  read: boolean;
  type: 'session' | 'goal' | 'progress' | 'inactivity' | 'resource' | 'wellness' | 'summary' | 'social' | 'challenge';
};

class NotificationServiceClass {
  private messaging: Messaging | null = null;
  private token: string | null = null;
  private notificationsEnabled = false;
  private notificationPreferences: NotificationPreferences | null = null;
  private notifications: NotificationType[] = [];
  private vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

  constructor() {
    this.loadNotificationsFromStorage();
  }

  // Initialiser le service de notification
  async init() {
    try {
      // Vérifier si les notifications sont supportées
      if (!('Notification' in window)) {
        console.log('Ce navigateur ne prend pas en charge les notifications');
        return false;
      }

      // Vérifier si Firebase est disponible
      this.messaging = await getFirebaseMessaging();
      if (!this.messaging) {
        console.log('Firebase Messaging non disponible');
        return false;
      }

      // Demander la permission si nécessaire
      const permission = await this.requestPermission();
      if (permission !== 'granted') {
        console.log('Permission de notification refusée');
        return false;
      }

      // Obtenir le token FCM
      this.token = await this.getFCMToken();
      if (!this.token) {
        console.log('Impossible d\'obtenir le token FCM');
        return false;
      }

      // Enregistrer le token dans Supabase
      await this.saveTokenToSupabase();

      // Configurer l'écouteur de messages
      this.setupMessageListener();

      this.notificationsEnabled = true;
      return true;
    } catch (error) {
      console.error('Erreur lors de l\'initialisation du service de notification:', error);
      return false;
    }
  }

  // Demander la permission pour les notifications
  async requestPermission() {
    if (!('Notification' in window)) return 'denied';
    
    try {
      return await Notification.requestPermission();
    } catch (error) {
      console.error('Erreur lors de la demande de permission de notification:', error);
      return 'denied';
    }
  }

  // Obtenir le token FCM
  async getFCMToken() {
    if (!this.messaging) return null;
    
    try {
      return await getToken(this.messaging, { vapidKey: this.vapidKey });
    } catch (error) {
      console.error('Erreur lors de la récupération du token FCM:', error);
      return null;
    }
  }

  // Sauvegarder le token dans Supabase
  async saveTokenToSupabase() {
    if (!this.token) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      // Utiliser la méthode correcte avec la table spécifiée
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('user_notification_tokens')
        .upsert({
          user_id: user.id,
          token: this.token,
          device: navigator.userAgent,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id, token' });
        
      if (error) {
        console.error('Erreur lors de l\'enregistrement du token:', error);
      }
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement du token:', error);
    }
  }

  // Configurer l'écouteur de messages FCM
  setupMessageListener() {
    if (!this.messaging) return;

    onMessage(this.messaging, (payload) => {
      console.log('Message reçu:', payload);
      
      // Créer une notification locale
      if (payload.notification) {
        const { title, body } = payload.notification;
  // Normalize payload type safely
  const rawType = (payload.data as Record<string, unknown> | undefined)?.["type"] ?? 'session';
  const type = String(rawType) as NotificationType['type'];
        const notificationId = `notification-${Date.now()}`;
        
        // Afficher un toast
        toast(title, {
          description: body,
          duration: 5000,
          action: {
            label: "Voir",
            onClick: () => this.handleNotificationClick(payload.data)
          },
        });
        
        // Sauvegarder la notification
        this.addNotification({
          id: notificationId,
          title,
          body,
          icon: '/lovable-uploads/janglab-logo.png',
          data: payload.data as Record<string, unknown> | undefined,
          timestamp: Date.now(),
          read: false,
          type: type as NotificationType['type']
        });
      }
    });
  }

  // Gérer le clic sur une notification
  handleNotificationClick(data?: Record<string, unknown>) {
    if (!data) return;

    // Use property checks safely
    if ("sessionId" in data && typeof data["sessionId"] === "string") {
      window.location.href = `/session-details/${String(data["sessionId"])}`;
      return;
    }

    if ("subjectId" in data && typeof data["subjectId"] === "string") {
      window.location.href = `/subject-details/${String(data["subjectId"])}`;
      return;
    }

    if ("resourceId" in data && typeof data["resourceId"] === "string") {
      window.location.href = `/educational-resources?resourceId=${String(data["resourceId"])}`;
      return;
    }
  }

  // Marquer une notification comme lue
  markAsRead(notificationId: string) {
    this.notifications = this.notifications.map(notification => 
      notification.id === notificationId ? { ...notification, read: true } : notification
    );
    this.saveNotificationsToStorage();
  }

  // Supprimer une notification
  removeNotification(notificationId: string) {
    this.notifications = this.notifications.filter(notification => notification.id !== notificationId);
    this.saveNotificationsToStorage();
  }

  // Sauvegarder les notifications dans le stockage local
  private saveNotificationsToStorage() {
    localStorage.setItem('kayjang-notifications', JSON.stringify(this.notifications));
  }

  // Charger les notifications depuis le stockage local
  private loadNotificationsFromStorage() {
    const storedNotifications = localStorage.getItem('kayjang-notifications');
    if (storedNotifications) {
      this.notifications = JSON.parse(storedNotifications);
    }
  }

  // Obtenir toutes les notifications
  getAllNotifications() {
    return this.notifications;
  }

  // Obtenir les notifications non lues
  getUnreadNotifications() {
    return this.notifications.filter(notification => !notification.read);
  }

  // Vérifier si les notifications sont activées
  isEnabled() {
    return this.notificationsEnabled;
  }

  // Désactiver les notifications
  disable() {
    this.notificationsEnabled = false;
  }

  // Activer les notifications
  enable() {
    this.notificationsEnabled = true;
    this.init();
  }

  // Mettre à jour les préférences de notification
  async updatePreferences(preferences: NotificationPreferences) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      // Utiliser la méthode correcte avec la table spécifiée
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('user_notification_preferences')
        .upsert({
          user_id: user.id,
          preferences: preferences,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) {
        console.error('Erreur lors de la mise à jour des préférences de notification:', error);
        return false;
      }

      this.notificationPreferences = preferences;
      return true;
    } catch (error) {
      console.error('Erreur lors de la mise à jour des préférences de notification:', error);
      return false;
    }
  }

  // Récupérer les préférences de notification
  async getPreferences(): Promise<NotificationPreferences | null> {
    if (this.notificationPreferences) {
      return this.notificationPreferences;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    try {
      // Utiliser la méthode correcte avec la table spécifiée
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('user_notification_preferences')
        .select('preferences')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this.notificationPreferences = (data as any).preferences as NotificationPreferences;
        return this.notificationPreferences;
      }

      // Préférences par défaut si aucune n'existe
      const defaultPreferences: NotificationPreferences = {
        sessionReminders: true,
        goalReminders: true,
        progressUpdates: true,
        inactivityReminders: true,
        resourceSuggestions: true,
        wellnessReminders: true,
        dailySummary: true,
        weeklySummary: true,
        socialInteractions: true,
        studyChallenges: true,
        reminderTiming: '10min'
      };

      await this.updatePreferences(defaultPreferences);
      return defaultPreferences;
    } catch (error) {
      console.error('Erreur lors de la récupération des préférences de notification:', error);
      return null;
    }
  }

  // Ajouter une notification
  addNotification(notification: NotificationType) {
    this.notifications.unshift(notification);
    // Limiter à 50 notifications maximum
    if (this.notifications.length > 50) {
      this.notifications = this.notifications.slice(0, 50);
    }
    this.saveNotificationsToStorage();
  }

  // Créer une notification locale (sans FCM)
  createLocalNotification(title: string, body: string, type: NotificationType['type'], data?: Record<string, unknown>) {
    const notificationId = `notification-${Date.now()}`;
    
    // Afficher un toast
    toast(title, {
      description: body,
      duration: 5000,
      action: {
        label: "Voir",
        onClick: () => this.handleNotificationClick(data)
      },
    });
    
    // Sauvegarder la notification
    this.addNotification({
      id: notificationId,
      title,
      body,
  icon: '/lovable-uploads/janglab-logo.png',
  data,
      timestamp: Date.now(),
      read: false,
      type
    });
    
    // Utiliser l'API Notification du navigateur si disponible et autorisée
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(title, {
        body,
  icon: '/lovable-uploads/janglab-logo.png',
        tag: notificationId
      });
      
      notification.onclick = () => {
        this.handleNotificationClick(data);
        notification.close();
      };
    }
  }
}

// Singleton instance
export const NotificationService = new NotificationServiceClass();

export const notifications = {
  NotificationService
};
