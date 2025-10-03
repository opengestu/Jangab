
import React, { useState, useEffect, useRef } from "react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ExternalLink, RefreshCw, AlertCircle } from "lucide-react";
import { isValidYoutubeId } from "@/utils/youtube";

interface VideoPlayerProps {
  videoId: string | null;
  title: string;
  url: string;
  imageUrl?: string;
  onError: () => void;
  onRetry: () => void;
  onExternalOpen: () => void;
}

export function VideoPlayer({
  videoId,
  title,
  url,
  imageUrl,
  onError,
  onRetry,
  onExternalOpen
}: VideoPlayerProps) {
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  // Vérifier la validité de l'ID vidéo dès le début
  useEffect(() => {
    if (!isValidYoutubeId(videoId)) {
      console.log("VideoPlayer: ID YouTube invalide détecté:", videoId);
      setLoading(false);
      setHasError(true);
      onError();
      return;
    }
    
    // Réinitialiser l'état à chaque changement de videoId
    setLoading(true);
    setHasError(false);
    
    // Délai court pour éviter les erreurs de chargement trop rapide
    const timer = setTimeout(() => {
      if (!videoId) {
        console.log("VideoPlayer: Pas d'ID vidéo fourni");
        setLoading(false);
        setHasError(true);
        onError();
      }
    }, 300);
    
    return () => clearTimeout(timer);
  }, [videoId, onError]);

  const handleLoadSuccess = () => {
    console.log("Vidéo chargée avec succès:", videoId);
    setLoading(false);
    setHasError(false);
  };

  const handleLoadError = () => {
    console.error("Erreur de chargement vidéo:", videoId);
    setLoading(false);
    setHasError(true);
    onError();
  };

  const handleRetry = () => {
    console.log("Nouvelle tentative de chargement vidéo:", videoId);
    setLoading(true);
    setHasError(false);
    onRetry();
    
    // Force reload de l'iframe pour éviter les problèmes de cache
    if (iframeRef.current) {
      const src = iframeRef.current.src;
      iframeRef.current.src = "";
      setTimeout(() => {
        if (iframeRef.current) iframeRef.current.src = src;
      }, 100);
    }
  };

  // Si on n'a pas d'identifiant vidéo, afficher un message d'erreur
  if (!videoId) {
    return (
      <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
        <div className="flex justify-center mb-3">
          <AlertCircle className="h-12 w-12 text-amber-500" />
        </div>
        <p className="mb-3 text-muted-foreground font-medium">Pas d'identifiant vidéo trouvé</p>
        <Button onClick={onExternalOpen} className="flex items-center gap-2">
          <ExternalLink className="h-4 w-4" />
          Voir sur le site d'origine
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {loading && (
        <div className="relative rounded-lg overflow-hidden">
          <AspectRatio ratio={16 / 9}>
            <Skeleton className="w-full h-full absolute inset-0" />
          </AspectRatio>
        </div>
      )}
      
      {hasError ? (
        <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
          <div className="flex justify-center mb-3">
            <AlertCircle className="h-12 w-12 text-red-500" />
          </div>
          <p className="mb-3 text-muted-foreground font-medium">Vidéo non disponible</p>
          <p className="mb-4 text-sm text-muted-foreground">Cette vidéo n'est pas disponible ou a été supprimée</p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button onClick={handleRetry} variant="outline" className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Réessayer
            </Button>
            <Button onClick={onExternalOpen} className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4" />
              Voir sur YouTube
            </Button>
          </div>
        </div>
      ) : (
        <div className={`rounded-lg overflow-hidden ${loading ? 'hidden' : 'block'} border`}>
          <AspectRatio ratio={16 / 9}>
            <iframe
              ref={iframeRef}
              width="100%"
              height="100%"
              src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`}
              title={title || "Vidéo éducative"}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onLoad={handleLoadSuccess}
              onError={handleLoadError}
              className="absolute inset-0"
            />
          </AspectRatio>
        </div>
      )}
    </div>
  );
}
