
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NotificationPanel } from './NotificationPanel';
import { useNotifications } from '@/hooks/useNotifications';

interface NotificationButtonProps {
  className?: string;
  disableMobilePortal?: boolean; // Nouvelle prop pour désactiver le portal mobile
}

export function NotificationButton({ className, disableMobilePortal = false }: NotificationButtonProps) {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const isMobile = useIsMobile();
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    removeNotification 
  } = useNotifications();

  const togglePanel = () => {
    setIsPanelOpen(!isPanelOpen);
  };

  return (
    <>
      <div className="relative">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={togglePanel}
          className={`${className ?? ''} bg-white border border-gray-200 shadow-sm`}
          aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} non lues)` : ''}`}
        >
          <Bell className="h-6 w-6 text-gray-800" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0 min-w-0"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Mobile-specific fixed portal button: ensures a visible bell on small viewports */}
      {isMobile && !disableMobilePortal && typeof document !== 'undefined' && createPortal(
        <div className="mobile-notif-portal" data-mobile-notif="true">
          <Button
            variant="ghost"
            size="icon"
            onClick={togglePanel}
            className={`bg-transparent border-0 shadow-none h-10 w-10 p-1`}
            aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} non lues)` : ''}`}
          >
            <Bell className="h-6 w-6 text-gray-800" />
            {unreadCount > 0 && (
              <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0 min-w-0">{unreadCount > 99 ? '99+' : unreadCount}</Badge>
            )}
          </Button>
        </div>,
        document.body
      )}
      
      <NotificationPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        notifications={notifications}
        onMarkAsRead={markAsRead}
        onRemove={removeNotification}
      />
    </>
  );
}
