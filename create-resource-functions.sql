-- SCRIPT POUR CRÉER UNE FONCTION RPC QUI COMPTE LES VRAIES RESSOURCES
-- Exécutez ce script dans Supabase SQL Editor

-- 1️⃣ Fonction pour compter les ressources depuis la table ressources
CREATE OR REPLACE FUNCTION get_resource_stats()
RETURNS TABLE(
    total_resources integer,
    total_text_resources integer,
    total_file_resources integer,
    total_subjects integer,
    total_levels integer
) AS $$
BEGIN
    -- Vérifier si la table ressources existe
    IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'ressources' AND schemaname = 'public') THEN
        RETURN QUERY
        SELECT 
            COUNT(*)::integer as total_resources,
            COUNT(CASE WHEN type = 'text' THEN 1 END)::integer as total_text_resources,
            COUNT(CASE WHEN type = 'file' THEN 1 END)::integer as total_file_resources,
            COUNT(DISTINCT subject)::integer as total_subjects,
            COUNT(DISTINCT level)::integer as total_levels
        FROM ressources;
    ELSE
        -- Fallback vers la table chapters si ressources n'existe pas
        RETURN QUERY
        SELECT 
            COUNT(*)::integer as total_resources,
            0::integer as total_text_resources,
            0::integer as total_file_resources,
            COUNT(DISTINCT subject_id)::integer as total_subjects,
            COUNT(DISTINCT class_level)::integer as total_levels
        FROM chapters;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2️⃣ Fonction pour obtenir un échantillon de ressources
CREATE OR REPLACE FUNCTION get_resource_sample()
RETURNS TABLE(
    id integer,
    titre text,
    subject text,
    level text,
    type text,
    created_at timestamptz
) AS $$
BEGIN
    -- Vérifier si la table ressources existe
    IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'ressources' AND schemaname = 'public') THEN
        RETURN QUERY
        SELECT 
            r.id,
            r.titre,
            r.subject,
            r.level,
            r.type,
            r.created_at
        FROM ressources r
        ORDER BY r.created_at DESC
        LIMIT 5;
    ELSE
        -- Retourner des données vides si la table n'existe pas
        RETURN;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3️⃣ Tester les nouvelles fonctions
SELECT 'STATISTIQUES RESSOURCES' as info;
SELECT * FROM get_resource_stats();

SELECT 'ÉCHANTILLON RESSOURCES' as info;
SELECT * FROM get_resource_sample();

-- 4️⃣ Mettre à jour la fonction get_user_stats pour inclure les ressources
CREATE OR REPLACE FUNCTION get_user_stats()
RETURNS TABLE(
    total_users integer,
    students integer,
    teachers integer,
    companies integer,
    recent_users integer,
    total_resources integer
) AS $$
DECLARE
    resource_count integer;
BEGIN
    -- Obtenir le nombre de ressources
    SELECT get_resource_stats.total_resources INTO resource_count
    FROM get_resource_stats() LIMIT 1;
    
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*)::integer FROM auth.users) as total_users,
        (SELECT COUNT(*)::integer FROM student_profiles) as students,
        (SELECT COUNT(*)::integer FROM teacher_profiles) as teachers,
        (SELECT COUNT(*)::integer FROM company_profiles) as companies,
        (SELECT COUNT(*)::integer FROM auth.users 
         WHERE created_at >= NOW() - INTERVAL '7 days') as recent_users,
        COALESCE(resource_count, 0) as total_resources;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
