-- Migration pour ajouter les champs manquants dans la table profiles
-- Date: 2025-08-26
-- Description: Ajouter le champ gender et autres champs manquants pour compléter le profil utilisateur

-- Ajouter le champ gender si il n'existe pas
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS gender TEXT;

-- Ajouter d'autres champs potentiellement manquants
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS first_name TEXT,
ADD COLUMN IF NOT EXISTS last_name TEXT;

-- Commentaires pour documenter les champs
COMMENT ON COLUMN public.profiles.gender IS 'Genre de l''utilisateur (masculin, féminin, etc.)';
COMMENT ON COLUMN public.profiles.first_name IS 'Prénom de l''utilisateur';
COMMENT ON COLUMN public.profiles.last_name IS 'Nom de famille de l''utilisateur';
