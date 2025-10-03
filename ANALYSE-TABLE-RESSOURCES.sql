-- SCRIPT SIMPLE POUR VOIR TOUTES LES COLONNES DE LA TABLE RESSOURCES

-- Voir toutes les colonnes de la table ressources
SELECT 
    column_name as "Nom de la colonne",
    data_type as "Type"
FROM information_schema.columns 
WHERE table_name = 'ressources' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Compter le nombre total de colonnes
SELECT COUNT(*) as "Nombre total de colonnes" 
FROM information_schema.columns 
WHERE table_name = 'ressources' 
AND table_schema = 'public';
