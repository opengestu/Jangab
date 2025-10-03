-- SOLUTION DE SECOURS - DÉSACTIVER RLS TEMPORAIREMENT
-- Si la solution précédente ne fonctionne pas, exécuter ceci

-- 1. Désactiver complètement RLS sur la table ressources
ALTER TABLE public.ressources DISABLE ROW LEVEL SECURITY;

-- 2. Vérifier que RLS est désactivé
SELECT 
    schemaname,
    tablename,
    rowsecurity,
    CASE 
        WHEN rowsecurity = true THEN '🔒 RLS ACTIVÉ'
        ELSE '🔓 RLS DÉSACTIVÉ'
    END as status
FROM pg_tables 
WHERE tablename = 'ressources';

-- 3. Test d'insertion pour confirmer que ça marche
INSERT INTO public.ressources (
    titre, 
    subject, 
    level, 
    type, 
    content,
    created_at
) VALUES (
    '🧪 Test RLS Désactivé', 
    'svt', 
    '4eme', 
    'text', 
    'Si vous voyez cette ressource, RLS est bien désactivé et les insertions fonctionnent.',
    NOW()
);

-- 4. Compter les ressources pour confirmation
SELECT 
    COUNT(*) as total_ressources,
    '✅ RLS désactivé - insertions fonctionnelles' as message
FROM public.ressources;

-- 5. Optionnel : Supprimer le test
-- DELETE FROM public.ressources WHERE titre = '🧪 Test RLS Désactivé';

-- IMPORTANT : Une fois que vous confirmez que les insertions fonctionnent,
-- vous pouvez réactiver RLS avec :
-- ALTER TABLE public.ressources ENABLE ROW LEVEL SECURITY;
-- Puis exécuter SOLUTION-IMMEDIATE-NDIAYEJIB.sql
