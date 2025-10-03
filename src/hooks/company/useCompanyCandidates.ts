import { useState, useEffect } from 'react';

export interface Candidate {
  id: number;
  name: string;
  email: string;
  offer: string;
  offerId: number;
  level: string;
  skills: string[];
  rating: number;
  status: 'En attente' | 'En cours' | 'Sélectionné' | 'Refusé';
  appliedAt: string;
  cv?: string;
  coverLetter?: string;
  phone?: string;
  location?: string;
}

// Initialisation avec un tableau vide pour afficher uniquement les candidats créés par l'utilisateur
const initialCandidates: Candidate[] = [];

export const useCompanyCandidates = () => {
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mettre à jour le statut d'un candidat
  const updateCandidateStatus = async (id: number, status: Candidate['status']) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setCandidates(prev => prev.map(candidate => 
        candidate.id === id ? { ...candidate, status } : candidate
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour la note d'un candidat
  const updateCandidateRating = async (id: number, rating: number) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setCandidates(prev => prev.map(candidate => 
        candidate.id === id ? { ...candidate, rating } : candidate
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un candidat
  const removeCandidate = async (id: number) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setCandidates(prev => prev.filter(candidate => candidate.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les candidats par offre
  const getCandidatesByOffer = (offerId: number) => {
    return candidates.filter(candidate => candidate.offerId === offerId);
  };

  // Filtrer les candidats par statut
  const getCandidatesByStatus = (status: Candidate['status']) => {
    return candidates.filter(candidate => candidate.status === status);
  };

  // Statistiques des candidats
  const getCandidatesStats = () => {
    const total = candidates.length;
    const pending = candidates.filter(c => c.status === 'En attente').length;
    const inProgress = candidates.filter(c => c.status === 'En cours').length;
    const selected = candidates.filter(c => c.status === 'Sélectionné').length;
    const rejected = candidates.filter(c => c.status === 'Refusé').length;
    
    return {
      total,
      pending,
      inProgress,
      selected,
      rejected
    };
  };

  return {
    candidates,
    loading,
    error,
    updateCandidateStatus,
    updateCandidateRating,
    removeCandidate,
    getCandidatesByOffer,
    getCandidatesByStatus,
    getCandidatesStats
  };
};
