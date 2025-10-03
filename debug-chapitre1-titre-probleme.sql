-- Analyse complète du problème "Chapitre 1" - Titre incorrect affiché

-- 1. Voir TOUTES les ressources avec "Chapitre 1" dans chapter_title
SELECT 
    id,
    titre,
    chapter_title,
    category,
    level,
    subject,
    created_at
FROM ressources 
WHERE LOWER(chapter_title) = 'chapitre 1'
ORDER BY level, category, created_at;

-- 2. Voir spécifiquement les ressources de catégorie "sciences-terre" avec "Chapitre 1"
SELECT 
    id,
    titre,
    chapter_title,
    category,
    level,
    subject,
    created_at
FROM ressources 
WHERE LOWER(chapter_title) = 'chapitre 1'
  AND category = 'sciences-terre'
ORDER BY level, created_at;

-- 3. Identifier quel est le PREMIER titre récupéré (car le code prend le premier)
SELECT 
    id,
    titre as "Premier titre qui sera affiché",
    chapter_title,
    category,
    level,
    subject
FROM ressources 
WHERE LOWER(chapter_title) = 'chapitre 1'
  AND category = 'sciences-terre'
ORDER BY id ASC -- Le code utilise order('id', { ascending: true })
LIMIT 1;

-- 4. Voir la différence entre ressources 3ème et 4ème pour "Chapitre 1"
SELECT 
    'RESSOURCES 3EME' as groupe,
    id,
    titre,
    chapter_title,
    category,
    level
FROM ressources 
WHERE LOWER(chapter_title) = 'chapitre 1'
  AND category = 'sciences-terre'
  AND level = '3eme'
UNION ALL
SELECT 
    'RESSOURCES 4EME' as groupe,
    id,
    titre,
    chapter_title,
    category,
    level
FROM ressources 
WHERE LOWER(chapter_title) = 'chapitre 1'
  AND category = 'sciences-terre'
  AND level = '4eme'
ORDER BY groupe, id;

-- 5. Vérifier s'il y a vraiment "Le Volcanisme" avec "Chapitre 1"
SELECT 
    id,
    titre,
    chapter_title,
    category,
    level,
    subject
FROM ressources 
WHERE (LOWER(titre) LIKE '%volcanisme%' OR titre = 'Le Volcanisme')
  AND LOWER(chapter_title) = 'chapitre 1'
ORDER BY level, id;

-- 6. Vérifier la "Tectonique des plaques" 
SELECT 
    id,
    titre,
    chapter_title,
    category,
    level,
    subject
FROM ressources 
WHERE LOWER(titre) LIKE '%tectonique%'
  AND LOWER(chapter_title) = 'chapitre 1'
ORDER BY level, id;