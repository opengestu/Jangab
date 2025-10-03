import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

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

export const useCompanyOffersSupabase = (companyId?: string) => {
  const [offers, setOffers] = useState<CompanyOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch offers from Supabase
  const fetchOffers = useCallback(async () => {
    /* eslint-disable @typescript-eslint/no-explicit-any */
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('company_offers' as any)
        .select('*')
        .eq('company_id', companyId);
      if (fetchError) throw fetchError;
  // Filtrer les résultats pour ne garder que les objets valides (CompanyOffer)
  const validOffers = ((data || []).filter((o: any) => o && o.id && o.company_id && o.title && o.type) as unknown) as CompanyOffer[];
  setOffers(validOffers);
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement des offres');
    } finally {
      setLoading(false);
    }
    /* eslint-enable @typescript-eslint/no-explicit-any */
  }, [companyId]);

  /* eslint-disable @typescript-eslint/no-explicit-any */
  // Add a new offer
  const addOffer = async (newOffer: Omit<CompanyOffer, 'id' | 'company_id' | 'created_at' | 'updated_at' | 'candidates'>) => {
    setLoading(true);
    setError(null);
    try {
      const now = new Date().toISOString();
      const offer = {
        ...newOffer,
        company_id: companyId,
        created_at: now,
        updated_at: now,
        status: 'Active',
      };
      const { data, error: insertError } = await supabase
        .from('company_offers' as any)
        .insert([offer])
        .select();
      if (insertError) throw insertError;
  // Filtrer les résultats pour ne garder que les objets valides (CompanyOffer)
  const validOffers = ((data || []).filter((o: any) => o && o.id && o.company_id && o.title && o.type) as unknown) as CompanyOffer[];
  setOffers(prev => [ ...validOffers, ...prev ]);
      return data?.[0];
    } catch (err: any) {
      setError(err.message || "Erreur lors de la création de l'offre");
      throw err;
    } finally {
      setLoading(false);
    }
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  /* eslint-disable @typescript-eslint/no-explicit-any */
  // Update an offer
  const updateOffer = async (id: string, updates: Partial<CompanyOffer>) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: updateError } = await supabase
        .from('company_offers' as any)
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select();
      if (updateError) throw updateError;
      setOffers(prev => prev.map(offer => offer.id === id ? { ...offer, ...updates, updated_at: new Date().toISOString() } : offer));
      return data?.[0];
    } catch (err: any) {
      setError(err.message || "Erreur lors de la mise à jour de l'offre");
      throw err;
    } finally {
      setLoading(false);
    }
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  /* eslint-disable @typescript-eslint/no-explicit-any */
  // Delete an offer
  const deleteOffer = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const { error: deleteError } = await supabase
        .from('company_offers' as any)
        .delete()
        .eq('id', id);
      if (deleteError) throw deleteError;
      setOffers(prev => prev.filter(offer => offer.id !== id));
    } catch (err: any) {
      setError(err.message || "Erreur lors de la suppression de l'offre");
      throw err;
    } finally {
      setLoading(false);
    }
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  useEffect(() => {
    if (companyId) fetchOffers();
  }, [companyId, fetchOffers]);

  return {
    offers,
    loading,
    error,
    addOffer,
    updateOffer,
    deleteOffer,
    refetch: fetchOffers
  };
};
