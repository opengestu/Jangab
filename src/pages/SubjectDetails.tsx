import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { BackButton } from "@/components/ui/back-button";
import { useAuth } from "@/components/auth/useAuth";
import { supabase } from "@/integrations/supabase/client";

export default function SubjectDetails() {
  const [subject, setSubject] = useState<{ id: string; name: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { subjectId } = useParams<{ subjectId: string }>();
  const { user } = useAuth();

  useEffect(() => {
    const fetchSubjectDetails = async () => {
      if (!user || !subjectId) return;

      setIsLoading(true);
      setError(null);

      try {
        // Utilisation temporaire de 'any' pour contourner les types obsolètes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any)
          .from('user_subjects')
          .select('id, name')
          .eq('id', subjectId)
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error("Error fetching subject details:", error);
          setError("Impossible de charger les détails de la matière");
          return;
        }

        if (data) {
          setSubject({ id: data.id, name: data.name });
        } else {
          setError("Matière non trouvée");
        }
      } catch (error) {
        console.error("Error fetching subject details:", error);
        setError("Impossible de charger les détails de la matière");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubjectDetails();
  }, [subjectId, user]);

  if (isLoading) {
    return <div>Chargement des détails de la matière...</div>;
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <Card>
          <CardHeader>
            <CardTitle>Erreur</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <BackButton to="/dashboard" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!subject) {
    return <div>Matière non trouvée.</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>{subject.name}</CardTitle>
          <CardDescription>Détails de la matière</CardDescription>
        </CardHeader>
        <CardContent>
          <p>ID: {subject.id}</p>
          <BackButton to="/dashboard" />
        </CardContent>
      </Card>
    </div>
  );
}

