-- Script de vérification de la structure des chapitres dans Supabase
-- Ce script aide à diagnostiquer l'organisation des chapitres par catégorie et niveau

-- 1. Vérifier la structure de la table ressources (remplace \d ressources)
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'ressources' 
ORDER BY ordinal_position;

-- 2. Analyser les chapitres existants avec leurs catégories et niveaux
SELECT 
    chapter_title,
    category,
    level,
    COUNT(*) as nombre_ressources,
    STRING_AGG(DISTINCT titre, ' | ') as exemples_titres
FROM ressources 
WHERE chapter_title IS NOT NULL 
GROUP BY chapter_title, category, level
ORDER BY category, level, chapter_title;

-- 3. Voir tous les chapitres uniques avec leurs informations
SELECT DISTINCT
    chapter_title as "Titre du Chapitre",
    category as "Catégorie", 
    level as "Niveau",
    subject as "Matière"
FROM ressources 
WHERE chapter_title IS NOT NULL
ORDER BY category, level, chapter_title;

-- 4. Compter les ressources par combinaison catégorie/niveau/chapitre
SELECT 
    category as "Catégorie",
    level as "Niveau", 
    chapter_title as "Chapitre",
    COUNT(*) as "Nombre de ressources"
FROM ressources 
WHERE chapter_title IS NOT NULL
GROUP BY category, level, chapter_title
ORDER BY category, level, chapter_title;

-- 5. Identifier les chapitres sans catégorie ou niveau
SELECT 
    id,
    titre,
    chapter_title,
    category,
    level,
    subject
FROM ressources 
WHERE chapter_title IS NOT NULL 
    AND (category IS NULL OR level IS NULL)
ORDER BY chapter_title;

-- 6. Vérifier s'il y a des doublons de chapitres dans différentes catégories
SELECT 
    chapter_title as "Nom du Chapitre",
    COUNT(DISTINCT category) as "Nombre de catégories",
    COUNT(DISTINCT level) as "Nombre de niveaux",
    STRING_AGG(DISTINCT category, ', ') as "Catégories",
    STRING_AGG(DISTINCT level, ', ') as "Niveaux"
FROM ressources 
WHERE chapter_title IS NOT NULL
GROUP BY chapter_title
HAVING COUNT(DISTINCT category) > 1 OR COUNT(DISTINCT level) > 1
ORDER BY chapter_title;

-- 7. Exemple de données pour tester - voir le contenu de quelques ressources
SELECT 
    id,
    titre,
    subject,
    category,
    level,
    chapter_title,
    type
FROM ressources 
WHERE chapter_title IS NOT NULL
LIMIT 10;

-- 8. Vérifier les valeurs distinctes des champs importants
SELECT 'Categories' as field_type, category as value, COUNT(*) as count
FROM ressources 
WHERE category IS NOT NULL
GROUP BY category
UNION ALL
SELECT 'Levels' as field_type, level as value, COUNT(*) as count  
FROM ressources
WHERE level IS NOT NULL
GROUP BY level
UNION ALL
SELECT 'Subjects' as field_type, subject as value, COUNT(*) as count
FROM ressources 
WHERE subject IS NOT NULL  
GROUP BY subject
ORDER BY field_type, value;