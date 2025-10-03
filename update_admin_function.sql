-- Mettre à jour la fonction admin_create_resource pour supporter les catégories
CREATE OR REPLACE FUNCTION public.admin_create_resource(
  p_titre TEXT,
  p_subject TEXT,
  p_level TEXT,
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
  p_chapitre_id INTEGER DEFAULT NULL,
  p_category TEXT DEFAULT NULL -- Nouveau paramètre pour la catégorie
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_id INTEGER;
  result JSON;
BEGIN
  -- Fonction utilisée uniquement par les admins pour créer des ressources
  -- Bypasse RLS car SECURITY DEFINER avec privilèges de postgres/service_role
  
  INSERT INTO public.ressources (
    titre, 
    subject, 
    level, 
    type, 
    description, 
    content, 
    file_url, 
    file_name, 
    file_size, 
    file_type, 
    enseignant_id, 
    is_public, 
    chapter_title, 
    chapitre_id,
    category
  ) VALUES (
    p_titre, 
    p_subject, 
    p_level, 
    p_type, 
    p_description, 
    p_content, 
    p_file_url, 
    p_file_name, 
    p_file_size, 
    p_file_type, 
    p_enseignant_id, 
    p_is_public, 
    p_chapter_title, 
    p_chapitre_id,
    p_category
  ) RETURNING id INTO new_id;
  
  result := json_build_object(
    'success', true,
    'id', new_id::text,
    'message', 'Ressource créée avec succès'
  );
  
  RETURN result;
  
EXCEPTION WHEN OTHERS THEN
  result := json_build_object(
    'success', false,
    'error', SQLERRM,
    'message', 'Erreur lors de la création de la ressource'
  );
  
  RETURN result;
END;
$$;
