
import { useState } from "react";
import { BookOpen, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface EmptySubjectsListProps {
  searchTerm?: string;
  statusFilter?: string;
  priorityFilter?: string;
  onRefresh?: () => Promise<void>;
}

export function EmptySubjectsList({ 
  searchTerm = "", 
  statusFilter = "all", 
  priorityFilter = "all",
  onRefresh 
}: EmptySubjectsListProps) {
  const hasFilters = searchTerm || statusFilter !== "all" || priorityFilter !== "all";
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  
  const handleAddSubject = () => {
    if (isNavigating) return;
    
    try {
      setIsNavigating(true);
  // Redirect to dashboard / Apprendre entry since subjects feature removed
  navigate("/dashboard");
    } catch (error) {
      console.error("Erreur lors de la navigation:", error);
    } finally {
      setIsNavigating(false);
    }
  };
  
  const handleRefresh = async () => {
    if (isRefreshing || !onRefresh) return;
    
    try {
      console.log("Tentative d'actualisation des matières");
      setIsRefreshing(true);
      await onRefresh();
    } catch (error) {
      console.error("Erreur lors de l'actualisation:", error);
    } finally {
      setIsRefreshing(false);
    }
  };
  
  return (
    <div className="text-center py-10">
      <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
      <h3 className="mt-4 text-lg font-medium">Aucune matière trouvée</h3>
      <p className="mt-2 mb-4 text-muted-foreground">
        {hasFilters
          ? "Essayez de modifier vos filtres de recherche"
          : "Commencez par ajouter votre première matière"}
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button 
          onClick={handleAddSubject} 
          disabled={isNavigating}
        >
          <Plus className="mr-2 h-4 w-4" />
          {isNavigating ? "Chargement..." : "Ajouter une matière"}
        </Button>
        {onRefresh && (
          <Button 
            variant="outline" 
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? "Actualisation..." : "Actualiser"}
          </Button>
        )}
      </div>
    </div>
  );
}
