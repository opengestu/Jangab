-- Debug rapide pour voir pourquoi aucune ressource ne s'affiche

-- 1. Voir toutes les ressources avec leurs niveaux exacts
SELECT 
    id,
    titre,
    level,
    category,
    chapter_title,
    subject
FROM ressources 
ORDER BY level, category, chapter_title;

-- 2. Voir les valeurs exactes des niveaux (pour détecter espaces, accents, etc.)
SELECT DISTINCT
    level,
    LENGTH(level) as longueur,
    ASCII(level) as code_ascii_premier_char,
    category
FROM ressources 
WHERE level IS NOT NULL
ORDER BY level;

-- 3. Test avec un utilisateur de 3ème - voir ce qui devrait matcher
SELECT 
    id,
    titre,
    level,
    category,
    chapter_title
FROM ressources 
WHERE level = '3eme'
   OR LOWER(level) = '3eme'
   OR level LIKE '%3eme%'
ORDER BY category;

-- 4. Test avec un utilisateur de 4ème
SELECT 
    id,
    titre, 
    level,
    category,
    chapter_title
FROM ressources 
WHERE level = '4eme'
   OR LOWER(level) = '4eme' 
   OR level LIKE '%4eme%'
ORDER BY category;