
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";
import { ResourceHeader } from "./reader/ResourceHeader";
import { ResourceContent } from "./reader/ResourceContent";
import Resource from '@/types/resource';

interface ResourceReaderProps {
  open: boolean;
  onClose: () => void;
  resource: Resource | null;
}

export function ResourceReader({ open, onClose, resource }: ResourceReaderProps) {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("preview");
  const [resourceContent, setResourceContent] = useState<string>("");
  const [videoError, setVideoError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (open && resource) {
      setLoading(true);
      setVideoError(false);

      // Simuler le chargement de la ressource
      setTimeout(() => {
        setResourceContent(resource.content || "Aucun contenu disponible pour cette ressource.");
        setLoading(false);
      }, 600);
    }
  }, [open, resource, retryCount]);

  const handleExternalOpen = () => {
    const resolvedUrl = resource?.file_url || resource?.url || '';
    if (resolvedUrl) {
      window.open(resolvedUrl, "_blank");
      toast.success("Ressource ouverte dans un nouvel onglet");
    } else if (resource?.videoId) {
      window.open(`https://www.youtube.com/watch?v=${resource.videoId}`, "_blank");
      toast.success("Vidéo ouverte sur YouTube");
    } else {
      toast.error("Aucune URL disponible pour cette ressource");
    }
  };

  const handleVideoError = () => {
    setVideoError(true);
    // console.error("Erreur de chargement de la vidéo");
  };

  const handleRetryVideo = () => {
    setVideoError(false);
    setRetryCount(prev => prev + 1);
    // console.log("Tentative de rechargement de la vidéo");
  };

  if (!resource) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className={`${isMobile ? 'max-w-[95vw] p-3' : 'sm:max-w-[800px]'} max-h-[85vh] overflow-auto`}>
        <DialogHeader className={isMobile ? "space-y-1" : ""}>
          <ResourceHeader
            title={resource.titre || resource.title || ''}
            type={resource.type}
            difficulty={resource.difficulty}
            duration={resource.duration != null ? String(resource.duration) : undefined}
            platform={resource.platform}
            isMobile={isMobile}
          />
        </DialogHeader>

        <Tabs defaultValue="preview" value={activeTab} onValueChange={setActiveTab} className={isMobile ? "mt-2" : "mt-4"}>
          <TabsList className={`mb-3 ${isMobile ? 'w-full grid grid-cols-2 gap-1' : 'mb-4'}`}>
            <TabsTrigger value="preview" className={isMobile ? "text-xs py-1.5" : ""}>Aperçu</TabsTrigger>
            {(resource?.file_url || resource?.url) && (
              <TabsTrigger 
                value="external" 
                onClick={handleExternalOpen} 
                className={isMobile ? "text-xs py-1.5" : ""}
              >
                Ressource externe
              </TabsTrigger>
            )}
          </TabsList>
          <TabsContent value="preview" className={`${isMobile ? 'min-h-[40vh]' : 'min-h-[50vh]'} p-0.5`}>
            <ResourceContent
              resource={resource}
              loading={loading}
              videoError={videoError}
              resourceContent={resourceContent}
              retryCount={retryCount}
              isMobile={isMobile}
              onExternalOpen={handleExternalOpen}
              onRetryVideo={handleRetryVideo}
              onVideoError={handleVideoError}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
