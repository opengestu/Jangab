
import { useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Subject } from "@/types/subject";
import { useAuth } from "@/components/auth/useAuth";
import { toast } from "sonner";
import { validatePriority } from "./useSubjectValidation";

export const useSubjectsFetch = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toastShown, setToastShown] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();
  const fetchInProgress = useRef(false);

  const fetchSubjects = useCallback(async () => {
    // Vérifier si l'utilisateur est connecté
    if (!user) {
      navigate("/login");
      return false;
    }

    // Éviter les appels multiples simultanés avec une référence stable
    if (fetchInProgress.current || isProcessing) {
      console.log("Récupération déjà en cours, requête ignorée");
      return false;
    }

    try {
      fetchInProgress.current = true;
      setLoading(true);
      setError(null);
      setIsProcessing(true);
      
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('user_subjects')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;

      if (!data || data.length === 0) {
        if (!toastShown) {
          toast("Vous n'avez pas encore de matières", {
            description: "Ajoutez-en depuis la page de sélection de matières",
            action: {
              label: "Ajouter",
              onClick: () => navigate("/dashboard")
            }
          });
          setToastShown(true);
        }
        setSubjects([]);
        setRetryCount(0); // Reset retry count on successful fetch
        return true;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const formattedSubjects: Subject[] = data.map((item: any) => ({
        id: item.id,
        name: item.name,
        priority: validatePriority(item.priority),
        progress: item.progress || 0,
        lastStudied: item.last_studied || new Date().toISOString()
      }));

      setSubjects(formattedSubjects);
      setToastShown(false);
      setRetryCount(0); // Reset retry count on successful fetch
      return true;
    } catch (err) {
      console.error("Erreur lors de la récupération des matières:", err);
      setError(err instanceof Error ? err : new Error("Erreur inconnue"));
      
      // Add retry mechanism with exponential backoff
      if (retryCount < 3) {
        const timeout = Math.pow(2, retryCount) * 1000;
        console.log(`Retrying in ${timeout}ms (attempt ${retryCount + 1}/3)`);
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          fetchSubjects();
        }, timeout);
      } else {
        toast.error("Erreur lors de la récupération des matières", {
          description: "Veuillez réessayer plus tard"
        });
      }
      return false;
    } finally {
      setLoading(false);
      setIsProcessing(false);
      fetchInProgress.current = false;
    }
  }, [user, navigate, toastShown, isProcessing, retryCount]);

  const retryFetchSubjects = () => {
    setRetryCount(0);
    return fetchSubjects();
  };

  return {
    subjects,
    loading,
    error,
    isProcessing,
    fetchSubjects,
    retryFetch: retryFetchSubjects
  };
};
