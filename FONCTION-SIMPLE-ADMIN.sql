-- VERSION SIMPLIFIÉE DE LA FONCTION ADMIN (Optionnelle)
-- Si vous voulez utiliser la fonction RPC plus tard

-- Version simplifiée sans types de retour complexes
CREATE OR REPLACE FUNCTION public.simple_admin_insert(
  titre_param TEXT,
  subject_param TEXT,
  level_param TEXT,
  description_param TEXT DEFAULT NULL,
  chapter_param TEXT DEFAULT NULL,
  content_param TEXT DEFAULT NULL,
  type_param TEXT DEFAULT 'text'
) RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_id INTEGER;
BEGIN
  INSERT INTO public.ressources (
    titre, subject, level, description, 
    chapter_title, content, type, created_at
  ) VALUES (
    titre_param, subject_param, level_param, description_param,
    chapter_param, content_param, type_param, NOW()
  ) RETURNING id INTO new_id;
  
  RETURN new_id;
END;
$$;

-- Donner les permissions
GRANT EXECUTE ON FUNCTION public.simple_admin_insert TO authenticated;

-- Test simple
SELECT public.simple_admin_insert(
  'Test Simple Function',
  'mathematiques', 
  '6eme',
  'Description test'
) as new_resource_id;
