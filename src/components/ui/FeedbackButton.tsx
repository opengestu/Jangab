import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/useAuth';
import { useLocation } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import { toast } from 'sonner';

export default function FeedbackButton() {
  const { user } = useAuth();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Ne pas afficher le bouton si l'utilisateur n'est pas connecté
  if (!user) {
    return null;
  }

  // Le bouton ne doit s'afficher que sur le dashboard principal
  if (location.pathname !== '/dashboard') {
    return null;
  }

  // Logique simplifiée : vérifier qu'on est bien dans une vue avec des cartes de matières
  // et pas dans une sous-page ou modal
  const hasMainContent = document.querySelector('h3') && 
                         document.querySelector('[class*="grid"]') &&
                         !document.querySelector('[role="dialog"]') &&
                         !document.querySelector('.modal') &&
                         !document.title.toLowerCase().includes('video') &&
                         !document.title.toLowerCase().includes('résolution') &&
                         !window.location.href.includes('#');

  // Ne pas afficher si on n'est pas dans la vue principale
  if (!hasMainContent) {
    return null;
  }

  const submit = async () => {
    if (!text.trim()) return toast.error('Veuillez saisir un message');
    setSubmitting(true);
    try {
      // table 'feedback' may not be present in the generated typed Supabase client;
      // cast to any to perform a dynamic query (keeps runtime behavior while avoiding TS overload errors)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any).from('feedback').insert([{ message: text.trim(), created_at: new Date().toISOString() }]);
      if (error) {
        console.error('Supabase error details:', error);
        throw error;
      }
      toast.success('Merci pour votre avis ! 💙');
      setText('');
      setOpen(false);
    } catch (err) {
      console.error('Feedback submit error', err);
      
      // Provide more specific error messages
      let errorMessage = 'Impossible d\'envoyer votre avis';
      if (err && typeof err === 'object') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const error = err as any;
        if (error.message?.includes('relation "feedback" does not exist')) {
          errorMessage = 'Table feedback non configurée - contactez l\'admin';
        } else if (error.message?.includes('permission denied')) {
          errorMessage = 'Permissions insuffisantes - contactez l\'admin';
        } else if (error.message) {
          errorMessage = `Erreur: ${error.message}`;
        }
      }
      
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={
        isMobile
          ? 'fixed bottom-12 right-4 z-[9999]'
          : 'fixed right-8 bottom-8 z-30'
      }
      style={isMobile ? { pointerEvents: 'auto' } : {}}
    >
      <div>
        {open ? (
          <div className={`${isMobile ? 'w-64' : 'w-72'} bg-white rounded-xl shadow-lg p-4 border mb-4`}>
            <div className="text-sm font-medium mb-3">Donnez votre avis</div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-24 p-3 border rounded-lg text-sm resize-none"
              placeholder="Ce que vous aimez / ce qui manque..."
            />
            <div className="flex justify-end gap-2 mt-3">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Annuler</Button>
              <Button size="sm" onClick={submit} disabled={submitting}>{submitting ? 'Envoi...' : 'Envoyer'}</Button>
            </div>
          </div>
        ) : (
          <Button 
            onClick={() => setOpen(true)} 
            className={`rounded-full shadow-lg hover:shadow-xl transition-all duration-200 ${isMobile ? 'text-xs px-4 py-3' : 'px-6 py-3'}`}
            style={isMobile ? { background: '#19c7c7', color: 'white', fontWeight: 600 } : {}}
          >
            Donnez votre avis
          </Button>
        )}
      </div>
    </div>
  );
}
