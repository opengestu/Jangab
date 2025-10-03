-- CRÉATION DE LA FONCTION admin_create_resource AVEC SUPPORT DES CATÉGORIES
-- Exécutez ce script dans Supabase SQL Editor

CREATE OR REPLACE FUNCTION public.admin_create_resource(
    p_category text DEFAULT NULL,
    p_chapitre_id uuid DEFAULT NULL,
    p_chapter_title text DEFAULT NULL,
    p_content text DEFAULT NULL,
    p_description text DEFAULT NULL,
    p_enseignant_id uuid DEFAULT NULL,
    p_file_name text DEFAULT NULL,
    p_file_size integer DEFAULT NULL,
    p_file_type text DEFAULT NULL,
    p_file_url text DEFAULT NULL,
    p_is_public boolean DEFAULT true,
    p_level text DEFAULT NULL,
    p_subject text DEFAULT NULL,
    p_titre text DEFAULT NULL,
    p_type text DEFAULT 'text'
)
-- ...le reste du code ne change pas...
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_resource_id integer;
    result json;
BEGIN
    -- Vérifier que la table ressources existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ressources' AND table_schema = 'public') THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Table ressources not found'
        );
    END IF;

    -- Insérer la nouvelle ressource
    INSERT INTO public.ressources (
        category,
        chapitre_id,
        chapter_title,
        content,
        description,
        enseignant_id,
        file_name,
        file_size,
        file_type,
        file_url,
        is_public,
        level,
        subject,
        titre,
        type,
        created_at,
        updated_at
    )
    VALUES (
        p_category,
        p_chapitre_id,
        p_chapter_title,
        p_content,
        p_description,
        p_enseignant_id,
        p_file_name,
        p_file_size,
        p_file_type,
        p_file_url,
        p_is_public,
        p_level,
        p_subject,
        p_titre,
        p_type,
        NOW(),
        NOW()
    )
    RETURNING id INTO new_resource_id;

    -- Construire la réponse de succès
    result := json_build_object(
        'success', true,
        'resource_id', new_resource_id,
        'message', 'Resource created successfully'
    );

    RETURN result;

EXCEPTION
    WHEN OTHERS THEN
        -- En cas d'erreur, retourner les détails
        RETURN json_build_object(
            'success', false,
            'error', SQLERRM,
            'detail', SQLSTATE
        );
END;
$$;

-- Accorder les permissions nécessaires
GRANT EXECUTE ON FUNCTION public.admin_create_resource TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_resource TO anon;

-- Test de la fonction
SELECT 'TEST DE LA FONCTION admin_create_resource' as info;
SELECT public.admin_create_resource(
    p_titre := 'Test Resource',
    p_subject := 'SVT',
    p_level := '4eme',
    p_type := 'text',
    p_content := 'Contenu de test',
    p_category := 'sciences-vie',
    p_description := 'Description de test'
);
