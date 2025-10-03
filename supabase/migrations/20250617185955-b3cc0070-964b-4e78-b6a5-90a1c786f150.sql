
-- Créer une table pour stocker les résultats du diagnostic des styles d'apprentissage
CREATE TABLE public.learning_style_assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  visual_score INTEGER NOT NULL DEFAULT 0,
  auditory_score INTEGER NOT NULL DEFAULT 0,
  kinesthetic_score INTEGER NOT NULL DEFAULT 0,
  reading_writing_score INTEGER NOT NULL DEFAULT 0,
  dominant_style TEXT NOT NULL,
  assessment_data JSONB NOT NULL DEFAULT '{}',
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Activer RLS
ALTER TABLE public.learning_style_assessments ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour que les utilisateurs ne voient que leurs propres évaluations
CREATE POLICY "Users can view their own learning assessments" 
  ON public.learning_style_assessments 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own learning assessments" 
  ON public.learning_style_assessments 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own learning assessments" 
  ON public.learning_style_assessments 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Ajouter des colonnes au profil utilisateur pour les préférences d'apprentissage
ALTER TABLE public.profiles 
ADD COLUMN learning_style TEXT,
ADD COLUMN learning_preferences JSONB DEFAULT '{}',
ADD COLUMN assessment_completed BOOLEAN DEFAULT false;
