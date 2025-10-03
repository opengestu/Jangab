-- Script de vérification de la table student_profiles
-- Exécutez ce script dans Supabase SQL Editor pour diagnostiquer le problème

-- 1. Vérifier si la table existe
SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'student_profiles'
) as table_exists;

-- 2. Voir la structure de la table
SELECT column_name, data_type, character_maximum_length, is_nullable
FROM information_schema.columns
WHERE table_name = 'student_profiles'
ORDER BY ordinal_position;

-- 3. Vérifier les contraintes CHECK
SELECT 
    con.conname AS constraint_name,
    pg_get_constraintdef(con.oid) AS constraint_definition
FROM pg_constraint con
INNER JOIN pg_class rel ON rel.oid = con.conrelid
INNER JOIN pg_namespace nsp ON nsp.oid = connamespace
WHERE rel.relname = 'student_profiles'
AND con.contype = 'c';

-- 4. Vérifier les politiques RLS
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE tablename = 'student_profiles';

-- 5. Vérifier si RLS est activé
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables
WHERE tablename = 'student_profiles';

-- 6. Tester l'insertion (remplacez l'UUID par un vrai ID utilisateur si vous voulez tester)
-- SELECT auth.uid(); -- Pour voir votre ID utilisateur actuel

-- 7. Voir les valeurs actuelles dans la table
SELECT 
    id,
    education_level,
    education_year,
    created_at
FROM student_profiles
ORDER BY created_at DESC
LIMIT 5;
