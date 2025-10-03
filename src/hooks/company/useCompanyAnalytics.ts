import { useState, useEffect } from 'react';

export interface CompanyAnalytics {
  totalOffers: number;
  activeOffers: number;
  totalCandidates: number;
  selectedCandidates: number;
  averageApplicationsPerOffer: number;
  successRate: number; // Pourcentage de candidats sélectionnés
  monthlyData: {
    month: string;
    offers: number;
    candidates: number;
    selections: number;
  }[];
  topSkills: {
    skill: string;
    count: number;
  }[];
  candidatesByLocation: {
    location: string;
    count: number;
  }[];
}

const mockAnalytics: CompanyAnalytics = {
  totalOffers: 0,
  activeOffers: 0,
  totalCandidates: 0,
  selectedCandidates: 0,
  averageApplicationsPerOffer: 0,
  successRate: 0,
  monthlyData: [],
  topSkills: [],
  candidatesByLocation: []
};

export const useCompanyAnalytics = () => {
  const [analytics, setAnalytics] = useState<CompanyAnalytics>(mockAnalytics);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Récupérer les analytics
  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Simuler un appel API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // En production, on ferait un vrai appel API ici
      setAnalytics(mockAnalytics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des analytics');
    } finally {
      setLoading(false);
    }
  };

  // Actualiser les analytics
  const refreshAnalytics = async () => {
    await fetchAnalytics();
  };

  // Obtenir les métriques clés
  const getKeyMetrics = () => {
    return {
      totalOffers: analytics.totalOffers,
      activeOffers: analytics.activeOffers,
      totalCandidates: analytics.totalCandidates,
      selectedCandidates: analytics.selectedCandidates,
      successRate: analytics.successRate,
      averageApplicationsPerOffer: analytics.averageApplicationsPerOffer
    };
  };

  // Obtenir les données pour les graphiques
  const getChartData = () => {
    return {
      monthlyData: analytics.monthlyData,
      topSkills: analytics.topSkills,
      candidatesByLocation: analytics.candidatesByLocation
    };
  };

  // Charger les données au montage du composant
  useEffect(() => {
    fetchAnalytics();
  }, []);

  return {
    analytics,
    loading,
    error,
    fetchAnalytics,
    refreshAnalytics,
    getKeyMetrics,
    getChartData
  };
};
