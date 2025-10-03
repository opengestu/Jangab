
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/useAuth';
import { toast } from 'sonner';
import { defaultSubjects } from '@/data/defaultSubjects';
import { v4 as uuidv4 } from 'uuid';
import { validatePriority } from './subjects/useSubjectValidation';

export const useSelectedSubjects = () => {
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const fetchSelectedSubjects = useCallback(async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      console.log("Tentative de récupération des matières sélectionnées pour l'utilisateur:", user.id);
      
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('user_subjects')
        .select('id')
        .eq('user_id', user.id);

      if (error) {
        console.error("Erreur Supabase lors de la récupération des matières:", error);
        throw error;
      }

      console.log("Matières récupérées:", data?.length || 0);
      setSelectedSubjects(data ? data.map(item => item.id) : []);
      return data;
    } catch (err) {
      console.error('Erreur lors de la récupération des matières:', err);
      toast.error('Erreur lors de la récupération des matières');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSelectedSubjects();
  }, [fetchSelectedSubjects]);

  const updateSelectedSubjects = async (subjectIds: string[]) => {
    if (!user) {
      console.log("Mode hors ligne: mise à jour des matières sélectionnées sans sauvegarde");
      setSelectedSubjects(subjectIds);
      return subjectIds;
    }

    try {
      console.log("Tentative de mise à jour des matières sélectionnées:", subjectIds);
      setIsLoading(true);
      
      // Supprimer toutes les matières existantes
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: deleteError } = await (supabase as any)
        .from('user_subjects')
        .delete()
        .eq('user_id', user.id);

      if (deleteError) {
        console.error("Erreur lors de la suppression des matières:", deleteError);
        throw deleteError;
      }

      if (subjectIds.length > 0) {
        const subjectsToAdd = subjectIds.map(id => ({
          id: uuidv4(),
          user_id: user.id,
          name: getSubjectNameById(id),
          description: getSubjectDescriptionById(id),
          progress: 0,
          last_studied: new Date().toISOString(),
          priority: 'medium' // Valeur par défaut pour la priorité
        }));

        console.log("Ajout de nouvelles matières:", subjectsToAdd.length);
        // Utilisation temporaire de 'any' pour contourner les types obsolètes
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any)
          .from('user_subjects')
          .insert(subjectsToAdd);

        if (error) {
          console.error("Erreur lors de l'insertion des matières:", error);
          throw error;
        }
      }

      console.log("Mise à jour réussie des matières sélectionnées");
      setSelectedSubjects(subjectIds);
      return subjectIds;
    } catch (err) {
      console.error('Erreur lors de la mise à jour des matières:', err);
      toast.error('Erreur lors de la mise à jour des matières');
      return selectedSubjects;
    } finally {
      setIsLoading(false);
    }
  };

  // Add toggleSubject method to fix SimpleSubjects.tsx
  const toggleSubject = (subjectId: string, subjectName: string) => {
    console.log("Toggling subject:", subjectId, subjectName);
    
    if (selectedSubjects.includes(subjectId)) {
      // Remove the subject if it's already selected
      const newSelectedSubjects = selectedSubjects.filter(id => id !== subjectId);
      setSelectedSubjects(newSelectedSubjects);
    } else {
      // Add the subject if it's not already selected
      const newSelectedSubjects = [...selectedSubjects, subjectId];
      setSelectedSubjects(newSelectedSubjects);
    }
  };
  
  // Add isSelected method to fix SimpleSubjects.tsx
  const isSelected = (subjectId: string): boolean => {
    return selectedSubjects.includes(subjectId);
  };

  const getSelectedSubjectDetails = () => {
    return defaultSubjects.filter(subject => 
      selectedSubjects.includes(subject.id)
    );
  };

  const addCustomSubject = async (subject: { 
    name: string; 
    description?: string; 
    priority?: 'high' | 'medium' | 'low' 
  }) => {
    try {
      console.log("Début de l'ajout d'une matière personnalisée:", subject.name);
      setIsLoading(true);
      
      const validatedPriority = validatePriority(subject.priority || null);
      
      if (!user) {
        // Mode hors ligne
        console.log("Mode hors ligne: création d'une matière locale");
        const customId = `custom-${Date.now()}`;
        const newSubject = {
          id: customId,
          name: subject.name,
          description: subject.description || "",
          priority: validatedPriority
        };
        
        // Mettre à jour les sujets sélectionnés
        setSelectedSubjects(prev => [...prev, customId]);
        return newSubject;
      }

      // Mode connecté - insérer dans Supabase
      console.log("Mode connecté: insertion dans Supabase");
      const newSubjectId = uuidv4();
      const newSubject = {
        id: newSubjectId,
        user_id: user.id,
        name: subject.name,
        description: subject.description || "",
        progress: 0,
        last_studied: new Date().toISOString(),
        priority: validatedPriority
      };

      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('user_subjects')
        .insert([newSubject])
        .select('id, name, description, priority')
        .single();

      if (error) {
        console.error("Erreur Supabase lors de l'ajout:", error);
        if (error.code === '23505') {
          toast.error(`La matière "${subject.name}" existe déjà`);
          return null;
        }
        throw error;
      }

      if (!data) {
        console.error("Aucune donnée retournée après l'insertion");
        throw new Error("Aucune donnée retournée après l'insertion");
      }

      console.log("Matière ajoutée avec succès:", data);
      
      // Rafraîchir la liste complète des matières après l'ajout
      await fetchSelectedSubjects();
      
      return { 
        id: data.id, 
        name: data.name, 
        description: data.description,
        priority: data.priority 
      };
    } catch (err) {
      console.error('Erreur lors de l\'ajout de la matière:', err);
      toast.error('Erreur lors de l\'ajout de la matière');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const getSubjectNameById = (id: string) => {
    const defaultSubject = defaultSubjects.find(subject => subject.id === id);
    return defaultSubject ? defaultSubject.name : id;
  };

  const getSubjectDescriptionById = (id: string) => {
    const defaultSubject = defaultSubjects.find(subject => subject.id === id);
    return defaultSubject ? defaultSubject.description : '';
  };

  return { 
    selectedSubjects, 
    setSelectedSubjects: updateSelectedSubjects, 
    getSelectedSubjectDetails,
    addCustomSubject,
    isLoading,
    toggleSubject,
    isSelected
  };
};
