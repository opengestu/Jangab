/* eslint-disable react-hooks/exhaustive-deps */

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Book, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth/useAuth";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface SubjectProgress {
  name: string;
  progress: number;
  id: string;
}

export function SubjectProgress() {
  const [subjects, setSubjects] = useState<SubjectProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const { user } = useAuth();

  const fetchSubjectProgress = async () => {
    if (!user) return;
    
    setIsLoading(true);
    setError(null);

    try {
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('user_subjects')
        .select('id, name, progress')
        .eq('user_id', user.id)
        .order('progress', { ascending: false });

      if (error) throw error;

      setSubjects(data || []);
      setRetryCount(0); // Reset retry count on success
    } catch (error) {
      console.error('Erreur lors de la récupération des matières:', error);
      setError("Impossible de charger la progression des matières");
      
      // Implement retry with backoff
      if (retryCount < 3) {
        const timeout = Math.pow(2, retryCount) * 1000;
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          fetchSubjectProgress();
        }, timeout);
      } else {
        toast.error("Impossible de charger les matières après plusieurs tentatives");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjectProgress();
    
    // Set up real-time subscription if user exists
    if (user) {
      const channel = supabase
        .channel('subject-progress-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'user_subjects',
            filter: `user_id=eq.${user.id}`
          },
          () => {
            fetchSubjectProgress();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const getProgressBarClass = (index: number) => {
    const colors = [
      'bg-pastel-green/30', 
      'bg-pastel-blue/30', 
      'bg-pastel-purple/30'
    ];
    return colors[index % colors.length];
  };

  const handleRetry = () => {
    setRetryCount(0);
    fetchSubjectProgress();
  };

  return (
    <Card className="rounded-3xl border-0 shadow-sm bg-white overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <Book className="mr-2 h-5 w-5" />
          Progression par matière
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle className="flex items-center">
              <span className="mr-2">⚠️</span>
              Erreur
            </AlertTitle>
            <AlertDescription>
              {error}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRetry} 
                className="mt-2 w-full flex items-center justify-center"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Réessayer
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <div className="animate-spin mr-2 h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
            <span className="text-sm text-muted-foreground">Chargement...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {subjects.map((subject, index) => (
              <div key={subject.id} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{subject.name}</span>
                  <span className="text-muted-foreground">{subject.progress}%</span>
                </div>
                <Progress 
                  value={subject.progress} 
                  className={`h-2.5 rounded-full ${getProgressBarClass(index)}`} 
                />
              </div>
            ))}
            
            {!error && subjects.length === 0 && (
              <div className="text-center text-muted-foreground">
                Aucune matière sélectionnée
              </div>
            )}
            
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full text-primary rounded-full border-primary/50 hover:bg-primary/10 mt-4"
              asChild
            >
              <Link to="/educational-resources">
                Voir toutes les matières
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
