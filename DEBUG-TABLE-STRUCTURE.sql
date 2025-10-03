-- VÉRIFIER LA STRUCTURE DE LA TABLE RESSOURCES
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default,
    character_maximum_length
FROM information_schema.columns 
WHERE table_name = 'ressources' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- VÉRIFIER LES CONTRAINTES
SELECT 
    tc.constraint_name, 
    tc.constraint_type, 
    kcu.column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu 
    ON tc.constraint_name = kcu.constraint_name
WHERE tc.table_name = 'ressources'
AND tc.table_schema = 'public';

-- VÉRIFIER LA DÉFINITION COMPLÈTE DE LA TABLE
SELECT pg_get_tabledef('public.ressources'::regclass);
