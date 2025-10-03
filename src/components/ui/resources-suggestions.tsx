import React, { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, BookOpen, Video, FileText, Image } from "lucide-react";
import { generateResourceSuggestions } from "@/services/notifications/resourceSuggestions";
import { ResourceCard } from "@/components/ui/resource-card";
import { toast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { Resource } from "@/types/subject";

interface ResourcesSuggestionsProps {
  subject?: string;
  topic?: string;
  subjectOverride?: string;
  topicOverride?: string;
  onClose?: () => void;
  onResourceSelect?: (resource: any) => void;
  initialActiveTab?: string;
}

export function ResourcesSuggestions({ 
  subject, 
  topic, 
  subjectOverride, 
  topicOverride, 
  onClose, 
  onResourceSelect, 
  initialActiveTab = "all" 
}: ResourcesSuggestionsProps) {
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
  const isMobile = useIsMobile();
  
  const finalSubject = subjectOverride || subject || "Général";
  const finalTopic = topicOverride || topic || "général";

  // Chargement initial des ressources
  useEffect(() => {
    loadResources();
  }, [finalSubject, finalTopic]);

  // Filtre les ressources selon l'onglet actif
  useEffect(() => {
    if (activeTab === "all") {
      setFilteredResources(resources);
    } else {
      const resourcesByType = resources.filter(resource => {
        const resourceType = resource.type?.toLowerCase() || "";
        if (activeTab === "videos") {
          return resourceType.includes("vidéo") || resourceType.includes("video") || !!resource.videoId;
        } else if (activeTab === "articles") {
          return resourceType.includes("article");
        } else if (activeTab === "illustrations") {
          return resourceType.includes("illustration") || resourceType.includes("image") || resourceType.includes("schéma");
        }
        return false;
      });
      setFilteredResources(resourcesByType);
    }
  }, [activeTab, resources]);

  const loadResources = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Chargement des ressources pour: ${finalSubject} - ${finalTopic}`);
      const suggestions = await generateResourceSuggestions(finalSubject, finalTopic);
      
      if (suggestions && suggestions.length > 0) {
        setResources(suggestions);
        toast.success(`${suggestions.length} ressources trouvées`);
      } else {
        setError("Aucune ressource n'a pu être générée. Veuillez réessayer.");
        setResources([]);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des ressources:", err);
      setError("Une erreur s'est produite lors du chargement des ressources.");
      setResources([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Compter les ressources par type
  const videosCount = resources.filter(r => {
    const type = (r.type || "").toLowerCase();
    return type.includes("vidéo") || type.includes("video") || !!r.videoId;
  }).length;

  const articlesCount = resources.filter(r => {
    const type = (r.type || "").toLowerCase();
    return type.includes("article");
  }).length;

  const illustrationsCount = resources.filter(r => {
    const type = (r.type || "").toLowerCase();
    return type.includes("illustration") || type.includes("image") || type.includes("schéma");
  }).length;

  const getResourceIcon = (type: string) => {
    const typeLower = type.toLowerCase();
    if (typeLower.includes("vidéo") || typeLower.includes("video")) {
      return <Video className="h-4 w-4 text-blue-500" />;
    } else if (typeLower.includes("article")) {
      return <FileText className="h-4 w-4 text-green-500" />;
    } else if (typeLower.includes("illustration") || typeLower.includes("image") || typeLower.includes("schéma")) {
      return <Image className="h-4 w-4 text-amber-500" />;
    }
    return <BookOpen className="h-4 w-4 text-gray-500" />;
  };

  return (
    <div className="w-full">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className={`mb-6 ${isMobile ? 'grid grid-cols-2 gap-1' : 'grid grid-cols-4 gap-2'}`}>
          <TabsTrigger value="all">
            Toutes ({resources.length})
          </TabsTrigger>
          <TabsTrigger value="videos">
            Vidéos ({videosCount})
          </TabsTrigger>
          <TabsTrigger 
            value="articles"
            className={isMobile ? "col-span-1" : ""}
          >
            Articles ({articlesCount})
          </TabsTrigger>
          <TabsTrigger 
            value="illustrations"
            className={isMobile ? "col-span-1" : ""}
          >
            Illustrations ({illustrationsCount})
          </TabsTrigger>
        </TabsList>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Chargement des ressources...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-destructive mb-4">{error}</p>
            <Button 
              variant="outline" 
              onClick={loadResources}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Réessayer
            </Button>
          </div>
        ) : (
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'md:grid-cols-2'} gap-4`}>
            {filteredResources.length > 0 ? (
              filteredResources.map((resource, index) => (
                <ResourceCard
                  key={resource.id || index}
                  title={resource.title}
                  type={resource.type}
                  url={resource.url}
                  content={resource.content}
                  platform={resource.platform}
                  duration={resource.duration}
                  difficulty={resource.difficulty}
                  icon={getResourceIcon(resource.type)}
                  onView={(title) => {
                    console.log(`Ressource consultée: ${title}`);
                    if (onResourceSelect) {
                      onResourceSelect(resource);
                    }
                  }}
                />
              ))
            ) : (
              <div className={`${isMobile ? '' : 'col-span-2'} text-center py-8`}>
                <p className="text-muted-foreground">Aucune ressource trouvée pour cette catégorie</p>
                <Button 
                  variant="outline" 
                  onClick={loadResources}
                  className="mt-4"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Réessayer
                </Button>
              </div>
            )}
          </div>
        )}
      </Tabs>
    </div>
  );
}