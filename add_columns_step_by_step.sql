-- Étape 1: Ajouter first_name
-- Copiez et exécutez cette ligne seule avec "No limit"
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS first_name TEXT;

-- Étape 2: Ajouter last_name  
-- Copiez et exécutez cette ligne seule avec "No limit"
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_name TEXT;

-- Étape 3: Ajouter phone_number
-- Copiez et exécutez cette ligne seule avec "No limit"
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone_number TEXT;

-- Étape 4: Ajouter gender
-- Copiez et exécutez cette ligne seule avec "No limit"
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS gender TEXT;

-- Étape 5: Vérifier les colonnes ajoutées
-- Copiez et exécutez cette requête avec "No limit"
SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'profiles' AND column_name IN ('first_name', 'last_name', 'phone_number', 'gender');
