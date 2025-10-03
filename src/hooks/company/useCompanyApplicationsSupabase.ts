import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface CompanyApplication {
  id: string;
  offer_id: string;
  student_id: string;
  status: string;
  cover_letter?: string;
  cv_url?: string;
  rating?: number;
  notes?: string;
  interview_date?: string;
  applied_at: string;
  updated_at: string;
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

export const useCompanyApplicationsSupabase = (companyId?: string) => {
  const [applications, setApplications] = useState<CompanyApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const fetchApplications = async () => {
      setLoading(true);
      setError(null);
      try {
        // Récupère les offres de l'entreprise
        const { data: offers, error: offersError } = await supabase
          .from('company_offers' as any)
          .select('id, title, type')
          .eq('company_id', companyId);
        if (offersError) throw offersError;
        const offerIds = offers?.map((o: any) => o.id) || [];
        if (offerIds.length === 0) {
          setApplications([]);
          setLoading(false);
          return;
        }

        // Récupère les candidatures liées à ces offres
        const { data: apps, error: appsError } = await supabase
          .from('applications' as any)
          .select('*, applicant:profiles(full_name, email, phone_number)')
          .in('offer_id', offerIds);
        if (appsError) throw appsError;

        // Jointure manuelle pour ajouter les infos d'offre
        const appsWithOffer = (apps || []).map((app: any) => ({
          ...app,
          offer: offers.find((o: any) => o.id === app.offer_id)
        }));
        setApplications(appsWithOffer);
      } catch (err: any) {
        setError(err.message || 'Erreur lors du chargement des candidatures');
      } finally {
        setLoading(false);
      }
    };
    if (companyId) fetchApplications();
    /* eslint-enable @typescript-eslint/no-explicit-any */
  }, [companyId]);

  /* eslint-disable @typescript-eslint/no-explicit-any */
  // Update application status in Supabase
  const updateApplicationStatus = async (id: string, status: string) => {
    setLoading(true);
    setError(null);
    try {
      const { error: updateError } = await supabase
        .from('applications' as any)
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (updateError) throw updateError;
      setApplications(prev => prev.map(app =>
        app.id === id ? { ...app, status, updated_at: new Date().toISOString() } : app
      ));
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la mise à jour du statut');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Rate a candidate in Supabase
  const rateCandidate = async (id: string, rating: number) => {
    setLoading(true);
    setError(null);
    try {
      const { error: updateError } = await supabase
        .from('applications' as any)
        .update({ rating, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (updateError) throw updateError;
      setApplications(prev => prev.map(app =>
        app.id === id ? { ...app, rating, updated_at: new Date().toISOString() } : app
      ));
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la notation');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Add notes to an application in Supabase
  const addNotes = async (id: string, notes: string) => {
    setLoading(true);
    setError(null);
    try {
      const { error: updateError } = await supabase
        .from('applications' as any)
        .update({ notes, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (updateError) throw updateError;
      setApplications(prev => prev.map(app =>
        app.id === id ? { ...app, notes, updated_at: new Date().toISOString() } : app
      ));
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'ajout des notes");
      throw err;
    } finally {
      setLoading(false);
    }
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  return { applications, loading, error, updateApplicationStatus, rateCandidate, addNotes };
}
