-- Script pour corriger les statistiques utilisateurs dans l'admin
-- Ce script doit être exécuté dans l'éditeur SQL de Supabase

-- Vérifier d'abord les utilisateurs dans auth.users
SELECT COUNT(*) as total_auth_users FROM auth.users;

-- Vérifier les profils existants
SELECT 
  'student_profiles' as table_name, COUNT(*) as count 
FROM student_profiles
UNION ALL
SELECT 
  'teacher_profiles' as table_name, COUNT(*) as count 
FROM teacher_profiles  
UNION ALL
SELECT 
  'company_profiles' as table_name, COUNT(*) as count 
FROM company_profiles;

-- Vérifier les ressources éducatives (tables qui existent)
SELECT 
  'chapters' as table_name, COUNT(*) as count 
FROM chapters;

-- Créer une fonction simple pour récupérer les statistiques utilisateurs
CREATE OR REPLACE FUNCTION get_user_stats()
RETURNS JSON AS $$
DECLARE
  total_users INTEGER;
  total_students INTEGER;
  total_teachers INTEGER;
  total_companies INTEGER;
  total_resources INTEGER;
BEGIN
  -- Compter les utilisateurs dans auth.users
  SELECT COUNT(*) INTO total_users FROM auth.users;
  
  -- Compter les profils par type
  SELECT COUNT(*) INTO total_students FROM student_profiles;
  SELECT COUNT(*) INTO total_teachers FROM teacher_profiles;
  SELECT COUNT(*) INTO total_companies FROM company_profiles;
  
  -- Compter les ressources totales (seulement la table chapters qui existe)
  total_resources := 0;
  
  -- Compter les chapters
  BEGIN
    SELECT COUNT(*) INTO total_resources FROM chapters;
  EXCEPTION WHEN OTHERS THEN
    total_resources := 0;
  END;
  
  -- Retourner les résultats en JSON
  RETURN json_build_object(
    'total_users', total_users,
    'total_students', total_students,
    'total_teachers', total_teachers,
    'total_companies', total_companies,
    'total_resources', total_resources
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Donner les permissions nécessaires
GRANT EXECUTE ON FUNCTION get_user_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_stats() TO anon;

-- Tester la fonction
SELECT get_user_stats();
