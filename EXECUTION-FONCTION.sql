-- EXÉCUTER CETTE FONCTION DANS LE SQL EDITOR DE SUPABASE DASHBOARD

-- 0. Nettoyer d'éventuelles anciennes versions (surcharges) de la fonction
DO $$
DECLARE r RECORD;
BEGIN
    FOR r IN (
        SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public' AND p.proname = 'admin_create_resource'
    ) LOOP
        EXECUTE format('DROP FUNCTION IF EXISTS %I.%I(%s);', r.nspname, r.proname, r.args);
    END LOOP;
END $$;

-- 1. Créer la fonction (si pas déjà fait)
CREATE OR REPLACE FUNCTION admin_create_resource(
    -- Obligatoires
    p_titre TEXT,
    p_subject TEXT,
    p_level TEXT,
    -- Optionnels (tous ont une valeur par défaut)
    p_type TEXT DEFAULT 'text',
    p_description TEXT DEFAULT NULL,
    p_content TEXT DEFAULT NULL,
    p_file_url TEXT DEFAULT NULL,
    p_file_name TEXT DEFAULT NULL,
    p_file_size INTEGER DEFAULT NULL,
    p_file_type TEXT DEFAULT NULL,
    p_enseignant_id UUID DEFAULT NULL,
    p_is_public BOOLEAN DEFAULT TRUE,
    p_chapter_title TEXT DEFAULT NULL,
    p_chapitre_id UUID DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    new_id INTEGER;
    result JSON;
BEGIN
    -- Insérer la ressource avec tous les champs nécessaires
    INSERT INTO ressources (
        titre,
        description,
        subject,
        level,
        type,
        content,
        file_url,
        file_name,
        file_size,
        file_type,
        enseignant_id,
        created_at,
        is_public,
        chapter_title,
        chapitre_id
    ) VALUES (
        p_titre,
        p_description,
        p_subject,
        p_level,
        p_type,
        p_content,
        p_file_url,
        p_file_name,
        p_file_size,
    p_file_type,
        p_enseignant_id,
        NOW(),
        p_is_public,
        p_chapter_title,
        p_chapitre_id
    ) RETURNING id INTO new_id;
    
    -- Retourner le succès
    result := json_build_object(
        'success', true,
        'id', new_id,
        'message', 'Ressource créée avec succès'
    );
    
    RETURN result;
    
EXCEPTION WHEN OTHERS THEN
    -- Retourner l'erreur
    result := json_build_object(
        'success', false,
        'error', SQLERRM,
        'message', 'Erreur lors de la création'
    );
    
    RETURN result;
END;
$$;

-- 2. Tester la fonction immédiatement
SELECT admin_create_resource(
    p_titre          => 'Test Fonction SQL',
    p_subject        => 'svt',
    p_level          => '4eme',
    p_type           => 'text',
    p_description    => 'Description du test',
    p_content        => '<p>Contenu du cours</p>',
    p_file_url       => NULL::text,
    p_file_name      => NULL::text,
    p_file_size      => NULL::integer,
    p_file_type      => NULL::text,
    p_enseignant_id  => NULL::uuid,
    p_is_public      => TRUE,
    p_chapter_title  => 'Chapitre Test',
    p_chapitre_id    => NULL::uuid
);

-- -- 3. Vérifier que la ressource a été créée
-- SELECT * FROM ressources WHERE titre = 'Test Fonction SQL';
