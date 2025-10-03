import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

// Types pour les candidatures (temporaires avant migration)
export interface CompanyApplication {
  id: string;
  offer_id: string;
  applicant_id: string;
  status: 'pending' | 'reviewing' | 'interview' | 'selected' | 'rejected' | 'withdrawn';
  rating?: number;
  cover_letter?: string;
  cv_url?: string;
  notes?: string;
  interview_date?: string;
  applied_at: string;
  updated_at: string;
  // Données de l'offre et du candidat (via JOIN simulé)
  offer?: {
    title: string;
    type: string;
  };
  applicant?: {
    full_name: string;
    email: string;
    phone_number?: string;
  };
}

// Mock data amélioré pour ressembler aux vraies données Supabase
const generateMockApplications = (): CompanyApplication[] => [
  {
    id: 'app-1',
    offer_id: '1',
    applicant_id: 'user-1',
    status: 'pending',
    rating: 4.2,
    cover_letter: 'Je suis très motivé pour ce stage...',
    applied_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    offer: {
      title: 'Stage Développement Web Frontend',
      type: 'stage'
    },
    applicant: {
      full_name: 'Amadou Diallo',
      email: 'amadou.diallo@email.com',
      phone_number: '+221 77 123 45 67'
    }
  },
  {
    id: 'app-2',
    offer_id: '2',
    applicant_id: 'user-2',
    status: 'reviewing',
    rating: 4.5,
    cover_letter: 'Mon expérience en développement mobile...',
    applied_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    offer: {
      title: 'Mission Pratique - App Mobile',
      type: 'mission-pratique'
    },
    applicant: {
      full_name: 'Fatou Sow',
      email: 'fatou.sow@email.com',
      phone_number: '+221 76 987 65 43'
    }
  },
  {
    id: 'app-3',
    offer_id: '1',
    applicant_id: 'user-3',
    status: 'interview',
    rating: 4.8,
    interview_date: new Date(Date.now() + 172800000).toISOString(), // dans 2 jours
    applied_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date().toISOString(),
    offer: {
      title: 'Stage Développement Web Frontend',
      type: 'stage'
    },
    applicant: {
      full_name: 'Ousmane Ndiaye',
      email: 'ousmane.ndiaye@email.com',
      phone_number: '+221 78 456 78 90'
    }
  },
  {
    id: 'app-4',
    offer_id: '3',
    applicant_id: 'user-4',
    status: 'selected',
    rating: 4.9,
    notes: 'Excellent profil, très bon en mathématiques',
    applied_at: new Date(Date.now() - 259200000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    offer: {
      title: 'Formation Intelligence Artificielle',
      type: 'formation'
    },
    applicant: {
      full_name: 'Aïcha Ba',
      email: 'aicha.ba@email.com',
      phone_number: '+221 77 234 56 78'
    }
  },
  {
    id: 'app-5',
    offer_id: '2',
    applicant_id: 'user-5',
    status: 'rejected',
    rating: 3.2,
    notes: 'Compétences insuffisantes pour le poste',
    applied_at: new Date(Date.now() - 345600000).toISOString(),
    updated_at: new Date(Date.now() - 172800000).toISOString(),
    offer: {
      title: 'Mission Pratique - App Mobile',
      type: 'mission-pratique'
    },
    applicant: {
      full_name: 'Mamadou Sarr',
      email: 'mamadou.sarr@email.com',
      phone_number: '+221 76 345 67 89'
    }
  }
];

export const useCompanyApplicationsSupabase = (companyId?: string) => {
  const [applications, setApplications] = useState<CompanyApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  // Charger les candidatures pour les offres de l'entreprise
  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      let mockApplications = generateMockApplications();
      if (companyId) {
        // On suppose que les offres mock ont un company_id
        const offers = ["1", "2", "3"]; // à remplacer par un vrai mapping si besoin
        mockApplications = mockApplications.filter(app => offers.includes(app.offer_id));
      }
      setApplications(mockApplications);
      if (mockApplications.length > 0) {
        console.log('✅ [MOCK] Candidatures chargées:', mockApplications.length);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des candidatures';
      setError(errorMessage);
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  // Mettre à jour le statut d'une candidature
  const updateApplicationStatus = useCallback(async (id: string, status: CompanyApplication['status']) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      setApplications(prev => prev.map(app => 
        app.id === id ? { 
          ...app, 
          status, 
          updated_at: new Date().toISOString() 
        } : app
      ));

      toast({
        title: "Succès",
        description: `Statut mis à jour: ${status}`
      });

      console.log('✅ [MOCK] Statut mis à jour:', id, status);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la mise à jour du statut';
      setError(errorMessage);
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Noter un candidat
  const rateCandidate = useCallback(async (id: string, rating: number) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      setApplications(prev => prev.map(app => 
        app.id === id ? { 
          ...app, 
          rating, 
          updated_at: new Date().toISOString() 
        } : app
      ));

      toast({
        title: "Succès",
        description: `Note attribuée: ${rating}/5`
      });

      console.log('✅ [MOCK] Candidat noté:', id, rating);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la notation';
      setError(errorMessage);
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Ajouter des notes à une candidature
  const addNotes = useCallback(async (id: string, notes: string) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      setApplications(prev => prev.map(app => 
        app.id === id ? { 
          ...app, 
          notes, 
          updated_at: new Date().toISOString() 
        } : app
      ));

      toast({
        title: "Succès",
        description: "Notes ajoutées avec succès"
      });

      console.log('✅ [MOCK] Notes ajoutées:', id, notes);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de l\'ajout des notes';
      setError(errorMessage);
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Programmer un entretien
  const scheduleInterview = useCallback(async (id: string, interviewDate: string) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      setApplications(prev => prev.map(app => 
        app.id === id ? { 
          ...app, 
          interview_date: interviewDate,
          status: 'interview' as const,
          updated_at: new Date().toISOString() 
        } : app
      ));

      toast({
        title: "Succès",
        description: "Entretien programmé avec succès"
      });

      console.log('✅ [MOCK] Entretien programmé:', id, interviewDate);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la programmation de l\'entretien';
      setError(errorMessage);
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Obtenir les statistiques des candidatures
  const getApplicationsStats = () => {
    const pending = applications.filter(app => app.status === 'pending').length;
    const reviewing = applications.filter(app => app.status === 'reviewing').length;
    const interview = applications.filter(app => app.status === 'interview').length;
    const selected = applications.filter(app => app.status === 'selected').length;
    const rejected = applications.filter(app => app.status === 'rejected').length;
    
    const avgRating = applications.length > 0 
      ? applications.reduce((sum, app) => sum + (app.rating || 0), 0) / applications.length 
      : 0;
    
    return {
      total: applications.length,
      pending,
      reviewing,
      interview,
      selected,
      rejected,
      averageRating: Math.round(avgRating * 10) / 10
    };
  };

  // Charger les candidatures au montage
  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return {
    applications,
    loading,
    error,
    updateApplicationStatus,
    rateCandidate,
    addNotes,
    scheduleInterview,
    getApplicationsStats,
    refetch: fetchApplications
  };
};
