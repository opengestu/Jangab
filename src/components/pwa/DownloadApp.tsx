/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
interface DownloadAppProps {
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Interface pour l'événement d'installation
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: Array<string>;
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}
export function DownloadApp({
  showText = true,
  size = 'md',
  className = ''
}: DownloadAppProps) {
  const [installPrompt, setInstallPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [isPWAInstalled, setIsPWAInstalled] = React.useState(false);
  const [canInstall, setCanInstall] = React.useState(false);
  React.useEffect(() => {
    // Vérifier si l'app est déjà installée
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isNavigatorStandalone = (window.navigator as any).standalone === true;
      return isStandalone || isNavigatorStandalone;
    };
    setIsPWAInstalled(checkInstalled());

    // Écouter les changements de mode d'affichage
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      setIsPWAInstalled(e.matches);
    };
    mediaQuery.addEventListener('change', handleDisplayModeChange);

    // Capturer l'événement d'installation
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('Événement beforeinstallprompt capturé dans DownloadApp');
      e.preventDefault();
      const installEvent = e as BeforeInstallPromptEvent;
      setInstallPrompt(installEvent);
      setCanInstall(true);
    };

    // Écouter l'événement d'installation réussie
    const handleAppInstalled = () => {
      console.log('Application installée avec succès');
      setIsPWAInstalled(true);
      setInstallPrompt(null);
      setCanInstall(false);
      toast.success("Application installée avec succès !");
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Vérifier si l'événement global existe déjà
     
    if ((window as any).deferredInstallPrompt) {
      setInstallPrompt((window as any).deferredInstallPrompt);
      setCanInstall(true);
    }

    // Forcer une vérification après un délai
    setTimeout(() => {
      if (!installPrompt && !isPWAInstalled) {
        // Déclencher un événement personnalisé pour vérifier l'installabilité
        window.dispatchEvent(new CustomEvent('check-installability'));
      }
    }, 1000);
    return () => {
      mediaQuery.removeEventListener('change', handleDisplayModeChange);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [installPrompt, isPWAInstalled]);
  const handleInstall = async () => {
    if (!installPrompt) {
      console.log('Aucun prompt d\'installation disponible');
      toast.error("Installation non disponible. Utilisez le menu de votre navigateur pour installer l'application.");
      return;
    }
    try {
      console.log('Déclenchement du prompt d\'installation');
      await installPrompt.prompt();
      const choiceResult = await installPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        console.log('Utilisateur a accepté l\'installation');
        toast.success("Installation en cours...");
        setInstallPrompt(null);
        setCanInstall(false);
      } else {
        console.log('Utilisateur a refusé l\'installation');
      }
    } catch (error) {
      console.error('Erreur lors de l\'installation:', error);
      toast.error("Erreur lors de l'installation. Essayez via le menu de votre navigateur.");
    }
  };

  // Ne pas afficher si l'app est déjà installée
  if (isPWAInstalled) {
    return null;
  }
  let buttonSize = 'px-4 py-2';
  if (size === 'sm') buttonSize = 'px-3 py-1 text-sm';
  if (size === 'lg') buttonSize = 'px-6 py-3 text-lg';
  return;
}