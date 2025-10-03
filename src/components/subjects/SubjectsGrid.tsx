
import React from "react";
import { SubjectCard } from "@/components/subjects/SubjectCard";
import { EmptySubjectsList } from "@/components/subjects/EmptySubjectsList";
import { Subject } from "@/types/subject";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SubjectsGridProps {
  subjects: Subject[];
  searchTerm: string;
  statusFilter: string;
  priorityFilter: string;
  onUpdate: (updatedSubject: Subject) => void;
  onDelete: (subjectId: string) => void;
  loading: boolean;
  error: Error | null;
  onRefresh?: () => Promise<void>;
}

export function SubjectsGrid({
  subjects,
  searchTerm,
  statusFilter,
  priorityFilter,
  onUpdate,
  onDelete,
  loading,
  error,
  onRefresh
}: SubjectsGridProps) {
  console.log("SubjectsGrid rendering:", { 
    subjects: subjects.length, 
    loading, 
    error: error?.message 
  });
  
  // Filtrer les matières en fonction des critères de recherche
  const filteredSubjects = subjects.filter(subject => {
    return (
      subject.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (priorityFilter === "all" || subject.priority === priorityFilter)
    );
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Chargement des matières...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="h-10 w-10 text-destructive mb-4" />
        <h3 className="text-lg font-medium mb-2">Erreur de chargement</h3>
        <p className="text-muted-foreground mb-4">
          Impossible de charger vos matières. {error.message}
        </p>
        {onRefresh && (
          <Button 
            onClick={() => onRefresh()} 
            variant="outline"
            className="flex items-center"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Réessayer
          </Button>
        )}
      </div>
    );
  }

  if (filteredSubjects.length === 0) {
    return (
      <EmptySubjectsList
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        onRefresh={onRefresh}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {filteredSubjects.map((subject, index) => (
        <SubjectCard 
          key={subject.id} 
          subject={subject} 
          onUpdate={onUpdate}
          onDelete={onDelete}
          index={index}
        />
      ))}
    </div>
  );
}
