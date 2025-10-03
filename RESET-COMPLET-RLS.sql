-- REDÉMARRAGE COMPLET DE RLS - RESET TOTAL
-- Si la solution permissive ne marche pas, utilisez celle-ci

-- 1. DÉSACTIVER RLS complètement
ALTER TABLE public.ressources DISABLE ROW LEVEL SECURITY;

-- 2. Supprimer TOUTES les politiques (même celles cachées)
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN 
        SELECT policyname FROM pg_policies WHERE tablename = 'ressources'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.ressources', policy_record.policyname);
    END LOOP;
END $$;

-- 3. Vérifier qu'il n'y a plus aucune politique
SELECT 
    COUNT(*) as policies_count,
    CASE 
        WHEN COUNT(*) = 0 THEN '✅ Toutes les politiques supprimées'
        ELSE '⚠️ Il reste des politiques'
    END as status
FROM pg_policies 
WHERE tablename = 'ressources';

-- 4. Test d'insertion sans RLS
INSERT INTO public.ressources (
    titre, 
    subject, 
    level, 
    type, 
    content,
    created_at
) VALUES (
    '🔓 Test Sans RLS', 
    'mathematiques', 
    '5eme', 
    'text', 
    'Cette insertion fonctionne sans RLS.',
    NOW()
);

-- 5. RÉACTIVER RLS avec une politique ultra-simple
ALTER TABLE public.ressources ENABLE ROW LEVEL SECURITY;

-- 6. Créer la politique la plus simple possible
CREATE POLICY "simple_auth_policy" ON public.ressources
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- 7. Test d'insertion avec RLS réactivé
INSERT INTO public.ressources (
    titre, 
    subject, 
    level, 
    type, 
    content,
    created_at
) VALUES (
    '🔒 Test Avec RLS Simple', 
    'histoire', 
    '3eme', 
    'text', 
    'Cette insertion fonctionne avec RLS et politique simple.',
    NOW()
);

-- 8. Vérification finale
SELECT 
    COUNT(*) as total_ressources,
    MAX(CASE WHEN titre LIKE '%Test Avec RLS Simple%' THEN '🎉 RLS FONCTIONNE' ELSE '' END) as rls_status,
    MAX(CASE WHEN titre LIKE '%Test Sans RLS%' THEN '✅ Base fonctionnelle' ELSE '' END) as base_status
FROM public.ressources;

-- 9. Nettoyer les tests (optionnel)
-- DELETE FROM public.ressources WHERE titre LIKE '%Test%';

-- 10. Résumé final
SELECT 
    'RÉSUMÉ FINAL' as section,
    (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'ressources') as policies_actives,
    (SELECT rowsecurity FROM pg_tables WHERE tablename = 'ressources') as rls_enabled;
