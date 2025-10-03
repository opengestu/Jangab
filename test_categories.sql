-- Script de test pour vérifier que les catégories fonctionnent

-- 1. Vérifier que la colonne category existe
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'ressources' AND column_name = 'category';

-- 2. Insérer un cours de test avec catégorie
INSERT INTO public.ressources (
    titre, 
    subject, 
    level, 
    type, 
    description, 
    category,
    created_at
) VALUES (
    'Test - La cellule vivante',
    'svt',
    '6eme',
    'text',
    'Cours de test sur la biologie cellulaire',
    'sciences-vie',
    NOW()
);

-- 3. Insérer un autre cours de test avec une catégorie différente
INSERT INTO public.ressources (
    titre, 
    subject, 
    level, 
    type, 
    description, 
    category,
    created_at
) VALUES (
    'Test - Les volcans',
    'svt',
    '4eme',
    'text',
    'Cours de test sur le volcanisme',
    'sciences-terre',
    NOW()
);

-- 4. Vérifier que les cours sont bien créés avec leurs catégories
SELECT id, titre, subject, category, level, created_at 
FROM public.ressources 
WHERE subject = 'svt' AND category IS NOT NULL
ORDER BY created_at DESC;

-- 5. Tester la recherche par catégorie
SELECT titre, category, level 
FROM public.ressources 
WHERE category = 'sciences-vie';

SELECT titre, category, level 
FROM public.ressources 
WHERE category = 'sciences-terre';
