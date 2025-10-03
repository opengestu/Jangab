
import React from "react";
import ReactMarkdown from "react-markdown";
import { VideoPlayer } from "./VideoPlayer";
import { extractYoutubeVideoId } from "@/utils/youtube";

interface VideoResourceContentProps {
  resource: any;
  videoId: string | null;
  resourceContent: string;
  retryCount: number;
  onVideoError: () => void;
  onRetryVideo: () => void;
  onExternalOpen: () => void;
}

export function VideoResourceContent({
  resource,
  videoId,
  resourceContent,
  retryCount,
  onVideoError,
  onRetryVideo,
  onExternalOpen
}: VideoResourceContentProps) {
  // S'assurer qu'on a bien un videoId valide
  const effectiveVideoId = videoId || 
                          (resource.videoId ? resource.videoId : 
                           resource.embedUrl ? extractYoutubeVideoId(resource.embedUrl) :
                           resource.url ? extractYoutubeVideoId(resource.url) : null);

  return (
    <div className="space-y-4">
      <VideoPlayer
        videoId={effectiveVideoId}
        title={resource.title || ""}
        url={resource.url || ""}
        imageUrl={resource.imageUrl}
        onError={onVideoError}
        onRetry={onRetryVideo}
        onExternalOpen={onExternalOpen}
      />
      <div className="prose dark:prose-invert max-w-none mt-4 text-sm sm:text-base">
        <ReactMarkdown>{resourceContent}</ReactMarkdown>
      </div>
    </div>
  );
}
