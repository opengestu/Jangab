
import { useState, useEffect } from 'react';
import { NotificationService, NotificationType } from '@/services/SmartNotificationService';

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialiser le service de notification
    const initNotifications = async () => {
      try {
        await NotificationService.init();
        const savedNotifications = NotificationService.getAllNotifications();
        setNotifications(savedNotifications);
      } catch (error) {
        console.error('Erreur lors de l\'initialisation des notifications:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initNotifications();

    // Écouter les changements de notifications
    const checkForUpdates = () => {
      const updatedNotifications = NotificationService.getAllNotifications();
      setNotifications(updatedNotifications);
    };

    // Vérifier les mises à jour toutes les 30 secondes
    const interval = setInterval(checkForUpdates, 30000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const markAsRead = (notificationId: string) => {
    NotificationService.markAsRead(notificationId);
    setNotifications(NotificationService.getAllNotifications());
  };

  const removeNotification = (notificationId: string) => {
    NotificationService.removeNotification(notificationId);
    setNotifications(NotificationService.getAllNotifications());
  };

  const addTestNotification = () => {
    NotificationService.createLocalNotification(
      'Test de notification',
      'Ceci est une notification de test pour vérifier le bon fonctionnement du système.',
      'session',
      { test: true }
    );
    setNotifications(NotificationService.getAllNotifications());
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    removeNotification,
    addTestNotification
  };
}
