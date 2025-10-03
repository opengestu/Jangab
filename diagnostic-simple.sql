-- Script de diagnostic simplifié pour identifier les tables existantes
-- Exécutez d'abord ce script pour voir quelles tables vous avez

-- 1. Lister toutes les tables de votre schéma public
SELECT 
  table_name,
  table_type
FROM information_schema.tables 
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- 2. Vérifier spécifiquement les tables liées aux ressources/cours
SELECT 
  table_name
FROM information_schema.tables 
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
  AND (
    table_name LIKE '%ressource%' 
    OR table_name LIKE '%resource%'
    OR table_name LIKE '%cours%'
    OR table_name LIKE '%chapter%'
    OR table_name LIKE '%chapitre%'
    OR table_name LIKE '%content%'
    OR table_name LIKE '%material%'
  )
ORDER BY table_name;

-- 3. Vérifier les tables de profils utilisateurs
SELECT 
  table_name
FROM information_schema.tables 
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
  AND (
    table_name LIKE '%profile%'
    OR table_name LIKE '%user%'
    OR table_name LIKE '%student%'
    OR table_name LIKE '%teacher%'
    OR table_name LIKE '%company%'
  )
ORDER BY table_name;
