-- Migration pour mettre à jour les valeurs autorisées pour education_year
-- Date: 2025-01-02
-- Ajout des nouveaux niveaux de lycée avec séries

-- S'assurer que la colonne education_year peut accepter les nouvelles valeurs
-- Supprimer toute contrainte CHECK existante si elle existe
DO $$ 
BEGIN
    -- Supprimer les contraintes CHECK sur education_year si elles existent
    IF EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name LIKE '%education_year%' 
        AND table_name = 'student_profiles'
    ) THEN
        ALTER TABLE student_profiles 
        DROP CONSTRAINT IF EXISTS student_profiles_education_year_check;
    END IF;
END $$;

-- Mettre à jour les anciennes valeurs vers les nouvelles valeurs normalisées
UPDATE student_profiles 
SET education_year = 'seconde-s' 
WHERE education_year IN ('seconde', 'Seconde', 'Seconde S');

UPDATE student_profiles 
SET education_year = 'premiere-s2' 
WHERE education_year IN ('première', 'Première', 'Première S2');

UPDATE student_profiles 
SET education_year = 'terminale-s2' 
WHERE education_year IN ('terminale', 'Terminale', 'Terminale S2');

-- Ajouter un commentaire sur la colonne pour documenter les valeurs acceptées
COMMENT ON COLUMN student_profiles.education_year IS 
'Niveau scolaire de l''étudiant. Valeurs attendues: 
Collège: 6ème, 5ème, 4ème, 3ème
Lycée: seconde-s, seconde-l, premiere-s2, premiere-l2, premiere-l-prime, terminale-s2, terminale-l2, terminale-l-prime
Université: licence-1, licence-2, licence-3, master-1, master-2';

-- Créer un index pour améliorer les performances des requêtes filtrées par niveau
CREATE INDEX IF NOT EXISTS idx_student_profiles_education_year 
ON student_profiles(education_year);

CREATE INDEX IF NOT EXISTS idx_student_profiles_education_level 
ON student_profiles(education_level);
