
import React from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Simplified mounting function with improved React initialization
function mountApp() {
  try {
    console.log("Initializing application...");
    
    const rootElement = document.getElementById("root");
    
    if (!rootElement) {
      throw new Error("Container element #root not found");
    }
    
    // Ensure React is properly loaded before creating root and rendering
    if (!React || !ReactDOM) {
      throw new Error("React or ReactDOM is not properly loaded");
    }
    
    // Create root with explicit React import
    const root = ReactDOM.createRoot(rootElement);
    
    // Render app (StrictMode moved to App.tsx)
    root.render(<App />);
    
    console.log("Application mounted successfully");
  } catch (error) {
    console.error("Critical initialization error:", error);
    
    // Fallback rendering directly to body for critical errors
    if (document.body) {
      const errorDiv = document.createElement('div');
      errorDiv.innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-h-100vh; padding: 20px; text-align: center;">
          <h2 style="color: #e53e3e; margin-bottom: 1rem; font-size: 1.5rem;">Erreur critique</h2>
          <p style="margin-bottom: 1rem;">L'application n'a pas pu démarrer correctement.</p>
          <p style="color: #718096; font-size: 0.875rem; margin-bottom: 1rem;">${error?.message || 'Erreur inconnue'}</p>
          <button 
            onclick="window.location.reload()" 
            style="background-color: #3182ce; color: white; border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer; margin-top: 15px;"
          >
            Rafraîchir la page
          </button>
        </div>
      `;
      document.body.innerHTML = '';
      document.body.appendChild(errorDiv);
    }
  }
}

// Initialize the application
mountApp();

// Service Worker (temporairement désactivé pour le debug)
try {
  console.log("Service Worker disabled for debugging");
  /*
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/serviceWorker.js')
        .then((registration) => {
          console.log('Service worker registered: ', registration);
          
          // Vérifier les mises à jour à l'enregistrement
          registration.update().catch(error => {
            console.error('Erreur lors de la vérification des mises à jour:', error);
          });
        })
        .catch((error) => {
          console.error('Service worker registration failed: ', error);
        });
      
      // Écouter les changements de contrôleur (indique que le nouveau SW a pris le contrôle)
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('Nouveau service worker actif');
      });
    });
  }
  */
} catch (error) {
  console.error('Service Worker error:', error);
}
