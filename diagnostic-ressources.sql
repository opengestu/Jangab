-- Script de diagnostic complet pour les ressources et utilisateurs
-- Exécutez ce script dans l'éditeur SQL de Supabase pour diagnostiquer les problèmes

-- 1. Vérifier les utilisateurs authentifiés
SELECT 'auth.users' as table_name, COUNT(*) as count FROM auth.users;

-- 2. Vérifier les tables de profils
SELECT 'student_profiles' as table_name, COUNT(*) as count FROM student_profiles
UNION ALL
SELECT 'teacher_profiles' as table_name, COUNT(*) as count FROM teacher_profiles
UNION ALL  
SELECT 'company_profiles' as table_name, COUNT(*) as count FROM company_profiles;

-- 3. Vérifier les tables de ressources éducatives
SELECT 'resources' as table_name, COUNT(*) as count FROM resources
UNION ALL
SELECT 'ressources' as table_name, COUNT(*) as count FROM ressources
UNION ALL
SELECT 'chapters' as table_name, COUNT(*) as count FROM chapters
UNION ALL
SELECT 'chapitres' as table_name, COUNT(*) as count FROM chapitres;

-- 4. Échantillon de données des ressources (pour voir la structure)
SELECT 'resources_sample' as type, id, title, type, created_at FROM resources LIMIT 3
UNION ALL
SELECT 'ressources_sample' as type, id::text, titre as title, type, created_at FROM ressources LIMIT 3;

-- 5. Vérifier s'il y a des données dans d'autres tables éducatives possibles
SELECT 
  schemaname, 
  tablename, 
  attname as column_name
FROM pg_attribute 
JOIN pg_class ON pg_attribute.attrelid = pg_class.oid 
JOIN pg_namespace ON pg_class.relnamespace = pg_namespace.oid 
WHERE schemaname = 'public' 
  AND tablename LIKE '%cours%' 
  OR tablename LIKE '%resource%'
  OR tablename LIKE '%content%'
  OR tablename LIKE '%material%'
ORDER BY tablename;
