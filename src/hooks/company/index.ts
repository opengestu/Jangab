import { useCompanyOffers } from './useCompanyOffers';
import { useCompanyCandidates } from './useCompanyCandidates';
import { useCompanyFollowUp } from './useCompanyFollowUp';
import { useCompanyAnalytics } from './useCompanyAnalytics';

export const useCompanyDashboard = () => {
  const offers = useCompanyOffers();
  const candidates = useCompanyCandidates();
  const followUp = useCompanyFollowUp();
  const analytics = useCompanyAnalytics();

  // Indicateurs de chargement global
  const isLoading = offers.loading || candidates.loading || followUp.loading || analytics.loading;

  // Erreurs combinées
  const errors = [offers.error, candidates.error, followUp.error, analytics.error].filter(Boolean);

  // Statistiques de dashboard consolidées
  const getDashboardStats = () => {
    const offersStats = offers.getOffersStats();
    const candidatesStats = candidates.getCandidatesStats();
    const followUpStats = followUp.getFollowUpStats();
    const keyMetrics = analytics.getKeyMetrics();

    return {
      offers: offersStats,
      candidates: candidatesStats,
      followUp: followUpStats,
      analytics: keyMetrics
    };
  };

  return {
    offers,
    candidates,
    followUp,
    analytics,
    isLoading,
    errors,
    getDashboardStats
  };
};

// Export des types pour une utilisation externe
export type { CompanyOffer } from './useCompanyOffers';
export type { Candidate } from './useCompanyCandidates';
export type { FollowUp } from './useCompanyFollowUp';
export type { CompanyAnalytics } from './useCompanyAnalytics';
