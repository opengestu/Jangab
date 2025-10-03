-- Script de diagnostic pour company_profiles
-- Date: 2025-08-26

-- 1. Vérifier que la table company_profiles existe
SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'company_profiles'
) as table_exists;

-- 2. Vérifier la structure de la table
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'company_profiles' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 3. Vérifier les permissions RLS
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'company_profiles';

-- 4. Vérifier les politiques RLS
SELECT policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'company_profiles';

-- 5. Compter les profils existants
SELECT COUNT(*) as total_company_profiles FROM company_profiles;

-- 6. Vérifier les dernières tentatives d'insertion (si des données existent)
SELECT 
    id,
    full_name,
    first_name,
    last_name,
    phone_number,
    company_name,
    company_sector,
    company_description,
    created_at
FROM company_profiles 
ORDER BY created_at DESC 
LIMIT 10;

-- 7. Vérifier s'il y a des contraintes qui pourraient bloquer les insertions
SELECT
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
WHERE tc.table_name = 'company_profiles'
AND tc.table_schema = 'public';

-- 8. Test d'insertion manuelle (à décommenter pour tester)
/*
INSERT INTO company_profiles (
    id,
    full_name,
    first_name,
    last_name,
    phone_number,
    gender,
    company_name,
    company_sector,
    company_description,
    company_location
) VALUES (
    gen_random_uuid(),
    'Test Entreprise',
    'Contact',
    'Test',
    '771234567',
    'M',
    'Entreprise Test SARL',
    'Informatique & Tech',
    'Une entreprise de test pour vérifier le système',
    'Dakar'
);
*/
