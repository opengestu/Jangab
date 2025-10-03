import { useState, useEffect } from 'react';

export interface CompanyDashboardStats {
  activeOffers: number;
  newOffersThisMonth: number;
  totalApplications: number;
  newApplicationsToday: number;
  scheduledInterviews: number;
  interviewsThisWeek: number;
  hiredCandidates: number;
  hiredThisMonth: number;
}

// Initialisation avec des valeurs vides pour afficher uniquement les vraies données
const mockStats: CompanyDashboardStats = {
  activeOffers: 0,
  newOffersThisMonth: 0,
  totalApplications: 0,
  newApplicationsToday: 0,
  scheduledInterviews: 0,
  interviewsThisWeek: 0,
  hiredCandidates: 0,
  hiredThisMonth: 0
};

export const useCompanyDashboard = () => {
  const [stats, setStats] = useState<CompanyDashboardStats>(mockStats);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For now, return mock data
      setStats(mockStats);
    } catch (err) {
      setError('Erreur lors du chargement des statistiques');
      console.error('Error fetching company dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshStats = async () => {
    await fetchStats();
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    loading,
    error,
    refreshStats
  };
};
