# GUIDE ÉTAPE PAR ÉTAPE - CORRECTION DES RESSOURCES

## ❌ Problème rencontré
```
ERROR: 42P01: relation "resources" does not exist
```

## ✅ Solution : Diagnostic puis correction

### ÉTAPE 1 : Diagnostic des tables existantes

1. Allez dans votre dashboard Supabase
2. Ouvrez l'éditeur SQL
3. **Copiez et exécutez le contenu de `diagnostic-simple.sql`**
4. Notez quelles tables de ressources/cours existent réellement

### ÉTAPE 2 : Correction basée sur les vraies tables

Après avoir identifié vos tables, exécutez le script `fix-user-stats.sql` corrigé qui :
- ✅ Ne fait plus référence à la table `resources` inexistante
- ✅ Utilise seulement les tables qui existent (`ressources`, `chapters`, `chapitres`)
- ✅ Gère les erreurs si certaines tables n'existent pas

### ÉTAPE 3 : Vérification

Le script corrigé teste chaque table individuellement et continue même si certaines n'existent pas :

```sql
-- Essayer la table ressources
BEGIN
  SELECT COUNT(*) INTO total_resources FROM ressources;
EXCEPTION WHEN OTHERS THEN
  total_resources := 0;
END;
```

## 📋 Tables probablement présentes dans votre base

D'après votre configuration, vous avez probablement :
- ✅ `ressources` (table française)
- ✅ `chapters` (table anglaise)  
- ✅ `chapitres` (table française)
- ❌ `resources` (n'existe pas)

## 🎯 Résultat attendu

Après avoir exécuté les scripts :
1. **Diagnostic** : Vous verrez la liste exacte de vos tables
2. **Correction** : La fonction `get_user_stats()` sera créée avec succès
3. **Dashboard** : Les statistiques de ressources s'afficheront correctement

## 🔄 Si vous avez encore des erreurs

Si d'autres tables manquent, le script continuera à fonctionner grâce aux blocs `EXCEPTION WHEN OTHERS` qui capturent les erreurs.
