// Types communs pour les ressources/cours

// Type correspondant à la structure réelle de la table 'ressources'
export interface RessourceFromDB {
  id: number;
  titre: string;
  type: string;
  url?: string | null;
  chapitre_id?: number | null;
  enseignant_id?: string | null;
  created_at: string;
  description?: string | null;
  subject?: string | null;
  level?: string | null;
  chapter_title?: string | null;
  content?: string | null;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  category?: string | null; // Ajout de la catégorie
}

// Type unifié pour l'application (après transformation)
export interface Course {
  id?: number | string;
  titre: string;
  description?: string;
  subject: string;
  level: string;
  chapter_title?: string | null;
  content?: string;
  type: string;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  created_at?: string;
  category?: string | null; // Ajout de la catégorie
}

// Type pour la création d'un nouveau cours (certains champs peuvent être vides temporairement)
export interface NewCourseForm {
  titre: string;
  description?: string;
  subject: string;
  level: string;
  chapter_title?: string;
  content?: string;
  type: string;
  category?: string; // Ajout de la catégorie
}

// Type pour la génération d'illustrations (tous les champs requis sont présents)
export interface CourseForIllustration {
  titre: string;
  subject: string;
  level: string;
  chapter_title?: string | null;
  content?: string;  // Optionnel car certaines ressources peuvent ne pas avoir de contenu
  type: string;
}

// Type pour la génération d'illustrations avec ID de ressource
export interface CourseForIllustrationWithId extends CourseForIllustration {
  resourceId: number | string;
}

// Fonction utilitaire pour convertir RessourceFromDB en Course
export function transformRessourceToCourse(ressource: RessourceFromDB): Course {
  return {
    id: ressource.id,
    titre: ressource.titre || 'Titre non défini',
    description: ressource.description || undefined,
    subject: ressource.subject || 'Non spécifié',
    level: ressource.level || 'Non spécifié',
    chapter_title: ressource.chapter_title,
    content: ressource.content || undefined,
    type: ressource.type || 'text',
    file_url: ressource.file_url || ressource.url || null, // Prendre file_url en priorité, sinon url
    file_name: ressource.file_name || undefined,
    file_size: ressource.file_size || undefined,
    created_at: ressource.created_at,
    category: ressource.category || undefined // Ajout de la catégorie
  };
}
