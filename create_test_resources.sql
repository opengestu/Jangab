-- Script de test pour créer des ressources avec catégories et vérifier l'affichage

-- Supprimer les anciens tests s'ils existent
DELETE FROM public.ressources WHERE titre LIKE 'Test -%';

-- Insérer des ressources de test pour SVT avec différentes catégories
INSERT INTO public.ressources (
    titre, 
    subject, 
    level, 
    type, 
    description, 
    category,
    content,
    created_at
) VALUES 
-- Sciences de la vie
(
    'Test - La cellule et ses organites',
    'svt',
    '6eme',
    'text',
    'Découverte de la structure cellulaire et du rôle des organites',
    'sciences-vie',
    '<h1>La cellule</h1><p>La cellule est l''unité de base du vivant...</p>',
    NOW()
),
(
    'Test - L''hérédité et la génétique',
    'svt',
    'terminale',
    'text',
    'Comprendre les lois de Mendel et la transmission des caractères',
    'sciences-vie',
    '<h1>Génétique</h1><p>L''hérédité suit des lois précises découvertes par Mendel...</p>',
    NOW()
),
(
    'Test - Les écosystèmes',
    'svt',
    'seconde',
    'video',
    'Étude des interactions entre les êtres vivants et leur environnement',
    'sciences-vie',
    'Contenu vidéo sur les écosystèmes...',
    NOW()
),

-- Sciences de la terre
(
    'Test - Formation des roches',
    'svt',
    '4eme',
    'text',
    'Les différents types de roches et leur formation',
    'sciences-terre',
    '<h1>Géologie</h1><p>Les roches se forment par différents processus...</p>',
    NOW()
),
(
    'Test - Le volcanisme',
    'svt',
    '4eme',
    'text',
    'Comprendre les mécanismes du volcanisme',
    'sciences-terre',
    '<h1>Volcans</h1><p>Les volcans sont des ouvertures dans la croûte terrestre...</p>',
    NOW()
),
(
    'Test - Les séismes',
    'svt',
    '4eme',
    'exercise',
    'Exercices sur la tectonique des plaques et les tremblements de terre',
    'sciences-terre',
    'Exercices pratiques sur les séismes...',
    NOW()
),

-- SVT sans catégorie (pour tester l'affichage)
(
    'Test - Cours général SVT',
    'svt',
    '5eme',
    'text',
    'Cours général de SVT sans catégorie spécifique',
    NULL,
    '<h1>SVT général</h1><p>Cours sans catégorie...</p>',
    NOW()
),

-- Autres matières pour comparaison
(
    'Test - Mathématiques',
    'mathematiques',
    '3eme',
    'text',
    'Cours de mathématiques',
    NULL,
    '<h1>Maths</h1><p>Cours de mathématiques...</p>',
    NOW()
);

-- Vérifier que les ressources ont été créées avec les bonnes catégories
SELECT 
    id,
    titre,
    subject,
    category,
    level,
    type,
    created_at
FROM public.ressources 
WHERE titre LIKE 'Test -%'
ORDER BY subject, category, created_at;

-- Compter les ressources par catégorie
SELECT 
    subject,
    category,
    COUNT(*) as nombre_ressources
FROM public.ressources 
WHERE titre LIKE 'Test -%'
GROUP BY subject, category
ORDER BY subject, category;
