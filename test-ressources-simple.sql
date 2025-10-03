-- TEST RAPIDE POUR VÉRIFIER VOS RESSOURCES
-- Exécutez ce script dans Supabase SQL Editor

-- 1️⃣ Vérifier si la table ressources existe et contient vos données
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'ressources' AND schemaname = 'public') THEN
        RAISE NOTICE '✅ Table ressources trouvée !';
        
        -- Afficher le nombre de ressources
        PERFORM 1; -- Placeholder car on ne peut pas faire SELECT dans DO
    ELSE
        RAISE NOTICE '❌ Table ressources non trouvée';
        
        -- Vérifier si c'est dans une autre table
        IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'chapters' AND schemaname = 'public') THEN
            RAISE NOTICE 'ℹ️ Table chapters trouvée comme alternative';
        END IF;
    END IF;
END $$;

-- 2️⃣ Compter directement les ressources
SELECT 
    'COMPTAGE RESSOURCES' as info,
    COUNT(*) as nombre_total,
    COUNT(CASE WHEN type = 'text' THEN 1 END) as ressources_texte,
    COUNT(CASE WHEN type = 'file' THEN 1 END) as ressources_fichier
FROM ressources;

-- 3️⃣ Afficher vos 3 ressources
SELECT 
    'VOS RESSOURCES' as info,
    id,
    titre,
    subject,
    level,
    type,
    LEFT(COALESCE(content, file_name, ''), 50) as apercu
FROM ressources 
ORDER BY created_at DESC;

-- 4️⃣ Créer la fonction simple pour compter
CREATE OR REPLACE FUNCTION get_resource_count()
RETURNS integer AS $$
BEGIN
    RETURN (SELECT COUNT(*)::integer FROM ressources);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5️⃣ Tester la fonction
SELECT 
    'FONCTION TEST' as info,
    get_resource_count() as total_ressources;
