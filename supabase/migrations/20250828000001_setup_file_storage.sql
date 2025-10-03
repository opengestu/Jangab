-- Migration pour configurer le stockage de fichiers dans Supabase Storage

-- Créer le bucket pour les fichiers de cours
INSERT INTO storage.buckets (id, name, public) 
VALUES ('course-files', 'course-files', true)
ON CONFLICT (id) DO NOTHING;

-- Politique pour permettre aux administrateurs d'uploader des fichiers
CREATE POLICY "Admins can upload course files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'course-files' 
  AND EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.uid() = id 
    AND email LIKE '%@janglab.admin'
  )
);

-- Politique pour permettre à tous de voir les fichiers de cours
CREATE POLICY "Everyone can view course files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'course-files');

-- Politique pour permettre aux administrateurs de supprimer des fichiers
CREATE POLICY "Admins can delete course files" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'course-files' 
  AND EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.uid() = id 
    AND email LIKE '%@janglab.admin'
  )
);
