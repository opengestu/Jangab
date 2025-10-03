# Guide d'application de la migration Supabase

## � PROBLÈME RÉSOLU

L'erreur de contrainte de clé étrangère était due aux données de test hardcodées dans la migration originale. Une nouvelle version corrigée a été créée.

## �📋 Étapes pour appliquer la migration

### Étape 1 : Appliquer la migration corrigée

**Fichier à utiliser** : `supabase/migrations/20250825000001_add_company_features_fixed.sql`

1. **Aller sur [Supabase Dashboard](https://supabase.com/dashboard)**
2. **Sélectionner votre projet** : `lduexqdbtrvxodwxwuis`
3. **Aller dans "SQL Editor"** (dans la barre latérale)
4. **Créer une nouvelle requête**
5. **Copier-coller le contenu** du fichier `supabase/migrations/20250825000001_add_company_features_fixed.sql`
6. **Exécuter la requête** (bouton "Run")

### Étape 2 : Créer un utilisateur entreprise

1. **S'inscrire/se connecter** dans votre application
2. **Noter votre UUID d'utilisateur** (visible dans l'onglet Authentication de Supabase)

### Étape 3 : Insérer des données de test (optionnel)

1. **Ouvrir le fichier** `supabase/test-data.sql`
2. **Copier-coller dans SQL Editor**
3. **Exécuter** (cela utilisera automatiquement votre UUID d'utilisateur connecté)

## ✅ Vérification après application

Après avoir appliqué la migration, vérifiez que :

1. Les nouvelles tables existent :
   - `company_offers`
   - `company_applications` 
   - `company_collaborations`
   - `company_programs`

2. L'enum `user_role` contient les nouvelles valeurs :
   - `company`
   - `partner`
   - `teacher`
   - `student`

3. La table `profiles` a les nouveaux champs entreprise

## 🔄 SQL de vérification

```sql
-- Vérifier les nouvelles tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'company_%';

-- Vérifier l'enum user_role
SELECT unnest(enum_range(NULL::user_role));

-- Vérifier les nouveaux champs de profiles
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name LIKE 'company_%';
```

## 🚨 En cas de problème

Si une erreur survient :
1. Vérifiez que l'utilisateur a les permissions d'écriture
2. Assurez-vous que la base de données est accessible
3. Contactez l'équipe si des conflits de noms apparaissent

## 📝 Notes importantes

- Cette migration est **réversible** 
- Les données existantes ne sont **pas affectées**
- Toutes les nouvelles tables ont **Row Level Security** activé
- Des **données de test** seront créées pour faciliter le développement
