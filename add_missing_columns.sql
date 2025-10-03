-- Script pour ajouter les colonnes manquantes à la table profiles
-- Exécutez ces commandes UNE PAR UNE dans l'éditeur SQL de Supabase
-- IMPORTANT: Sélectionnez "No limit" dans l'interface Supabase

-- 1. Ajouter la colonne first_name
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS first_name TEXT;

-- 2. Ajouter la colonne last_name  
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS last_name TEXT;

-- 3. Ajouter la colonne phone_number
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS phone_number TEXT;

-- 4. Ajouter la colonne gender
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS gender TEXT;

-- 5. Vérifier que les colonnes ont été ajoutées (exécutez cette requête séparément)
SELECT 
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND table_schema = 'public'
AND column_name IN ('first_name', 'last_name', 'phone_number', 'gender')
ORDER BY column_name;

-- 6. Mettre à jour les profils existants (exécutez cette requête séparément après avoir ajouté les colonnes)
UPDATE profiles 
SET 
    first_name = CASE 
        WHEN full_name IS NOT NULL AND trim(full_name) != '' 
        THEN split_part(trim(full_name), ' ', 1)
        ELSE NULL 
    END,
    last_name = CASE 
        WHEN full_name IS NOT NULL AND trim(full_name) != '' AND array_length(string_to_array(trim(full_name), ' '), 1) > 1
        THEN trim(substring(full_name from position(' ' in full_name) + 1))
        ELSE NULL 
    END
WHERE first_name IS NULL OR last_name IS NULL;
