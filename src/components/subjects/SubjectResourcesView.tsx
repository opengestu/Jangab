import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ExternalLink, Clock, Award, BadgeInfo, Video, FileText } from "lucide-react";
import { useAuth } from "@/components/auth/useAuth";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { useResources } from "@/hooks/useResources";
import { useIsMobile } from "@/hooks/use-mobile";
import { ResourceContent } from "@/components/resources/reader/ResourceContent";

interface SubjectResourcesViewProps {
  topic: string;
}

export function SubjectResourcesView({ topic }: SubjectResourcesViewProps) {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { resources, isLoading, error, handleRetry, loadResources, logResourceView } = useResources();
  const [selectedResource, setSelectedResource] = React.useState<any | null>(null);

  useEffect(() => {
    if (topic) {
      // La fonction loadResources ne prend plus d'arguments
      loadResources();
    }
  }, [topic, loadResources]);

  // Séparer les vidéos des autres ressources
  const videoResources = resources.filter(r => 
    r.type?.toLowerCase().includes("vid") || r.videoId
  );
  
  const articleResources = resources.filter(r => 
    r.type?.toLowerCase().includes("article") || r.type?.toLowerCase().includes("fiche")
  );
  
  const courseResources = resources.filter(r => 
    r.type?.toLowerCase().includes("cours")
  );
  
  const exerciseResources = resources.filter(r => 
    r.type?.toLowerCase().includes("exercice")
  );

  const handleResourceClick = (resource: any) => {
    if (resource.id) {
      logResourceView();
    }
    setSelectedResource(resource);
  };

  const getDifficultyColor = (difficulty: string = ""): string => {
    const level = difficulty?.toLowerCase() || "";
    if (level.includes("avancé")) {
      return "text-red-500";
    } else if (level.includes("intermédiaire")) {
      return "text-amber-500";
    }
    return "text-green-500";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        <p className="ml-3 text-muted-foreground">Chargement des ressources...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500 mb-4">{error}</p>
        <Button variant="outline" onClick={() => handleRetry()}>
          Réessayer
        </Button>
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground mb-4">Aucune ressource trouvée pour "{topic}"</p>
        <p className="text-sm text-muted-foreground mb-4">
          Essayez avec un autre terme de recherche ou consultez nos suggestions.
        </p>
        <Button variant="outline" onClick={() => handleRetry()}>
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Message informatif */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            La fonctionnalité de ressources éducatives n'est temporairement pas disponible.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
