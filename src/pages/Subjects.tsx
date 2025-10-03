
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CirclePlus, ArrowRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { SubjectChip } from "@/components/subjects/SubjectChip";
import { useAuth } from "@/components/auth/useAuth";
import { SubjectSearchBar } from "@/components/subjects/SubjectSearchBar";
import { BackButton } from "@/components/ui/back-button";

export default function Subjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([
    {
      name: "Mathématiques",
      description: "Explorez les concepts fondamentaux et avancés des mathématiques.",
      resources: 12,
    },
    {
      name: "Physique",
      description: "Découvrez les lois qui régissent l'univers et les phénomènes physiques.",
      resources: 8,
    },
    {
      name: "Chimie",
      description: "Étudiez la composition, la structure, les propriétés et les réactions de la matière.",
      resources: 10,
    },
    {
      name: "Biologie",
      description: "Plongez dans l'étude de la vie et des organismes vivants.",
      resources: 15,
    },
    {
      name: "Informatique",
      description: "Apprenez les principes de l'informatique et du développement logiciel.",
      resources: 7,
    },
  ]);

  const [filteredSubjects, setFilteredSubjects] = useState(subjects);

  // Handle search functionality
  const handleSearch = (query: string) => {
    if (!query) {
      setFilteredSubjects(subjects);
      return;
    }
    
    const filtered = subjects.filter(subject => 
      subject.name.toLowerCase().includes(query.toLowerCase()) ||
      subject.description.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredSubjects(filtered);
  };

  return (
    <div className="container mx-auto py-10">
      <div className="mb-4">
        <BackButton to="/dashboard" className="mb-4" />
      </div>
      
      <SubjectSearchBar onSearch={handleSearch} />

      <div className="mb-6">
        <Card className="bg-white dark:bg-gray-900 rounded-lg shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Vos matières
            </CardTitle>
            <CardDescription>
              Gérez vos matières et suivez vos progrès.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredSubjects.map((subject) => (
                <Link to={`/dashboard`} key={subject.name}>
                  <SubjectChip
                    name={subject.name}
                    description={subject.description}
                    resources={subject.resources}
                  />
                </Link>
              ))}
            </div>
            <Separator className="my-4" />
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/dashboard" className="flex items-center">
                <CirclePlus className="mr-2 h-4 w-4" />
                Ajouter une matière
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <Card className="bg-white dark:bg-gray-900 rounded-lg shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Besoin d'aide ?
            </CardTitle>
            <CardDescription>
              Découvrez des ressources pour approfondir vos connaissances.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Explorez des guides, des tutoriels et des articles pour vous aider
              dans vos études.
            </p>
            <Button asChild variant="secondary" className="w-full justify-start">
              <Link to="/educational-resources" className="flex items-center">
                Explorer les ressources <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
