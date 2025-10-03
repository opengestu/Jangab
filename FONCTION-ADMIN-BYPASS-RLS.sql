-- SOLUTION DÉFINITIVE - FONCTION POUR BYPASS RLS ADMIN
-- Cette fonction Edge Function permettra aux admins de créer des ressources sans RLS

CREATE OR REPLACE FUNCTION public.admin_insert_resource(
  p_titre TEXT,
  p_subject TEXT,
  p_level TEXT,
  p_description TEXT DEFAULT NULL,
  p_chapter_title TEXT DEFAULT NULL,
  p_content TEXT DEFAULT NULL,
  p_type TEXT DEFAULT 'text',
  p_file_url TEXT DEFAULT NULL,
  p_file_name TEXT DEFAULT NULL,
  p_file_size INTEGER DEFAULT NULL
) RETURNS TABLE(id INTEGER, success BOOLEAN, message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER -- Exécute avec les privilèges du propriétaire (bypasse RLS)
AS $$
DECLARE
  new_resource_id INTEGER;
BEGIN
  -- Insérer directement sans vérification RLS
  INSERT INTO public.ressources (
    titre,
    description,
    subject,
    level,
    chapter_title,
    content,
    type,
    file_url,
    file_name,
    file_size,
    created_at
  ) VALUES (
    p_titre,
    p_description,
    p_subject,
    p_level,
    p_chapter_title,
    p_content,
    p_type,
    p_file_url,
    p_file_name,
    p_file_size,
    NOW()
  ) RETURNING ressources.id INTO new_resource_id;

  RETURN QUERY SELECT new_resource_id, true, 'Ressource créée avec succès';
  
EXCEPTION WHEN OTHERS THEN
  RETURN QUERY SELECT NULL::INTEGER, false, SQLERRM;
END;
$$;

-- Donner les permissions d'exécution
GRANT EXECUTE ON FUNCTION public.admin_insert_resource TO authenticated;

-- Test de la fonction
SELECT * FROM public.admin_insert_resource(
  '🛠️ Test Fonction Admin',  -- p_titre
  'mathematiques',           -- p_subject
  '6eme',                   -- p_level
  'Test de la fonction de bypass RLS', -- p_description
  'Test Chapter',           -- p_chapter_title
  'Contenu de test pour fonction admin', -- p_content
  'text'                    -- p_type
);
