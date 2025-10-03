import { useState, useEffect } from 'react';

export interface CompanyOffer {
  id: number;
  title: string;
  type: 'Stage' | 'Emploi' | 'Mission';
  status: 'Active' | 'Expirée' | 'Brouillon';
  candidates: number;
  deadline: string;
  description?: string;
  requirements?: string[];
  location?: string;
  salary?: string;
  createdAt: string;
}

// Initialisation avec un tableau vide pour afficher uniquement les offres créées par l'utilisateur
const initialOffers: CompanyOffer[] = [];

export const useCompanyOffers = () => {
  const [offers, setOffers] = useState<CompanyOffer[]>(initialOffers);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ajouter une nouvelle offre
  const addOffer = async (newOffer: Omit<CompanyOffer, 'id' | 'candidates' | 'createdAt'>) => {
    setLoading(true);
    try {
      // Simuler un appel API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const offer: CompanyOffer = {
        ...newOffer,
        id: Date.now(),
        candidates: 0,
        createdAt: new Date().toISOString()
      };
      
      setOffers(prev => [offer, ...prev]);
      return offer;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'ajout');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour une offre
  const updateOffer = async (id: number, updates: Partial<CompanyOffer>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setOffers(prev => prev.map(offer => 
        offer.id === id ? { ...offer, ...updates } : offer
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Supprimer une offre
  const deleteOffer = async (id: number) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setOffers(prev => prev.filter(offer => offer.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Statistiques des offres
  const getOffersStats = () => {
    const activeOffers = offers.filter(o => o.status === 'Active').length;
    const totalCandidates = offers.reduce((sum, o) => sum + o.candidates, 0);
    const expiredOffers = offers.filter(o => o.status === 'Expirée').length;
    
    return {
      total: offers.length,
      active: activeOffers,
      expired: expiredOffers,
      totalCandidates
    };
  };

  return {
    offers,
    loading,
    error,
    addOffer,
    updateOffer,
    deleteOffer,
    getOffersStats
  };
};
