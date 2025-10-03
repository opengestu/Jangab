/* eslint-disable react-hooks/exhaustive-deps */

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { RefreshCw, Download } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function UpdateNotifier() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [showUpdateBanner, setShowUpdateBanner] = useState(false);

  useEffect(() => {
    // Vérifier si le navigateur prend en charge les Service Workers
    if ('serviceWorker' in navigator) {
      // Attendre que le service worker soit prêt
      navigator.serviceWorker.ready.then((reg) => {
        console.log('Service Worker prêt à écouter les mises à jour');
        setRegistration(reg);
        
        // Écouter les événements de mise à jour
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            console.log('Nouvelle version du service worker en cours d\'installation');
            newWorker.addEventListener('statechange', () => {
              // Lorsque le nouveau service worker est installé
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('Nouvelle version disponible!');
                // Il y a une nouvelle version disponible
                setUpdateAvailable(true);
                setShowUpdateBanner(true);
                
                // Notifier l'utilisateur avec un toast plus visible
                toast("🎉 Mise à jour disponible!", {
                  description: "Une nouvelle version de Jàng+ est prête. Cliquez pour mettre à jour maintenant.",
                  action: (
                    <Button 
                      size="sm" 
                      onClick={refreshApp}
                      className="bg-[#24d0d9] hover:bg-[#20b8c0] text-white"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Mettre à jour
                    </Button>
                  ),
                  duration: 0, // Ne pas fermer automatiquement
                  className: "border-2 border-[#24d0d9]"
                });
              }
            });
          }
        });
        
        // Vérifier immédiatement si une mise à jour est disponible
        reg.update().catch(err => {
          console.error('Erreur lors de la vérification des mises à jour:', err);
        });
      });
      
      // Configurer une vérification périodique des mises à jour (toutes les 2 minutes pour être plus réactif)
      const updateInterval = setInterval(() => {
        if (registration) {
          console.log('Vérification périodique des mises à jour');
          registration.update().catch(err => {
            console.error('Erreur lors de la vérification des mises à jour:', err);
          });
        }
      }, 2 * 60 * 1000); // Toutes les 2 minutes
      
      // Écouter les messages du service worker
      navigator.serviceWorker.addEventListener('message', (event) => {
        console.log('Message reçu du service worker:', event.data);
        if (event.data && event.data.type === 'UPDATE_AVAILABLE') {
          setUpdateAvailable(true);
          setShowUpdateBanner(true);
          toast("🚀 Nouvelle version détectée!", {
            description: "Jàng+ a été mis à jour avec de nouvelles fonctionnalités. Rechargez pour en profiter!",
            action: (
              <Button 
                size="sm" 
                onClick={refreshApp}
                className="bg-[#24d0d9] hover:bg-[#20b8c0] text-white"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Recharger
              </Button>
            ),
            duration: 0,
            className: "border-2 border-[#24d0d9]"
          });
        }
      });
      
      return () => {
        clearInterval(updateInterval);
      };
    }
  }, [registration]);
  
  // Fonction pour rafraîchir l'application
  const refreshApp = () => {
    setShowUpdateBanner(false);
    
    if (registration && registration.waiting) {
      console.log('Envoi du message SKIP_WAITING au service worker');
      // Envoyer un message au service worker pour qu'il prenne le contrôle immédiatement
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      
      // Configurer un événement pour actualiser la page quand le nouveau SW prend le contrôle
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('Nouveau controller, rafraîchissement de la page');
        window.location.reload();
      });
    } else {
      console.log('Forcer le rafraîchissement car pas de service worker en attente');
      // Forcer le rafraîchissement si on ne peut pas communiquer avec le service worker
      window.location.reload();
    }
  };
  
  // Bannière de mise à jour fixe en haut de l'écran
  return (
    <>
      {showUpdateBanner && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-[#24d0d9] to-[#20b8c0] text-white shadow-lg">
          <Alert className="border-none bg-transparent text-white rounded-none">
            <Download className="h-5 w-5 text-white" />
            <AlertDescription className="text-white">
              <div className="flex items-center justify-between w-full">
                <div className="flex-1">
                  <strong>Nouvelle version disponible!</strong> 
                  <span className="ml-2">JàngLab a été mis à jour avec de nouvelles fonctionnalités.</span>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button 
                    size="sm" 
                    onClick={refreshApp}
                    variant="secondary"
                    className="bg-white text-[#24d0d9] hover:bg-gray-100"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Mettre à jour
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => setShowUpdateBanner(false)}
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                  >
                    Plus tard
                  </Button>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      )}
      
      {/* Bouton flottant pour mettre à jour (en plus de la bannière) */}
      {updateAvailable && !showUpdateBanner && (
        <div className="fixed bottom-24 right-4 z-50">
          <Button 
            onClick={refreshApp}
            size="lg"
            className="rounded-full shadow-lg bg-[#24d0d9] hover:bg-[#20b8c0] p-3 animate-pulse"
          >
            <RefreshCw className="h-6 w-6" />
          </Button>
        </div>
      )}
    </>
  );
}
