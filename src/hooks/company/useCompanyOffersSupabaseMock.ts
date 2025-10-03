import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';

// Types pour les offres d'entreprise (temporaires avant migration)
export interface CompanyOffer {
  id: string;
  company_id: string;
  title: string;
  type: 'mission-pratique' | 'stage' | 'formation';
  description?: string;
  requirements?: string[];
  skills_required?: string[];
  status: 'Active' | 'Expired' | 'Draft' | 'Closed';
  deadline?: string;
  location?: string;
  salary_range?: string;
  duration?: string;
  level_required?: string;
  remote_allowed?: boolean;
  created_at: string;
  updated_at: string;
  candidates?: number;
}

// Mock data amélioré pour ressembler aux vraies données Supabase
const generateMockOffers = (): CompanyOffer[] => [
  {
    id: '1',
    company_id: 'company-1',
    title: 'Stage Développement Web Frontend',
    type: 'stage',
    description: 'Stage de 3 mois dans notre équipe de développement pour créer des interfaces utilisateur modernes.',
    requirements: ['Étudiant en informatique', 'Niveau BAC+2 minimum'],
    skills_required: ['React', 'TypeScript', 'CSS', 'Git'],
    status: 'Active',
    deadline: '2025-12-31',
    location: 'Dakar, Sénégal',
    duration: '3 mois',
    level_required: 'BAC+2',
    remote_allowed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    candidates: 5
  },
  {
    id: '2',
    company_id: 'company-1',
    title: 'Mission Pratique - App Mobile',
    type: 'mission-pratique',
    description: 'Projet réel de développement d\'une application mobile pour nos clients.',
    requirements: ['Expérience en développement mobile', 'Capacité à travailler en équipe'],
    skills_required: ['React Native', 'JavaScript', 'API REST', 'UI/UX'],
    status: 'Active',
    deadline: '2025-11-30',
    location: 'Remote possible',
    duration: '2 mois',
    level_required: 'BAC+3',
    remote_allowed: true,
    created_at: new Date(Date.now() - 86400000).toISOString(), // 1 jour avant
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    candidates: 8
  },
  {
    id: '3',
    company_id: 'company-1',
    title: 'Formation Intelligence Artificielle',
    type: 'formation',
    description: 'Formation intensive sur les techniques d\'IA appliquées à l\'éducation.',
    requirements: ['Bases en programmation', 'Mathématiques niveau universitaire'],
    skills_required: ['Python', 'Machine Learning', 'TensorFlow', 'Data Science'],
    status: 'Active',
    deadline: '2025-10-15',
    location: 'Centre de formation JàngLab',
    duration: '6 semaines',
    level_required: 'BAC+4',
    remote_allowed: false,
    created_at: new Date(Date.now() - 172800000).toISOString(), // 2 jours avant
    updated_at: new Date(Date.now() - 172800000).toISOString(),
    candidates: 12
  }
];

// Ajout d'un paramètre companyId pour filtrer dynamiquement les offres
export const useCompanyOffersSupabase = (companyId?: string) => {
  const [offers, setOffers] = useState<CompanyOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  // Simuler le chargement des offres
  const fetchOffers = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simuler une requête réseau
      await new Promise(resolve => setTimeout(resolve, 500));
      
      let mockOffers = generateMockOffers();
      if (companyId) {
        mockOffers = mockOffers.filter(o => o.company_id === companyId);
      }
      setOffers(mockOffers);
      
      // Limiter les logs pour éviter le spam en console
      if (mockOffers.length > 0) {
        console.log('✅ [MOCK] Offres chargées:', mockOffers.length);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des offres';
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
  }, [companyId]); // Suppression de la dépendance toast pour éviter les re-fetches

  // Simuler la création d'une offre
  const addOffer = async (newOffer: Omit<CompanyOffer, 'id' | 'company_id' | 'created_at' | 'updated_at' | 'candidates'>) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const offer: CompanyOffer = {
        ...newOffer,
        id: `offer-${Date.now()}`,
        company_id: 'company-1',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        candidates: 0
      };

      setOffers(prev => [offer, ...prev]);
      
      toast({
        title: "Succès",
        description: "Offre créée avec succès"
      });

      console.log('✅ [MOCK] Offre créée:', offer);
      return offer;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la création de l\'offre';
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
  };

  // Simuler la mise à jour d'une offre
  const updateOffer = async (id: string, updates: Partial<CompanyOffer>) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const updatedOffer = { ...updates, updated_at: new Date().toISOString() };
      
      setOffers(prev => prev.map(offer => 
        offer.id === id ? { ...offer, ...updatedOffer } : offer
      ));

      toast({
        title: "Succès",
        description: "Offre mise à jour avec succès"
      });

      console.log('✅ [MOCK] Offre mise à jour:', id, updates);
      return updatedOffer;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la mise à jour de l\'offre';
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
  };

  // Simuler la suppression d'une offre
  const deleteOffer = async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      setOffers(prev => prev.filter(offer => offer.id !== id));

      toast({
        title: "Succès",
        description: "Offre supprimée avec succès"
      });

      console.log('✅ [MOCK] Offre supprimée:', id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la suppression de l\'offre';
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
  };

  // Obtenir les statistiques des offres
  const getOffersStats = () => {
    const activeOffers = offers.filter(o => o.status === 'Active').length;
    const totalCandidates = offers.reduce((sum, o) => sum + (o.candidates || 0), 0);
    const expiredOffers = offers.filter(o => o.status === 'Expired').length;
    const draftOffers = offers.filter(o => o.status === 'Draft').length;
    
    return {
      total: offers.length,
      active: activeOffers,
      expired: expiredOffers,
      draft: draftOffers,
      totalCandidates
    };
  };

  // Charger les offres au montage
  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  return {
    offers,
    loading,
    error,
    addOffer,
    updateOffer,
    deleteOffer,
    getOffersStats,
    refetch: fetchOffers
  };
};
