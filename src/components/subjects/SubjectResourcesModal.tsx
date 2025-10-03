
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, BookOpen, Video, FileText, Image, Search } from "lucide-react";
import { generateResourceSuggestions } from "@/services/notifications/resourceSuggestions";
import { ResourceCard } from "@/components/ui/resource-card";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";
import { Resource } from "@/types/subject";
import { Input } from "@/components/ui/input";

interface SubjectResourcesModalProps {
  open: boolean;
  onClose: () => void;
  customTopic?: string;
  initialActiveTab?: string;
}

export function SubjectResourcesModal({ open, onClose, customTopic, initialActiveTab = "all" }: SubjectResourcesModalProps) {
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState(customTopic ? "Personnalisé" : "Mathématiques");
  const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
  const [topicInput, setTopicInput] = useState("");
  const isMobile = useIsMobile();
  
  const subjects = ["Mathématiques", "Physique", "Chimie", "Biologie", "Histoire", "Géographie", "Français", "Anglais"];

  // Chargement initial des ressources
  useEffect(() => {
    if (open) {
      if (customTopic) {
        // Si un sujet personnalisé est fourni, l'utiliser directement
        loadCustomResources(customTopic);
      } else {
        // Sinon, charger les ressources pour la matière sélectionnée
        loadResources();
      }
    }
    
    // Initialiser l'onglet actif au chargement
    setActiveTab(initialActiveTab);
  }, [open, selectedSubject, customTopic, initialActiveTab]);

  // Filtre les ressources selon l'onglet actif
  useEffect(() => {
    console.log(`SubjectResourcesModal - Onglet actif: ${activeTab}`);
    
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
      
      console.log(`SubjectResourcesModal - Ressources filtrées (${activeTab}): ${resourcesByType.length}`);
      setFilteredResources(resourcesByType);
    }
  }, [activeTab, resources]);

  // Charge les ressources pour la recherche personnalisée
  const loadCustomResources = async (topic: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Chargement des ressources personnalisées pour: ${topic}`);
      toast.info(`Recherche de ressources pour "${topic}"...`);
      
      // Utiliser la matière sélectionnée au lieu de "général"
      const suggestions = await generateResourceSuggestions(selectedSubject, topic);
      
      if (suggestions && suggestions.length > 0) {
        setResources(suggestions);
        toast.success(`${suggestions.length} ressources trouvées pour "${topic}"`);
      } else {
        setError("Aucune ressource n'a pu être générée. Veuillez réessayer.");
        toast.error(`Aucune ressource trouvée pour "${topic}"`);
        setResources([]);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des ressources:", err);
      setError("Une erreur s'est produite lors du chargement des ressources.");
      toast.error("Erreur lors de la recherche de ressources");
      setResources([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Charge les ressources pour la matière sélectionnée
  const loadResources = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Chargement des ressources pour: ${selectedSubject}`);
      const suggestions = await generateResourceSuggestions(selectedSubject, "général");
      
      if (suggestions && suggestions.length > 0) {
        setResources(suggestions);
        toast.success(`${suggestions.length} ressources chargées`);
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

  const handleSubmitTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (topicInput.trim()) {
      loadCustomResources(topicInput.trim());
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
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[800px] max-h-[85vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {customTopic ? 
              `Ressources pour "${customTopic}"` : 
              "Ressources utiles pour vos matières"}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4">
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Sélectionner une matière:</label>
            <div className="flex flex-wrap gap-2">
              {subjects.map(subject => (
                <Button
                  key={subject}
                  variant={selectedSubject === subject ? "default" : "outline"}
                  size="sm"
                  className="mb-1"
                  onClick={() => setSelectedSubject(subject)}
                >
                  {subject}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Formulaire de recherche de sujet spécifique */}
          <form onSubmit={handleSubmitTopic} className="flex flex-col sm:flex-row gap-2 mb-6">
            <Input
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder={`Entrez un sujet spécifique en ${selectedSubject}`}
              className="flex-1"
            />
            <Button 
              type="submit"
              className="bg-primary hover:bg-primary/90"
            >
              <Search className="mr-2 h-4 w-4" />
              Rechercher
            </Button>
          </form>

          {topicInput && (
            <div className="mb-6">
              <Badge variant="secondary" className="mb-2 py-1.5">
                Recherche personnalisée
              </Badge>
              <p className="text-sm text-muted-foreground">
                Résultats pour : <span className="font-medium text-foreground">{topicInput}</span> en <span className="font-medium text-foreground">{selectedSubject}</span>
              </p>
            </div>
          )}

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
                  onClick={topicInput ? () => loadCustomResources(topicInput) : loadResources}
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
                      onView={(title) => console.log(`Ressource consultée: ${title}`)}
                    />
                  ))
                ) : (
                  <div className={`${isMobile ? '' : 'col-span-2'} text-center py-8`}>
                    <p className="text-muted-foreground">Aucune ressource trouvée pour cette catégorie</p>
                    <Button 
                      variant="outline" 
                      onClick={topicInput ? () => loadCustomResources(topicInput) : loadResources}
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
      </DialogContent>
    </Dialog>
  );
}
