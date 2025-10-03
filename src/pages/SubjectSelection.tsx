import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { senegalHighSchoolSubjects } from "@/data/defaultSubjects";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { BackButton } from "@/components/ui/back-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSelectedSubjects } from "@/hooks/useSelectedSubjects";
import { useAuth } from "@/components/auth/useAuth";
import { Spinner } from "@/components/ui/spinner";

export default function SubjectSelection() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { selectedSubjects, setSelectedSubjects, isLoading } = useSelectedSubjects();
  const [localSelectedSubjects, setLocalSelectedSubjects] = useState<string[]>([]);

  useEffect(() => {
    if (selectedSubjects) {
      setLocalSelectedSubjects(selectedSubjects);
    }
  }, [selectedSubjects]);

  const handleSubjectToggle = (subjectId: string) => {
    setLocalSelectedSubjects((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Vous devez être connecté pour enregistrer vos matières.");
      return;
    }

    try {
      console.log("Tentative de sauvegarde des matières sélectionnées:", localSelectedSubjects);
      await setSelectedSubjects(localSelectedSubjects);
      toast.success("Matières mises à jour avec succès!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Erreur lors de la mise à jour des matières:", error);
      toast.error("Erreur lors de la mise à jour des matières.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">Sélectionnez vos matières</CardTitle>
          <CardDescription>
            Choisissez les matières que vous souhaitez suivre.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {senegalHighSchoolSubjects.map((subject) => (
              <Button
                key={subject.id}
                variant="outline"
                className={`justify-start rounded-lg ${
                  localSelectedSubjects.includes(subject.id)
                    ? "bg-primary text-primary-foreground hover:bg-primary/80"
                    : "hover:bg-secondary/50"
                }`}
                onClick={() => handleSubjectToggle(subject.id)}
              >
                <div className="flex items-center justify-between w-full">
                  <span>{subject.name}</span>
                  {localSelectedSubjects.includes(subject.id) && (
                    <Check className="w-4 h-4 ml-2" />
                  )}
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
        <div className="flex justify-between p-6">
          <BackButton to="/dashboard" />
          <Button onClick={handleSubmit}>
            Enregistrer
          </Button>
        </div>
      </Card>
    </div>
  );
}

