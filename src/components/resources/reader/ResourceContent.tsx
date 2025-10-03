
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface ResourceContentProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  resource: any;
  loading: boolean;
  videoError?: boolean;
  resourceContent?: string;
  retryCount?: number;
  isMobile?: boolean;
  onExternalOpen?: () => void;
  onRetryVideo?: () => void;
  onVideoError?: () => void;
}

export function ResourceContent({ 
  resource, 
  loading, 
  videoError,
  resourceContent,
  retryCount,
  isMobile,
  onExternalOpen,
  onRetryVideo,
  onVideoError
}: ResourceContentProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!resource) {
    return <p>Aucune ressource sélectionnée</p>;
  }

  // Normaliser l'URL de la ressource (certaines entrées utilisent `file_url`, d'autres `url`)
  let resolvedUrl: string = (resource.file_url || resource.url || '') as string;
  // Normalize: if missing protocol but looks like an external path, prefix https://
  if (resolvedUrl && !/^https?:\/\//i.test(resolvedUrl)) {
    if (resolvedUrl.includes('.')) resolvedUrl = `https://${resolvedUrl}`;
  }
  const isPdf = resolvedUrl.toLowerCase().endsWith('.pdf');
  const chapterTitle = resource.chapter_title || resource.chapterTitle || '';

  // Si c'est une vidéo YouTube
  if (resource.videoId) {
    return (
      <div className="space-y-4">
        {/* Titre et chapitre */}
        <div>
          <h2 className="text-lg font-semibold">{resource.titre || resource.title}</h2>
          {chapterTitle && <p className="text-sm text-gray-600">Chapitre : {chapterTitle}</p>}
        </div>
        <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-md">
          <iframe
            src={`https://www.youtube.com/embed/${resource.videoId}`}
            className="absolute top-0 left-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onError={onVideoError}
          ></iframe>
        </div>
        {resourceContent ? (
          <Card>
            <CardContent className="pt-4">
              <ReactMarkdown>{resourceContent}</ReactMarkdown>
            </CardContent>
          </Card>
        ) : resource.content ? (
          <Card>
            <CardContent className="pt-4">
              <ReactMarkdown>{resource.content}</ReactMarkdown>
            </CardContent>
          </Card>
        ) : null}
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={onExternalOpen || (() => window.open(`https://www.youtube.com/watch?v=${resource.videoId}`, "_blank"))}
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Voir sur YouTube
          </Button>
          {videoError && onRetryVideo && (
            <Button
              variant="secondary"
              size="sm"
              className="ml-2"
              onClick={onRetryVideo}
            >
              Réessayer le chargement
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Si c'est un document texte ou autre contenu
  return (
    <div className="space-y-4">
      {/* Titre et chapitre */}
      <div>
        <h2 className="text-lg font-semibold">{resource.titre || resource.title}</h2>
        {chapterTitle && <p className="text-sm text-gray-600">Chapitre : {chapterTitle}</p>}
      </div>
      <Card className="prose dark:prose-invert max-w-none">
        <CardContent className="pt-4">
          {resourceContent ? (
            <ReactMarkdown>{resourceContent}</ReactMarkdown>
          ) : resource.content ? (
            <ReactMarkdown>{resource.content}</ReactMarkdown>
          ) : (
            <p>Aucun contenu disponible pour cette ressource.</p>
          )}
        </CardContent>
      </Card>

      {/* Aperçu PDF si c'est un PDF */}
      {resolvedUrl && isPdf && (
        <div className="my-4">
          <iframe
            src={resolvedUrl}
            title="Aperçu PDF"
            width="100%"
            height="500px"
            style={{ border: '1px solid #e5e7eb', borderRadius: '8px' }}
          />
        </div>
      )}

      {/* Bouton d'ouverture externe pour tout type de ressource */}
      {resolvedUrl && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={onExternalOpen || (() => window.open(resolvedUrl, "_blank"))}
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Ouvrir / Télécharger
          </Button>
        </div>
      )}
    </div>
  );
}
