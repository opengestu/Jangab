import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/useAuth';

export interface FollowUp {
  id: number;
  name: string;
  email: string;
  course: string;
  progress: number;
  feedback: string;
  startDate: string;
  expectedEndDate: string;
  mentor?: string;
  status: 'En cours' | 'Terminé' | 'Suspendu' | 'Abandonné';
  lastUpdate: string;
}

// Initialisation avec un tableau vide pour afficher uniquement les collaborations créées par l'utilisateur
const initialFollowUps: FollowUp[] = [];

export const useCompanyFollowUp = () => {
  const { user } = useAuth();
  const [followUps, setFollowUps] = useState<FollowUp[]>(initialFollowUps);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Charger les suivis réels depuis Supabase
  useEffect(() => {
    const fetchFollowUps = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // On récupère les missions assignées par l'entreprise connectée
        const { data: missions, error: missionsError } = await supabase
          .from('missions')
          .select('id, title, assigned_by')
          .eq('assigned_by', user.user_metadata?.company_id || user.id);
        if (missionsError) throw missionsError;

        const missionIds = missions?.map(m => m.id) || [];
        if (missionIds.length === 0) {
          setFollowUps([]);
          setLoading(false);
          return;
        }

        // On récupère les assignments (étudiants affectés à ces missions)
        const { data: assignments, error: assignmentsError } = await supabase
          .from('mission_assignments')
          .select('id, mission_id, student_id, status, feedback, grade, submitted_at')
          .in('mission_id', missionIds);
        if (assignmentsError) throw assignmentsError;

        // On récupère les profils étudiants
        const studentIds = assignments?.map(a => a.student_id).filter(Boolean);
        let students = [];
        if (studentIds.length > 0) {
          const { data: studentsData, error: studentsError } = await supabase
            .from('profiles')
            .select('id, nom, prenom, email')
            .in('id', studentIds);
          if (studentsError) throw studentsError;
          students = studentsData || [];
        }

        // On mappe les suivis pour le dashboard
        type Mission = { id: string; title?: string };
        type Student = { id: string; nom?: string; prenom?: string; email?: string };
        const followUpsData: FollowUp[] = assignments.map(a => {
          const student: Student = students.find((s: Student) => s.id === a.student_id) || { id: '' };
          const mission: Mission = missions.find((m: Mission) => m.id === a.mission_id) || { id: '' };
          return {
            id: typeof a.id === 'string' ? parseInt(a.id, 10) || Math.floor(Math.random()*1000000) : a.id,
            name: `${student.prenom || ''} ${student.nom || ''}`.trim() || 'Étudiant inconnu',
            email: student.email || '',
            course: mission.title || '',
            progress: a.grade ?? 0,
            feedback: a.feedback || '',
            startDate: a.submitted_at || '',
            expectedEndDate: '',
            mentor: '',
            status: (a.status === 'completed' ? 'Terminé' : a.status === 'in_progress' ? 'En cours' : 'En cours') as FollowUp['status'],
            lastUpdate: a.submitted_at || ''
          };
        });
        setFollowUps(followUpsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    fetchFollowUps();
  }, [user]);

  // Mettre à jour le feedback d'un suivi
  const updateFeedback = async (id: number, feedback: string) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setFollowUps(prev => prev.map(followUp => 
        followUp.id === id ? { 
          ...followUp, 
          feedback, 
          lastUpdate: new Date().toISOString().split('T')[0]
        } : followUp
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour le statut d'un suivi
  const updateStatus = async (id: number, status: FollowUp['status']) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setFollowUps(prev => prev.map(followUp => 
        followUp.id === id ? { 
          ...followUp, 
          status,
          lastUpdate: new Date().toISOString().split('T')[0]
        } : followUp
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Ajouter un nouveau suivi
  const addFollowUp = async (newFollowUp: Omit<FollowUp, 'id' | 'lastUpdate'>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const followUp: FollowUp = {
        ...newFollowUp,
        id: Date.now(),
        lastUpdate: new Date().toISOString().split('T')[0]
      };
      
      setFollowUps(prev => [followUp, ...prev]);
      return followUp;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'ajout');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un suivi
  const removeFollowUp = async (id: number) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setFollowUps(prev => prev.filter(followUp => followUp.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Statistiques des suivis
  const getFollowUpStats = () => {
    const total = followUps.length;
    const inProgress = followUps.filter(f => f.status === 'En cours').length;
    const completed = followUps.filter(f => f.status === 'Terminé').length;
    const suspended = followUps.filter(f => f.status === 'Suspendu').length;
    const abandoned = followUps.filter(f => f.status === 'Abandonné').length;
    
    const averageProgress = followUps.length > 0 
      ? followUps.reduce((sum, f) => sum + f.progress, 0) / followUps.length 
      : 0;
    
    return {
      total,
      inProgress,
      completed,
      suspended,
      abandoned,
      averageProgress: Math.round(averageProgress)
    };
  };

  return {
    followUps,
    loading,
    error,
    updateFeedback,
    updateStatus,
    addFollowUp,
    removeFollowUp,
    getFollowUpStats
  };
};
