
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BackButton } from "@/components/ui/back-button";
import { useSessionSubjects } from '@/hooks/useSessionSubjects';
import { useNavigate } from "react-router-dom";
import { useSelectedSubjects } from '@/hooks/useSelectedSubjects';
import { useEducationLevel } from '@/hooks/useEducationLevel';

const SimpleSubjects = () => {
  const navigate = useNavigate();
  const { availableSubjects, isLoading, error } = useSessionSubjects();
  const { educationLevel } = useEducationLevel();
  const { 
    selectedSubjects,
    toggleSubject,
    isSelected 
  } = useSelectedSubjects();
  const [searchTerm, setSearchTerm] = useState("");
  
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value.toLowerCase());
  };
  
  const filteredSubjects = availableSubjects.filter(subject => 
    subject.name.toLowerCase().includes(searchTerm)
  );

  const handleNext = () => {
    if (selectedSubjects.length > 0) {
      navigate('/learn');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="mb-4 flex items-center justify-between">
        <BackButton to="/dashboard" />
        <h1 className="text-2xl font-semibold">Choisir une matière</h1>
        <div className="w-24"></div> {/* Pour l'équilibre visuel */}
      </div>
      
      <div className="mb-4">
        <p>Niveau actuel : {educationLevel.displayText}</p>
      </div>
      
      <div className="mb-4">
        <input
          type="text"
          placeholder="Rechercher une matière..."
          className="w-full p-2 border rounded-md"
          onChange={handleSearchChange}
        />
      </div>
      
      {isLoading ? (
        <p>Chargement des matières...</p>
      ) : error ? (
        <p>Erreur: {error.message}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {filteredSubjects.map(subject => (
            <Card 
              key={subject.id} 
              className={`cursor-pointer p-4 ${isSelected(subject.id) ? 'border-primary border-2' : ''}`}
              onClick={() => toggleSubject(subject.id, subject.name)}
            >
              <h2 className="font-medium">{subject.name}</h2>
            </Card>
          ))}
        </div>
      )}
      
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t">
        <Button 
          className="w-full" 
          onClick={handleNext}
          disabled={selectedSubjects.length === 0}
        >
          Continuer avec {selectedSubjects.length} matière{selectedSubjects.length > 1 ? 's' : ''}
        </Button>
      </div>
    </div>
  );
};

export default SimpleSubjects;
