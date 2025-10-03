-- Migration pour créer les tables de profils spécialisées
-- Date: 2025-08-26

-- Table des profils étudiants
CREATE TABLE IF NOT EXISTS student_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    first_name TEXT,
    last_name TEXT,
    phone_number TEXT,
    gender TEXT,
    bio TEXT,
    specialties TEXT[],
    education_level TEXT,
    education_year TEXT,
    learning_preferences JSONB DEFAULT '{}',
    assessment_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des profils enseignants
CREATE TABLE IF NOT EXISTS teacher_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    first_name TEXT,
    last_name TEXT,
    phone_number TEXT,
    gender TEXT,
    bio TEXT,
    specialties TEXT[],
    teaching_experience INTEGER DEFAULT 0,
    certifications TEXT[],
    subjects_taught TEXT[],
    rating DECIMAL(3,2) DEFAULT 0.0,
    total_students INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des profils entreprises
CREATE TABLE IF NOT EXISTS company_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    first_name TEXT,
    last_name TEXT,
    phone_number TEXT,
    gender TEXT,
    bio TEXT,
    specialties TEXT[],
    company_name TEXT,
    company_sector TEXT,
    company_description TEXT,
    company_location TEXT,
    company_contact_email TEXT,
    company_contact_phone TEXT,
    is_verified_company BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activer la sécurité au niveau ligne (RLS)
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_profiles ENABLE ROW LEVEL SECURITY;

-- Politiques de sécurité pour student_profiles
CREATE POLICY "Les utilisateurs peuvent voir leur propre profil étudiant" ON student_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Les utilisateurs peuvent insérer leur propre profil étudiant" ON student_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Les utilisateurs peuvent modifier leur propre profil étudiant" ON student_profiles
    FOR UPDATE USING (auth.uid() = id);

-- Politiques de sécurité pour teacher_profiles
CREATE POLICY "Les utilisateurs peuvent voir leur propre profil enseignant" ON teacher_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Les utilisateurs peuvent insérer leur propre profil enseignant" ON teacher_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Les utilisateurs peuvent modifier leur propre profil enseignant" ON teacher_profiles
    FOR UPDATE USING (auth.uid() = id);

-- Politiques de sécurité pour company_profiles
CREATE POLICY "Les utilisateurs peuvent voir leur propre profil entreprise" ON company_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Les utilisateurs peuvent insérer leur propre profil entreprise" ON company_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Les utilisateurs peuvent modifier leur propre profil entreprise" ON company_profiles
    FOR UPDATE USING (auth.uid() = id);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_student_profiles_id ON student_profiles(id);
CREATE INDEX IF NOT EXISTS idx_teacher_profiles_id ON teacher_profiles(id);
CREATE INDEX IF NOT EXISTS idx_company_profiles_id ON company_profiles(id);

-- Fonctions pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers pour updated_at
CREATE TRIGGER update_student_profiles_updated_at BEFORE UPDATE ON student_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teacher_profiles_updated_at BEFORE UPDATE ON teacher_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_company_profiles_updated_at BEFORE UPDATE ON company_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
