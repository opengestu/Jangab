# 🔧 RÉSOLUTION DU PROBLÈME RLS - INSERTION RESSOURCES ADMIN

## ❌ **Problème identifié**
```
new row violates row-level security policy for table "ressources"
```

L'administrateur ne peut pas insérer de ressources car les politiques RLS (Row Level Security) de Supabase bloquent l'insertion.

## 🔍 **Cause racine**
- Vous utilisez `localStorage` pour simuler un admin (`admin-session`)
- Mais Supabase RLS ne reconnaît que les utilisateurs authentifiés via `auth.email()`
- Les politiques RLS cherchent un email se terminant par `@janglab.admin`

## ⚡ **SOLUTION RAPIDE (Temporaire)**

### 1. **Désactiver RLS temporairement**
Exécutez dans l'éditeur SQL de Supabase :
```sql
ALTER TABLE public.ressources DISABLE ROW LEVEL SECURITY;
```

### 2. **Tester l'insertion**
Essayez maintenant de créer une ressource dans le dashboard admin.

### 3. **Réactiver RLS**
```sql
ALTER TABLE public.ressources ENABLE ROW LEVEL SECURITY;
```

## 🎯 **SOLUTION DÉFINITIVE**

### Option A : Créer un vrai utilisateur admin

1. **Exécuter le script** `create-real-admin-user.sql`
2. **Se connecter avec** : `ndiayejib@janglab.admin` 
3. **Les politiques RLS fonctionneront** automatiquement

### Option B : Modifier les politiques pour votre email actuel

```sql
-- Politique pour votre email Gmail existant
CREATE POLICY "Current user admin access" ON public.ressources
    FOR ALL
    TO authenticated
    USING (auth.email() = 'ndiayejib@gmail.com')
    WITH CHECK (auth.email() = 'ndiayejib@gmail.com');
```

### Option C : Politique plus permissive (développement)

```sql
-- Accès complet pour tous les utilisateurs authentifiés
CREATE POLICY "Dev full access" ON public.ressources
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
```

## 📋 **ÉTAPES RECOMMANDÉES**

### 1. **Immédiat (pour débloquer)**
```bash
# Exécuter dans Supabase SQL Editor
ALTER TABLE public.ressources DISABLE ROW LEVEL SECURITY;
```

### 2. **Tests et debug**
```bash
# Exécuter le script de debug
cat debug-ressources-rls.sql
```

### 3. **Solution permanente**
```bash
# Choisir l'option A, B ou C ci-dessus
# Puis exécuter fix-ressources-rls-policies.sql
```

## 🔒 **SÉCURITÉ**

- ⚠️ **Ne jamais désactiver RLS en production**
- ✅ **Toujours utiliser des politiques spécifiques**
- 🔑 **Préférer l'authentification réelle vs localStorage**

## 🧪 **TESTS**

Après application de la solution :
```sql
-- Vérifier les politiques
SELECT * FROM pg_policies WHERE tablename = 'ressources';

-- Tester l'insertion
INSERT INTO ressources (titre, subject, level, type) 
VALUES ('Test', 'maths', '6eme', 'text');
```

## 📞 **Support**

Si le problème persiste :
1. Vérifiez que vous êtes connecté à Supabase
2. Confirmez votre email dans `auth.users`
3. Vérifiez les logs de Supabase pour plus de détails

---
*Dernière mise à jour : 3 septembre 2025*
