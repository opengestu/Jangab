-- Script de test pour vérifier l'inscription dans les tables spécialisées
-- Date: 2025-08-26

-- Vérifier que les tables existent
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('student_profiles', 'teacher_profiles', 'company_profiles');

-- Vérifier la structure des tables
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'student_profiles' 
ORDER BY ordinal_position;

SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'teacher_profiles' 
ORDER BY ordinal_position;

SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'company_profiles' 
ORDER BY ordinal_position;

-- Compter les profils par type
SELECT 'Étudiants' as type, COUNT(*) as total FROM student_profiles
UNION ALL
SELECT 'Enseignants' as type, COUNT(*) as total FROM teacher_profiles
UNION ALL
SELECT 'Entreprises' as type, COUNT(*) as total FROM company_profiles;

-- Vérifier les dernières inscriptions (avec téléphone)
SELECT 
    'student' as type,
    first_name,
    last_name,
    phone_number,
    education_level,
    education_year,
    created_at
FROM student_profiles 
ORDER BY created_at DESC 
LIMIT 5;

SELECT 
    'teacher' as type,
    first_name,
    last_name,
    phone_number,
    teaching_experience,
    created_at
FROM teacher_profiles 
ORDER BY created_at DESC 
LIMIT 5;

SELECT 
    'company' as type,
    first_name,
    last_name,
    phone_number,
    company_name,
    company_sector,
    created_at
FROM company_profiles 
ORDER BY created_at DESC 
LIMIT 5;
