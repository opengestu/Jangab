-- Migration simple pour ajouter une colonne catégorie
-- Pour organiser les cours par catégories (ex: Sciences de la vie, Sciences de la terre pour SVT)

-- Ajouter la colonne category à la table ressources
ALTER TABLE public.ressources 
ADD COLUMN IF NOT EXISTS category VARCHAR(100);

-- Ajouter un commentaire pour expliquer la colonne
COMMENT ON COLUMN public.ressources.category IS 'Catégorie du cours (ex: Sciences de la vie, Sciences de la terre pour SVT)';

-- Créer un index pour améliorer les performances de recherche par catégorie
CREATE INDEX IF NOT EXISTS idx_ressources_category ON public.ressources(category);
