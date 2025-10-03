
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Search, BookOpen, GraduationCap } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { toast } from "sonner";

interface Subject {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface ResourceGenerationFlowProps {
  onResourcesGenerated: (subject: string, topic: string) => void;
}

const subjects: Subject[] = [
  { id: "mathématiques", name: "Mathématiques", description: "Algèbre, géométrie, calcul, statistiques", icon: "📐" },
  { id: "physique", name: "Physique", description: "Mécanique, électromagnétisme, thermodynamique", icon: "⚛️" },
  { id: "chimie", name: "Chimie", description: "Chimie organique, inorganique, physique", icon: "🧪" },
  { id: "biologie", name: "Biologie", description: "Biologie cellulaire, moléculaire, écologie", icon: "🧬" },
  { id: "histoire", name: "Histoire", description: "Histoire ancienne, médiévale, moderne", icon: "📚" },
  { id: "géographie", name: "Géographie", description: "Géographie physique, humaine, économique", icon: "🌍" },
  { id: "français", name: "Français", description: "Grammaire, littérature, expression", icon: "📝" },
  { id: "anglais", name: "Anglais", description: "Grammaire, vocabulaire, compréhension", icon: "🇬🇧" },
  { id: "philosophie", name: "Philosophie", description: "Métaphysique, éthique, logique", icon: "🤔" },
  { id: "économie", name: "Économie", description: "Microéconomie, macroéconomie, finance", icon: "💰" }
];

export function ResourceGenerationFlow({ onResourcesGenerated }: ResourceGenerationFlowProps) {
  const [currentStep, setCurrentStep] = useState<'subject' | 'topic'>('subject');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const isMobile = useIsMobile();

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
    setCurrentStep('topic');
  };

  const handleBackToSubjects = () => {
    setCurrentStep('subject');
    setSelectedSubject(null);
    setTopic("");
    setDescription("");
  };

  const handleSearch = () => {
    if (!selectedSubject || !topic.trim()) {
      toast.error("Veuillez sélectionner une matière et saisir un sujet");
      return;
    }

    console.log("🔍 Génération de ressources pour:", selectedSubject.name, "-", topic);
    onResourcesGenerated(selectedSubject.id, topic);
  };

  if (currentStep === 'subject') {
    return (
      <Card>
        <CardHeader className={isMobile ? "p-3" : ""}>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-blue-600" />
            <CardTitle className={isMobile ? "text-base" : ""}>
              Choisissez une matière
            </CardTitle>
          </div>
          <CardDescription className={isMobile ? "text-xs" : ""}>
            Sélectionnez la matière pour laquelle vous souhaitez trouver des ressources
          </CardDescription>
        </CardHeader>
        <CardContent className={isMobile ? "p-3 pt-0" : ""}>
          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3'}`}>
            {subjects.map((subject) => (
              <Card 
                key={subject.id}
                className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105 border-2 hover:border-blue-200"
                onClick={() => handleSubjectSelect(subject)}
              >
                <CardContent className={`${isMobile ? 'p-3' : 'p-4'} text-center`}>
                  <div className="text-2xl mb-2">{subject.icon}</div>
                  <h3 className={`font-medium mb-1 ${isMobile ? 'text-sm' : ''}`}>
                    {subject.name}
                  </h3>
                  <p className={`text-muted-foreground ${isMobile ? 'text-xs' : 'text-sm'} line-clamp-2`}>
                    {subject.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className={isMobile ? "p-3" : ""}>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToSubjects}
            className="p-1"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{selectedSubject?.icon}</span>
            <div>
              <CardTitle className={isMobile ? "text-base" : ""}>
                {selectedSubject?.name}
              </CardTitle>
              <CardDescription className={isMobile ? "text-xs" : ""}>
                Que souhaitez-vous apprendre ?
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className={isMobile ? "p-3 pt-0" : ""}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="topic" className="text-sm font-medium">
              Sujet ou chapitre *
            </Label>
            <Input
              id="topic"
              placeholder="Ex: Équations du second degré, Révolution française, etc."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="description" className="text-sm font-medium">
              Description (optionnel)
            </Label>
            <Textarea
              id="description"
              placeholder="Décrivez plus précisément ce que vous voulez apprendre..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1"
              rows={3}
            />
          </div>

          <Button 
            onClick={handleSearch}
            className="w-full"
            disabled={!topic.trim()}
          >
            <Search className="mr-2 h-4 w-4" />
            Rechercher des ressources
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
