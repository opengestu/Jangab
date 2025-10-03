# Correction du problème d'inscription - Niveaux de lycée

## Problème

L'inscription échouait avec l'erreur "Database error saving new user" lors de la sélection des nouveaux niveaux de lycée (Seconde S, Première L', etc.).

## Cause

Les nouvelles valeurs avec espaces et caractères spéciaux n'étaient pas compatibles avec la base de données Supabase.

## Solution

### 1. Valeurs normalisées

Les niveaux sont maintenant stockés avec des valeurs normalisées :

**Collège** (inchangé) :

- `6ème`, `5ème`, `4ème`, `3ème`

**Lycée** (nouveau format) :

- `seconde-s` → affiché comme "Seconde S"
- `seconde-l` → affiché comme "Seconde L"
- `premiere-s2` → affiché comme "Première S2"
- `premiere-l2` → affiché comme "Première L2"
- `premiere-l-prime` → affiché comme "Première L'"
- `terminale-s2` → affiché comme "Terminale S2"
- `terminale-l2` → affiché comme "Terminale L2"
- `terminale-l-prime` → affiché comme "Terminale L'"

**Université** (inchangé) :

- `licence-1`, `licence-2`, `licence-3`, `master-1`, `master-2`

### 2. Fichiers modifiés

- `src/hooks/useRegisterForm.ts` : Valeurs normalisées pour l'inscription
- `src/pages/Settings.tsx` : Valeurs normalisées pour les paramètres + fonction `getYearLabel()`
- `src/components/auth/RegisterForm.tsx` : Ajout de `getYearLabel()` pour l'affichage
- `src/pages/AdminDashboard.tsx` : Valeurs normalisées pour la création de ressources
- `supabase/migrations/20250102000000_update_education_year_values.sql` : Migration SQL

### 3. Migration base de données

La migration SQL fait :

- Supprime les contraintes CHECK obsolètes
- Met à jour les anciennes valeurs vers les nouvelles
- Ajoute un commentaire documentant les valeurs acceptées
- Crée des index pour améliorer les performances

### 4. Application de la migration

**Option A - Via Supabase Dashboard :**

1. Aller sur <https://supabase.com/dashboard>
2. Ouvrir votre projet
3. Aller dans "SQL Editor"
4. Copier-coller le contenu de `supabase/migrations/20250102000000_update_education_year_values.sql`
5. Exécuter

**Option B - Via CLI :**

```bash
supabase db push
```

## Test

Après application de la migration, l'inscription devrait fonctionner correctement avec tous les nouveaux niveaux de lycée.
