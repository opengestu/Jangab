-- Migration pour ajouter les tables de ressources éducatives et stockage de fichiers

-- Table pour les ressources éducatives
CREATE TABLE IF NOT EXISTS public.ressources (
  id SERIAL PRIMARY KEY,
  titre VARCHAR(255) NOT NULL,
  description TEXT,
  subject VARCHAR(100), -- mathematiques, physique-chimie, svt, etc.
  level VARCHAR(50),    -- 6eme, 5eme, 4eme, 3eme, seconde, premiere, terminale
  type VARCHAR(50) NOT NULL DEFAULT 'text', -- text, video, exercise, quiz, file
  content TEXT,         -- contenu textuel ou URL
  file_url TEXT,        -- URL du fichier uploadé
  file_name VARCHAR(255), -- nom original du fichier
  file_size INTEGER,    -- taille du fichier en bytes
  file_type VARCHAR(100), -- type MIME du fichier
  chapitre_id INTEGER,
  enseignant_id UUID REFERENCES auth.users,
  is_public BOOLEAN DEFAULT true,
  difficulty_level INTEGER DEFAULT 1 CHECK (difficulty_level >= 1 AND difficulty_level <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table pour les chapitres/modules
CREATE TABLE IF NOT EXISTS public.chapitres (
  id SERIAL PRIMARY KEY,
  titre VARCHAR(255) NOT NULL,
  description TEXT,
  subject VARCHAR(100) NOT NULL,
  level VARCHAR(50) NOT NULL,
  ordre INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table pour les matières/sujets
CREATE TABLE IF NOT EXISTS public.matieres (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(7) DEFAULT '#3B82F6', -- couleur hexa pour l'affichage
  icon VARCHAR(50) DEFAULT 'book',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Table pour le suivi des progrès des étudiants
CREATE TABLE IF NOT EXISTS public.student_progress (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  ressource_id INTEGER REFERENCES public.ressources(id) NOT NULL,
  completed BOOLEAN DEFAULT false,
  score INTEGER, -- pour les exercices/quiz
  time_spent INTEGER DEFAULT 0, -- temps passé en secondes
  last_accessed TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, ressource_id)
);

-- Activer RLS sur toutes les tables
ALTER TABLE public.ressources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapitres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matieres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour les ressources
CREATE POLICY "Everyone can view public resources" 
  ON public.ressources 
  FOR SELECT 
  USING (is_public = true);

CREATE POLICY "Teachers can manage their own resources" 
  ON public.ressources 
  FOR ALL 
  USING (auth.uid() = enseignant_id);

CREATE POLICY "Admins can manage all resources" 
  ON public.ressources 
  FOR ALL 
  USING (EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.uid() = id 
    AND email LIKE '%@janglab.admin'
  ));

-- Politiques RLS pour les chapitres
CREATE POLICY "Everyone can view chapters" 
  ON public.chapitres 
  FOR SELECT 
  USING (true);

CREATE POLICY "Admins and teachers can manage chapters" 
  ON public.chapitres 
  FOR ALL 
  USING (EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.uid() = id 
    AND (email LIKE '%@janglab.admin' OR email LIKE '%@teacher.%')
  ));

-- Politiques RLS pour les matières
CREATE POLICY "Everyone can view subjects" 
  ON public.matieres 
  FOR SELECT 
  USING (true);

CREATE POLICY "Admins can manage subjects" 
  ON public.matieres 
  FOR ALL 
  USING (EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.uid() = id 
    AND email LIKE '%@janglab.admin'
  ));

-- Politiques RLS pour le progrès des étudiants
CREATE POLICY "Users can view their own progress" 
  ON public.student_progress 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress" 
  ON public.student_progress 
  FOR ALL 
  USING (auth.uid() = user_id);

-- Insérer quelques matières par défaut
INSERT INTO public.matieres (nom, description, color, icon) VALUES
  ('Mathématiques', 'Algèbre, géométrie, analyse', '#3B82F6', 'calculator'),
  ('Physique-Chimie', 'Sciences physiques et chimiques', '#10B981', 'atom'),
  ('SVT', 'Sciences de la Vie et de la Terre', '#059669', 'leaf'),
  ('Français', 'Langue et littérature françaises', '#F59E0B', 'book-open'),
  ('Anglais', 'Langue anglaise', '#EF4444', 'globe'),
  ('Histoire', 'Histoire de France et du monde', '#8B5CF6', 'clock'),
  ('Géographie', 'Géographie physique et humaine', '#06B6D4', 'map')
ON CONFLICT (nom) DO NOTHING;

-- Créer des index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_ressources_subject_level ON public.ressources(subject, level);
CREATE INDEX IF NOT EXISTS idx_ressources_type ON public.ressources(type);
CREATE INDEX IF NOT EXISTS idx_chapitres_subject_level ON public.chapitres(subject, level);
CREATE INDEX IF NOT EXISTS idx_student_progress_user ON public.student_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_student_progress_ressource ON public.student_progress(ressource_id);

-- Fonction pour mettre à jour le timestamp updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger pour mettre à jour automatiquement updated_at
CREATE TRIGGER update_ressources_updated_at 
  BEFORE UPDATE ON public.ressources 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
