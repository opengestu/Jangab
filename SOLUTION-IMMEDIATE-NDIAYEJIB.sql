-- SOLUTION IMMÉDIATE POUR NDIAYEJIB
-- Exécuter ce script dans l'éditeur SQL de Supabase MAINTENANT

-- 1. Supprimer TOUTES les politiques existantes
DROP POLICY IF EXISTS "Admins can view all resources" ON public.ressources;
DROP POLICY IF EXISTS "Admins can insert resources" ON public.ressources;
DROP POLICY IF EXISTS "Admins can update resources" ON public.ressources;
DROP POLICY IF EXISTS "Admins can delete resources" ON public.ressources;
DROP POLICY IF EXISTS "Public can view resources" ON public.ressources;
DROP POLICY IF EXISTS "Real admin can manage resources" ON public.ressources;
DROP POLICY IF EXISTS "Users can view resources" ON public.ressources;
DROP POLICY IF EXISTS "Temporary admin policy" ON public.ressources;
DROP POLICY IF EXISTS "Current user admin access" ON public.ressources;
DROP POLICY IF EXISTS "Gmail admin access" ON public.ressources;
DROP POLICY IF EXISTS "Dev full access" ON public.ressources;

-- 2. Vérifier votre email actuel
SELECT 
    auth.uid() as user_id,
    auth.email() as user_email,
    'Votre email actuel pour les politiques RLS' as note;

-- 3. Créer UNE politique simple qui fonctionne avec VOTRE email exact
CREATE POLICY "ndiayejib_full_access" ON public.ressources
    FOR ALL
    TO authenticated
    USING (
        auth.email() = 'ndiayejib@gmail.com'
        OR auth.email() ILIKE '%ndiayejib%'
        OR auth.email() ILIKE '%admin%'
    )
    WITH CHECK (
        auth.email() = 'ndiayejib@gmail.com'
        OR auth.email() ILIKE '%ndiayejib%'
        OR auth.email() ILIKE '%admin%'
    );

-- 4. Politique pour les autres utilisateurs (lecture seule)
CREATE POLICY "other_users_read_only" ON public.ressources
    FOR SELECT
    TO authenticated
    USING (true);

-- 5. Vérifier que les politiques sont actives
SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'ressources'
ORDER BY policyname;

-- 6. Test final de votre accès
SELECT 
    CASE 
        WHEN auth.email() = 'ndiayejib@gmail.com' THEN '✅ ACCÈS ADMIN CONFIRMÉ'
        WHEN auth.email() ILIKE '%ndiayejib%' THEN '✅ ACCÈS ADMIN CONFIRMÉ (pattern)'
        WHEN auth.email() ILIKE '%admin%' THEN '✅ ACCÈS ADMIN CONFIRMÉ (admin)'
        ELSE '❌ PAS D''ACCÈS ADMIN'
    END as status,
    auth.email() as votre_email;
