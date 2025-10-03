-- Script final optimisé pour vos tables existantes
-- Tables confirmées : chapters, auth.users, student_profiles, teacher_profiles, company_profiles

-- 1. Vérifier les utilisateurs authentifiés
SELECT 'auth.users' as table_name, COUNT(*) as count FROM auth.users;

-- 2. Vérifier les profils utilisateurs
SELECT 'student_profiles' as table_name, COUNT(*) as count FROM student_profiles
UNION ALL
SELECT 'teacher_profiles' as table_name, COUNT(*) as count FROM teacher_profiles
UNION ALL  
SELECT 'company_profiles' as table_name, COUNT(*) as count FROM company_profiles;

-- 3. Vérifier les ressources (chapters)
SELECT 'chapters' as table_name, COUNT(*) as count FROM chapters;

-- 4. Créer la fonction optimisée pour vos tables
CREATE OR REPLACE FUNCTION get_user_stats()
RETURNS JSON AS $$
DECLARE
  total_users INTEGER;
  total_students INTEGER;
  total_teachers INTEGER;
  total_companies INTEGER;
  total_resources INTEGER;
BEGIN
  -- Compter les utilisateurs authentifiés
  SELECT COUNT(*) INTO total_users FROM auth.users;
  
  -- Compter les profils par type
  SELECT COUNT(*) INTO total_students FROM student_profiles;
  SELECT COUNT(*) INTO total_teachers FROM teacher_profiles;
  SELECT COUNT(*) INTO total_companies FROM company_profiles;
  
  -- Compter les chapitres/ressources
  SELECT COUNT(*) INTO total_resources FROM chapters;
  
  -- Retourner les résultats
  RETURN json_build_object(
    'total_users', total_users,
    'total_students', total_students,
    'total_teachers', total_teachers,
    'total_companies', total_companies,
    'total_resources', total_resources
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Permissions
GRANT EXECUTE ON FUNCTION get_user_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_stats() TO anon;

-- 6. Test final
SELECT get_user_stats();
