
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import { SubjectResourcesModal } from "./SubjectResourcesModal";

interface SubjectsHeaderProps {
  showResourcesButton?: boolean;
}

export function SubjectsHeader({ showResourcesButton = true }: SubjectsHeaderProps) {
  const [isResourcesModalOpen, setIsResourcesModalOpen] = useState(false);

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Mes matières</h1>
      <p className="text-muted-foreground text-sm sm:text-base">Gérez vos matières et suivez votre progression</p>
      
      {showResourcesButton && (
        <div className="mt-4">
          <Button 
            variant="outline" 
            className="w-full sm:w-auto"
            onClick={() => setIsResourcesModalOpen(true)}
          >
            <BookOpen className="mr-2 h-4 w-4" />
            Ressources utiles
          </Button>
        </div>
      )}
      
      {/* Modal des ressources */}
      {isResourcesModalOpen && (
        <SubjectResourcesModal 
          open={isResourcesModalOpen} 
          onClose={() => setIsResourcesModalOpen(false)} 
        />
      )}
    </div>
  );
}
