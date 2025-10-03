/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-self-assign */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/useAuth';
import { Trophy, Clock, TrendingUp, RotateCcw, Download, Award, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface H5PQuizProps {
  url: string;
  title: string;
  resourceId?: string;
  showStats?: boolean;
}

interface QuizAttempt {
  id: string;
  score: number;
  max_score: number;
  percentage: number;
  time_spent: number;
  completed_at: string;
  answers?: any;
}

const H5PQuiz: React.FC<H5PQuizProps> = ({ 
  url, 
  title, 
  resourceId,
  showStats = true 
}) => {
  const { user } = useAuth();
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [previousAttempts, setPreviousAttempts] = useState<QuizAttempt[]>([]);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [averageScore, setAverageScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isPortrait, setIsPortrait] = useState(window.innerHeight >= window.innerWidth);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const fullscreenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsPortrait(window.innerHeight >= window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (resourceId && user && showStats) {
      loadPreviousAttempts();
    }
    setStartTime(Date.now());

    // Écouter les événements H5P via postMessage
    const handleMessage = async (event: MessageEvent) => {
      // Vérifier la source du message (sécurité)
      if (event.origin !== window.location.origin && !url.includes(event.origin)) {
        return;
      }

      // Gestion des différents types d'événements H5P
      if (event.data.type === 'h5p-quiz-completed' || event.data.context === 'h5p') {
        if (event.data.statement?.result) {
          await saveQuizResult(event.data.statement.result);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [resourceId, user]);

  // Sortie plein écran avec Echap
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        exitFullscreen();
      }
    };
    if (isFullscreen) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Lock background scroll when fullscreen overlay is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = prev || '';
    }
    return () => { document.body.style.overflow = prev || ''; };
  }, [isFullscreen]);

  // Tente la Fullscreen API quand on passe en plein écran
  useEffect(() => {
    if (isFullscreen && fullscreenRef.current) {
      const el = fullscreenRef.current as any;
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (req) {
        try {
          req.call(el);
        } catch (_) {
          // Fallback CSS overlay suffit
        }
      }
    }
  }, [isFullscreen]);

  const loadPreviousAttempts = async () => {
    if (!user || !resourceId) return;

    setLoading(true);
    try {
      // Note: Nécessite la migration SQL 20251002000000_add_h5p_quiz_support.sql
      const { data, error } = await supabase
        .from('quiz_results' as any)
        .select('*')
        .eq('user_id', user.id)
        .eq('resource_id', resourceId)
        .order('completed_at', { ascending: false })
        .limit(10);

      if (error) {
        console.warn('Table quiz_results non trouvée. Exécutez la migration SQL.', error);
        return;
      }

      if (data && data.length > 0) {
        setPreviousAttempts(data as any);
        const best = Math.max(...data.map((d: any) => d.percentage));
        const avg = data.reduce((sum: number, d: any) => sum + d.percentage, 0) / data.length;
        setBestScore(best);
        setAverageScore(avg);
      }
    } catch (error) {
      console.error('Erreur chargement tentatives:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveQuizResult = async (result: any) => {
    if (!user || !resourceId) return;

    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    const score = result.score?.raw || 0;
    const maxScore = result.score?.max || 100;

    try {
      // Note: Nécessite la migration SQL 20251002000000_add_h5p_quiz_support.sql
      const { error } = await supabase
        .from('quiz_results' as any)
        .insert({
          user_id: user.id,
          resource_id: resourceId,
          score: score,
          max_score: maxScore,
          time_spent: timeSpent,
          answers: result
        });

      if (!error) {
        await loadPreviousAttempts();
        console.log('Résultat enregistré avec succès!');
      } else {
        console.warn('Erreur sauvegarde (table quiz_results introuvable?):', error);
      }
    } catch (error) {
      console.error('Erreur sauvegarde résultat:', error);
    }
  };

  const enterFullscreen = () => {
    setStartTime(Date.now());
    setIsFullscreen(true);
  };

  const exitFullscreen = () => {
    setIsFullscreen(false);
    const exit = (document as any).exitFullscreen || (document as any).webkitExitFullscreen || (document as any).msExitFullscreen;
    if (document.fullscreenElement && exit) {
      try { exit.call(document); } catch (_) { /* ignore fullscreen exit errors */ }
    }
  };

  const resetQuiz = useCallback(() => {
    setStartTime(Date.now());
    // Recharger l'iframe
    const iframe = document.querySelector('iframe[title="' + title + '"]') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  }, [title]);

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    if (percentage >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-50 border-green-200';
    if (percentage >= 60) return 'bg-yellow-50 border-yellow-200';
    if (percentage >= 40) return 'bg-orange-50 border-orange-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="w-full h-full space-y-4">
      {/* Statistiques (desktop uniquement pour maximiser l'espace sur mobile) */}
      {!isMobile && showStats && resourceId && previousAttempts.length > 0 && (
        <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-3'} gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100`}>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 rounded-full">
              <Trophy className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium">Meilleur score</p>
              <p className="text-2xl font-bold text-[#20B2AA]">{bestScore?.toFixed(0)}%</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium">Moyenne</p>
              <p className="text-2xl font-bold text-gray-800">{averageScore?.toFixed(0)}%</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-full">
              <Award className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600 font-medium">Tentatives</p>
              <p className="text-2xl font-bold text-gray-800">{previousAttempts.length}</p>
            </div>
          </div>
        </div>
      )}

      {/* Boutons d'action */}
      <div className="flex items-center justify-between gap-2 px-2">
        <h2 className="text-lg font-bold text-[#20B2AA] flex items-center gap-2">
          🎯 {title}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="default"
            size={isMobile ? "sm" : "default"}
            onClick={enterFullscreen}
            className="bg-[#20B2AA] hover:bg-[#1a9087] text-white"
          >
            {isMobile ? 'Commencer' : 'Commencer en plein écran'}
          </Button>
          <Button
            variant="outline"
            size={isMobile ? "sm" : "default"}
            onClick={resetQuiz}
            className="hover:bg-gray-100"
          >
            <RotateCcw className={`${isMobile ? 'h-4 w-4' : 'h-4 w-4 mr-2'}`} />
            {!isMobile && "Recommencer"}
          </Button>
          {!isMobile && (
            <Button
              variant="ghost"
              size="default"
              onClick={() => window.open(url, '_blank')}
              className="hover:bg-gray-100"
            >
              <Download className="h-4 w-4 mr-2" />
              Ouvrir
            </Button>
          )}
        </div>
      </div>

      {/* Quiz iframe */}
      <div className={`${isMobile ? 'rounded-md shadow-sm border border-gray-200' : 'rounded-lg shadow-sm border border-gray-200'} bg-white overflow-hidden`}>
        <iframe
          src={url}
          title={title}
          className="w-full border-0"
          style={{ 
            minHeight: isMobile ? '75vh' : '600px', 
            height: isMobile ? 'calc(100dvh - 120px)' : '80vh' 
          }}
          sandbox="allow-same-origin allow-scripts allow-forms allow-modals allow-popups"
          allowFullScreen
          allow="autoplay; encrypted-media"
        />
      </div>

      {/* Historique des tentatives */}
      {showStats && resourceId && previousAttempts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-[#20B2AA] flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Historique des tentatives
            </h3>
            <span className="text-sm text-gray-500">
              {previousAttempts.length} tentative{previousAttempts.length > 1 ? 's' : ''}
            </span>
          </div>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {previousAttempts.map((attempt, index) => (
              <div 
                key={attempt.id} 
                className={`flex items-center justify-between p-3 rounded-lg border ${getScoreBgColor(attempt.percentage)} transition-all hover:shadow-md`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-white rounded-full border-2 border-gray-300">
                    <span className="text-sm font-bold text-gray-600">
                      {previousAttempts.length - index}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {new Date(attempt.completed_at).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(attempt.completed_at).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {Math.floor(attempt.time_spent / 60)}m {attempt.time_spent % 60}s
                    </p>
                    <p className="text-xs text-gray-600">
                      {attempt.score}/{attempt.max_score} points
                    </p>
                  </div>
                  <div className={`text-2xl font-bold ${getScoreColor(attempt.percentage)}`}>
                    {attempt.percentage.toFixed(0)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message si pas encore de tentatives */}
      {showStats && resourceId && previousAttempts.length === 0 && !loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <Award className="h-12 w-12 text-blue-400 mx-auto mb-3" />
          <p className="text-blue-800 font-semibold">Première tentative ?</p>
          <p className="text-sm text-blue-600 mt-1">
            Vos résultats seront enregistrés automatiquement. Bonne chance ! 🍀
          </p>
        </div>
      )}

      {/* Overlay plein écran */}
      {isFullscreen && (
        <div className="fixed inset-0 z-[9999] bg-black">
          <div ref={fullscreenRef} className="w-full h-full relative" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
            {/* Header d'action */}
            <div className="absolute top-0 left-0 right-0 p-3 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent">
              <span className="text-white font-semibold truncate px-1">{title}</span>
              <Button
                variant="ghost"
                size={isMobile ? 'default' : 'sm'}
                onClick={exitFullscreen}
                className="text-white hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <iframe
              src={url}
              title={title + ' (fullscreen)'}
              className="w-full h-full border-0"
              sandbox="allow-same-origin allow-scripts allow-forms allow-modals allow-popups"
              allowFullScreen
              allow="autoplay; encrypted-media"
            />
            {/* Indice d'orientation sur mobile */}
            {isMobile && isPortrait && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/90 text-xs bg-white/10 backdrop-blur px-3 py-1.5 rounded-full border border-white/20">
                Astuce: pivotez votre appareil pour une meilleure expérience
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default H5PQuiz;
