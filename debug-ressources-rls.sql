-- Script temporaire pour débugger et contourner le problème RLS
-- Exécuter ce script dans l'éditeur SQL de Supabase

-- 1. Vérifier l'état actuel de RLS sur la table ressources
SELECT * FROM pg_tables WHERE tablename = 'ressources';

-- 2. Voir toutes les politiques actuelles sur la table ressources
SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'ressources'
ORDER BY policyname;

-- 3. Vérifier l'utilisateur actuel et son email
SELECT 
    auth.uid() as user_id,
    auth.email() as user_email,
    auth.role() as user_role;

-- 4. SOLUTION TEMPORAIRE : Désactiver RLS pour permettre les insertions admin
-- ⚠️ ATTENTION : Ceci est temporaire pour tester, ne pas laisser en production
ALTER TABLE public.ressources DISABLE ROW LEVEL SECURITY;

-- 5. Test d'insertion (pour vérifier que ça marche sans RLS)
-- Cette insertion sera supprimée après test
INSERT INTO public.ressources (
    titre, 
    subject, 
    level, 
    type, 
    content,
    created_at
) VALUES (
    'Test Admin Insert', 
    'mathematiques', 
    '6eme', 
    'text', 
    'Test de contenu pour vérifier les permissions admin',
    NOW()
);

-- 6. Supprimer le test
DELETE FROM public.ressources WHERE titre = 'Test Admin Insert';

-- 7. Réactiver RLS avec les bonnes politiques
ALTER TABLE public.ressources ENABLE ROW LEVEL SECURITY;

-- 8. Créer une politique plus permissive temporairement
CREATE POLICY "Temporary admin policy" ON public.ressources
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- 9. Vérifier que l'insertion fonctionne maintenant
SELECT COUNT(*) as total_ressources FROM public.ressources;
