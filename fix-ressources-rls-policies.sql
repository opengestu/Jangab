-- Script pour corriger les politiques RLS de la table ressources pour les admins
-- Exécuter ce script dans l'éditeur SQL de Supabase

-- 1. Activer RLS sur la table ressources si ce n'est pas déjà fait
ALTER TABLE public.ressources ENABLE ROW LEVEL SECURITY;

-- 2. Supprimer les anciennes politiques pour éviter les conflits
DROP POLICY IF EXISTS "Admins can view all resources" ON public.ressources;
DROP POLICY IF EXISTS "Admins can insert resources" ON public.ressources;
DROP POLICY IF EXISTS "Admins can update resources" ON public.ressources;
DROP POLICY IF EXISTS "Admins can delete resources" ON public.ressources;
DROP POLICY IF EXISTS "Public can view resources" ON public.ressources;

-- 3. Créer les nouvelles politiques pour les administrateurs
-- Les admins peuvent voir toutes les ressources
CREATE POLICY "Admins can view all resources" ON public.ressources
    FOR SELECT
    TO authenticated
    USING (
        auth.email() LIKE '%@janglab.admin'
        OR auth.email() = 'ndiayejib@gmail.com'
    );

-- Les admins peuvent insérer des ressources
CREATE POLICY "Admins can insert resources" ON public.ressources
    FOR INSERT
    TO authenticated
    WITH CHECK (
        auth.email() LIKE '%@janglab.admin'
        OR auth.email() = 'ndiayejib@gmail.com'
    );

-- Les admins peuvent modifier des ressources
CREATE POLICY "Admins can update resources" ON public.ressources
    FOR UPDATE
    TO authenticated
    USING (
        auth.email() LIKE '%@janglab.admin'
        OR auth.email() = 'ndiayejib@gmail.com'
    )
    WITH CHECK (
        auth.email() LIKE '%@janglab.admin'
        OR auth.email() = 'ndiayejib@gmail.com'
    );

-- Les admins peuvent supprimer des ressources
CREATE POLICY "Admins can delete resources" ON public.ressources
    FOR DELETE
    TO authenticated
    USING (
        auth.email() LIKE '%@janglab.admin'
        OR auth.email() = 'ndiayejib@gmail.com'
    );

-- 4. Politique pour permettre aux utilisateurs normaux de voir les ressources
CREATE POLICY "Public can view resources" ON public.ressources
    FOR SELECT
    TO authenticated
    USING (true); -- Tous les utilisateurs authentifiés peuvent voir les ressources

-- 5. Vérifier les politiques créées
SELECT schemaname, tablename, policyname, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'ressources';
