-- Migration pour ajouter les fonctionnalités entreprise
-- Date: 2025-08-25
-- Description: Extension du système existant pour supporter les entreprises/partenaires

-- 1. Étendre l'enum user_role pour inclure les entreprises
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'company';
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'partner';
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'teacher';
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'student';

-- 2. Étendre la table profiles avec des champs entreprise
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS company_name TEXT,
ADD COLUMN IF NOT EXISTS company_sector TEXT,
ADD COLUMN IF NOT EXISTS company_description TEXT,
ADD COLUMN IF NOT EXISTS company_logo_url TEXT,
ADD COLUMN IF NOT EXISTS company_website TEXT,
ADD COLUMN IF NOT EXISTS company_size TEXT,
ADD COLUMN IF NOT EXISTS company_location TEXT,
ADD COLUMN IF NOT EXISTS company_registration_number TEXT,
ADD COLUMN IF NOT EXISTS company_contact_email TEXT,
ADD COLUMN IF NOT EXISTS company_contact_phone TEXT,
ADD COLUMN IF NOT EXISTS is_verified_company BOOLEAN DEFAULT false;

-- 3. Créer la table pour les offres d'emploi/missions/stages
CREATE TABLE IF NOT EXISTS public.company_offers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('mission-pratique', 'stage', 'formation')),
  description TEXT,
  requirements TEXT[],
  skills_required TEXT[],
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Expired', 'Draft', 'Closed')),
  deadline DATE,
  location TEXT,
  salary_range TEXT,
  duration TEXT,
  level_required TEXT,
  remote_allowed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. Créer la table pour les candidatures
CREATE TABLE IF NOT EXISTS public.company_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  offer_id UUID REFERENCES public.company_offers(id) ON DELETE CASCADE NOT NULL,
  applicant_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'interview', 'selected', 'rejected', 'withdrawn')),
  rating DECIMAL(2,1) CHECK (rating >= 1.0 AND rating <= 5.0),
  cover_letter TEXT,
  cv_url TEXT,
  notes TEXT,
  interview_date TIMESTAMP WITH TIME ZONE,
  applied_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. Créer la table pour les collaborations entreprise-formateurs
CREATE TABLE IF NOT EXISTS public.company_collaborations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('workshop', 'course-creation', 'mentoring', 'project', 'sponsorship')),
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused', 'cancelled')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  participants_count INTEGER DEFAULT 0,
  budget DECIMAL(10,2),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. Créer la table pour les programmes sponsorisés
CREATE TABLE IF NOT EXISTS public.company_programs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  collaboration_id UUID REFERENCES public.company_collaborations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('sponsorship', 'co-creation', 'custom-training')),
  target_audience TEXT,
  objectives TEXT[],
  budget DECIMAL(10,2),
  status TEXT NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'completed', 'cancelled')),
  participants_enrolled INTEGER DEFAULT 0,
  completion_rate DECIMAL(5,2) DEFAULT 0.00,
  feedback_score DECIMAL(2,1),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 7. Activer Row Level Security sur toutes les nouvelles tables
ALTER TABLE public.company_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_collaborations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_programs ENABLE ROW LEVEL SECURITY;

-- 8. Créer les politiques RLS pour company_offers
CREATE POLICY "Companies can view their own offers" 
ON public.company_offers 
FOR SELECT 
USING (auth.uid() = company_id);

CREATE POLICY "Companies can create their own offers" 
ON public.company_offers 
FOR INSERT 
WITH CHECK (auth.uid() = company_id);

CREATE POLICY "Companies can update their own offers" 
ON public.company_offers 
FOR UPDATE 
USING (auth.uid() = company_id);

CREATE POLICY "Companies can delete their own offers" 
ON public.company_offers 
FOR DELETE 
USING (auth.uid() = company_id);

CREATE POLICY "Students can view active offers" 
ON public.company_offers 
FOR SELECT 
USING (status = 'Active');

-- 9. Créer les politiques RLS pour company_applications
CREATE POLICY "Companies can view applications for their offers" 
ON public.company_applications 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.company_offers 
  WHERE id = offer_id AND company_id = auth.uid()
));

CREATE POLICY "Users can view their own applications" 
ON public.company_applications 
FOR SELECT 
USING (auth.uid() = applicant_id);

CREATE POLICY "Users can create applications" 
ON public.company_applications 
FOR INSERT 
WITH CHECK (auth.uid() = applicant_id);

CREATE POLICY "Companies can update applications for their offers" 
ON public.company_applications 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.company_offers 
  WHERE id = offer_id AND company_id = auth.uid()
));

-- 10. Créer les politiques RLS pour company_collaborations
CREATE POLICY "Companies can manage their collaborations" 
ON public.company_collaborations 
FOR ALL 
USING (auth.uid() = company_id);

CREATE POLICY "Teachers can view their collaborations" 
ON public.company_collaborations 
FOR SELECT 
USING (auth.uid() = teacher_id);

-- 11. Créer les politiques RLS pour company_programs
CREATE POLICY "Companies can manage their programs" 
ON public.company_programs 
FOR ALL 
USING (auth.uid() = company_id);

-- 12. Créer des index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_company_offers_company_id ON public.company_offers(company_id);
CREATE INDEX IF NOT EXISTS idx_company_offers_status ON public.company_offers(status);
CREATE INDEX IF NOT EXISTS idx_company_offers_type ON public.company_offers(type);
CREATE INDEX IF NOT EXISTS idx_company_applications_offer_id ON public.company_applications(offer_id);
CREATE INDEX IF NOT EXISTS idx_company_applications_applicant_id ON public.company_applications(applicant_id);
CREATE INDEX IF NOT EXISTS idx_company_applications_status ON public.company_applications(status);
CREATE INDEX IF NOT EXISTS idx_company_collaborations_company_id ON public.company_collaborations(company_id);
CREATE INDEX IF NOT EXISTS idx_company_collaborations_teacher_id ON public.company_collaborations(teacher_id);
CREATE INDEX IF NOT EXISTS idx_company_programs_company_id ON public.company_programs(company_id);

-- 13. Créer des triggers pour updated_at automatique
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_company_offers_updated_at BEFORE UPDATE ON public.company_offers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_company_applications_updated_at BEFORE UPDATE ON public.company_applications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_company_collaborations_updated_at BEFORE UPDATE ON public.company_collaborations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_company_programs_updated_at BEFORE UPDATE ON public.company_programs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 14. Insérer des données de test pour une entreprise
INSERT INTO public.profiles (
  id,
  full_name,
  username,
  role,
  company_name,
  company_sector,
  company_description,
  company_location,
  company_contact_email,
  is_verified_company,
  created_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'JàngLab Entreprise',
  'janglab_company',
  'company',
  'JàngLab',
  'Éducation & Formation',
  'Plateforme éducative innovante spécialisée dans l''apprentissage adaptatif et le recrutement de talents.',
  'Dakar, Sénégal',
  'contact@janglab.com',
  true,
  now()
) ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  company_name = EXCLUDED.company_name,
  company_sector = EXCLUDED.company_sector,
  company_description = EXCLUDED.company_description,
  company_location = EXCLUDED.company_location,
  company_contact_email = EXCLUDED.company_contact_email,
  is_verified_company = EXCLUDED.is_verified_company;

-- 15. Insérer quelques offres de test
INSERT INTO public.company_offers (
  company_id,
  title,
  type,
  description,
  requirements,
  skills_required,
  status,
  deadline,
  location,
  duration
) VALUES 
(
  '00000000-0000-0000-0000-000000000001',
  'Stage Développement Web Frontend',
  'stage',
  'Stage de 3 mois dans notre équipe de développement pour créer des interfaces utilisateur modernes.',
  ARRAY['Étudiant en informatique', 'Niveau BAC+2 minimum'],
  ARRAY['React', 'TypeScript', 'CSS', 'Git'],
  'Active',
  '2025-12-31',
  'Dakar, Sénégal',
  '3 mois'
),
(
  '00000000-0000-0000-0000-000000000001',
  'Mission Pratique - Développement d''une App Mobile',
  'mission-pratique',
  'Projet réel de développement d''une application mobile pour nos clients.',
  ARRAY['Expérience en développement mobile', 'Capacité à travailler en équipe'],
  ARRAY['React Native', 'JavaScript', 'API REST', 'UI/UX'],
  'Active',
  '2025-11-30',
  'Remote possible',
  '2 mois'
),
(
  '00000000-0000-0000-0000-000000000001',
  'Formation Avancée en Intelligence Artificielle',
  'formation',
  'Formation intensive sur les techniques d''IA appliquées à l''éducation.',
  ARRAY['Bases en programmation', 'Mathématiques niveau universitaire'],
  ARRAY['Python', 'Machine Learning', 'TensorFlow', 'Data Science'],
  'Active',
  '2025-10-15',
  'Centre de formation JàngLab',
  '6 semaines'
);
