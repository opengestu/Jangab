
// Incrémentation de la version du cache pour forcer la mise à jour
const CACHE_NAME = "kayjang-cache-v1.0.8";
const urlsToCache = [
  "/",
  "/index.html",
  "/manifest.json",
  "/lovable-uploads/janglab-logo.png",
  "/session-end.mp3",
  "/dashboard"
];

// Installation du service worker avec gestion d'erreurs améliorée
self.addEventListener("install", (event) => {
  console.log('Service Worker: Installation en cours - Version 1.0.8');
  
  // Force l'activation immédiate sans attendre la fermeture des pages
  self.skipWaiting();
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Cache ouvert');
        return cache.addAll(urlsToCache).catch(error => {
          console.error('Erreur lors du cache des ressources:', error);
          // On continue même si certaines ressources ne peuvent pas être mises en cache
          return Promise.resolve();
        });
      })
      .catch(error => {
        console.error('Erreur critique lors de la mise en cache:', error);
        return Promise.resolve(); // Ne pas bloquer l'installation
      })
  );
});

// Liste élargie des domaines à ne pas mettre en cache car ils sont problématiques avec les CORS
const noCacheDomains = [
  'youtube.com',
  'youtu.be',
  'www.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'googleapis.com',
  'google.com',
  'vimeo.com',
  'player.vimeo.com',
  'dailymotion.com',
  'api.openai.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

// Vérifie si une URL appartient à un domaine de la liste noCacheDomains
const isNoCacheDomain = (url) => {
  try {
    const urlObj = new URL(url);
    return noCacheDomains.some(domain => urlObj.hostname.includes(domain));
  } catch (e) {
    return false;
  }
};

// Stratégie de cache améliorée avec fiabilité accrue
self.addEventListener("fetch", (event) => {
  // Ne pas intercepter les requêtes vers des domaines problématiques ou non-GET
  if (isNoCacheDomain(event.request.url) || event.request.method !== 'GET') {
    return;
  }

  // Optimisation spécifique pour les ressources d'application
  const isHTMLRequest = event.request.mode === 'navigate';
  const isAppShellRequest = event.request.url.match(/\.(js|css|png|jpg|jpeg|gif|svg|woff2?)$/i);
  
  if (isHTMLRequest || isAppShellRequest) {
    // Stratégie cache-first pour les ressources statiques de l'application
    event.respondWith(
      caches.match(event.request)
        .then((cachedResponse) => {
          // Si trouvé en cache, retourner immédiatement
          if (cachedResponse) {
            // Vérifier en arrière-plan pour une version plus récente
            fetch(event.request)
              .then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                  caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, networkResponse.clone());
                  });
                }
              })
              .catch(() => {/* Ignorer les erreurs de mise à jour silencieuse */});
            
            return cachedResponse;
          }
          
          // Sinon, aller chercher sur le réseau
          return fetch(event.request)
            .then((networkResponse) => {
              if (!networkResponse || networkResponse.status !== 200) {
                return networkResponse;
              }
              
              // Mettre en cache la réponse
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, responseToCache);
              });
              
              return networkResponse;
            })
            .catch(() => {
              // Si hors ligne et pas en cache, servir l'index.html pour les requêtes de navigation
              if (isHTMLRequest) {
                return caches.match('/index.html');
              }
              return new Response('Contenu non disponible hors ligne', {
                status: 503,
                headers: {'Content-Type': 'text/plain'}
              });
            });
        })
    );
  } else {
    // Stratégie network-first pour les autres requêtes
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          // Mettre en cache la nouvelle réponse si elle est valide
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Si le réseau échoue, essayer le cache
          return caches.match(event.request).then((cachedResponse) => {
            return cachedResponse || new Response('Contenu non disponible hors ligne', {
              status: 503,
              headers: {'Content-Type': 'text/plain'}
            });
          });
        })
    );
  }
});

// Nettoyage des anciens caches lors de l'activation avec notification immédiate des clients
self.addEventListener("activate", (event) => {
  console.log('Service Worker: Activation en cours - Version 1.0.8');
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheWhitelist.indexOf(cacheName) === -1) {
              console.log('Suppression de l\'ancien cache:', cacheName);
              return caches.delete(cacheName)
                .catch(err => {
                  console.error('Erreur lors de la suppression du cache:', cacheName, err);
                  return Promise.resolve();
                });
            }
            return Promise.resolve();
          })
        );
      })
      .catch(error => {
        console.error('Erreur lors du nettoyage des caches:', error);
        return Promise.resolve();
      })
      .then(() => {
        console.log('Service Worker: Maintenant actif - Version 1.0.8');
        // Notifier IMMÉDIATEMENT tous les clients qu'une mise à jour est disponible
        self.clients.matchAll().then(clients => {
          console.log('Notification envoyée à', clients.length, 'clients');
          clients.forEach(client => {
            client.postMessage({ 
              type: 'UPDATE_AVAILABLE', 
              text: 'Une nouvelle version de Jàng+ est disponible!',
              version: '1.0.8'
            });
          });
        });
      })
  );
  
  // Prendre le contrôle immédiatement de toutes les pages
  return self.clients.claim();
});

// Vérification plus fréquente des mises à jour du service worker (toutes les 2 minutes)
setInterval(() => {
  self.registration.update().then(() => {
    console.log('Service Worker: vérification des mises à jour effectuée');
  }).catch(error => {
    console.error('Erreur lors de la vérification des mises à jour:', error);
  });
}, 2 * 60 * 1000); // Vérifier toutes les 2 minutes

// Gestion des messages pour la mise à jour
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    console.log('Service Worker: Message SKIP_WAITING reçu');
    self.skipWaiting().then(() => {
      console.log('Service Worker: Skip waiting appliqué');
    });
  }
});

// Gestion des erreurs globales
self.addEventListener('error', (event) => {
  console.error('Service worker error:', event.message);
});

// Gestion des promesses rejetées non gérées
self.addEventListener('unhandledrejection', (event) => {
  console.error('Service worker unhandled promise rejection:', event.reason);
});

// Synchronisation en arrière-plan pour les opérations qui ont échoué en mode hors ligne
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-sessions') {
    event.waitUntil(syncSessionsData());
  }
});

// Fonction pour synchroniser les données de session
async function syncSessionsData() {
  try {
    // Logique pour synchroniser les données stockées localement
    console.log('Synchronisation des données en arrière-plan');
  } catch (error) {
    console.error('Erreur lors de la synchronisation:', error);
  }
}

// Gestion des notifications push
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    
    const options = {
      body: data.body || 'Nouvelle notification',
  icon: '/lovable-uploads/janglab-logo.png',
  badge: '/lovable-uploads/janglab-logo.png',
      vibrate: [100, 50, 100],
      data: {
        url: data.url || '/'
      }
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title || 'KayJang', options)
    );
  }
});

// Gestion du clic sur les notifications
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.notification.data && event.notification.data.url) {
    event.waitUntil(
      clients.matchAll({type: 'window'}).then((clientList) => {
        for (const client of clientList) {
          if (client.url === event.notification.data.url && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(event.notification.data.url);
        }
      })
    );
  }
});
