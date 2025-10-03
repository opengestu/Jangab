-- Requête spécifique pour diagnostiquer le problème "Chapitre 1" -> "Le Volcanisme"

-- 1. Voir toutes les ressources avec "Chapitre 1" ou "chapitre 1"
SELECT 
    id,
    titre,
    chapter_title,
    category,
    level,
    subject,
    type
FROM ressources 
WHERE LOWER(chapter_title) LIKE '%chapitre 1%'
ORDER BY level, category, id;

-- 2. Voir toutes les ressources qui mentionnent "volcanisme" 
SELECT 
    id,
    titre,
    chapter_title,
    category,
    level,
    subject,
    type
FROM ressources 
WHERE LOWER(titre) LIKE '%volcanisme%' 
   OR LOWER(chapter_title) LIKE '%volcanisme%'
   OR LOWER(description) LIKE '%volcanisme%'
ORDER BY level, category, id;

-- 3. Voir la distribution des chapter_title par niveau et catégorie
SELECT 
    level,
    category,
    chapter_title,
    COUNT(*) as nombre_ressources,
    STRING_AGG(titre, ' | ') as titres
FROM ressources 
WHERE chapter_title IS NOT NULL
GROUP BY level, category, chapter_title
ORDER BY level, category, chapter_title;

-- 4. Identifier le problème spécifique : mapping automatique
SELECT 
    'Ressources 3eme' as type,
    level,
    category, 
    chapter_title,
    titre
FROM ressources 
WHERE level = '3eme'
UNION ALL
SELECT 
    'Ressources 4eme avec Chapitre 1' as type,
    level,
    category,
    chapter_title, 
    titre
FROM ressources 
WHERE level = '4eme' AND LOWER(chapter_title) LIKE '%chapitre 1%'
ORDER BY type, level, category;