# 📋 Instructions pour corriger les statistiques utilisateurs dans le Dashboard Admin

## 🔍 Problème identifié
Le dashboard admin affiche 0 utilisateurs alors que la table `auth.users` de Supabase contient des utilisateurs réels. 

## 🛠️ Solution mise en place

### 1. Approche hybride avec fonction SQL
J'ai créé une fonction SQL `get_user_stats()` qui permet d'accéder aux vraies données de la table `auth.users` en analysant les métadonnées de rôle.

### 2. Fallback vers les tables de profils
Si la fonction SQL n'est pas disponible, le système utilise les tables `student_profiles`, `teacher_profiles`, et `company_profiles`.

## 📝 Étapes pour appliquer la correction

### Étape 1 : Créer la fonction SQL dans Supabase
1. Connectez-vous à votre **Supabase Dashboard**
2. Allez dans **SQL Editor**
3. Créez une nouvelle requête et collez ce code :

```sql
-- Fonction pour récupérer les statistiques des utilisateurs depuis auth.users
CREATE OR REPLACE FUNCTION get_user_stats()
RETURNS JSON AS $$
DECLARE
  total_users_count INT;
  total_students_count INT;
  total_teachers_count INT;
  total_companies_count INT;
  result JSON;
BEGIN
  -- Compter le total des utilisateurs
  SELECT COUNT(*) INTO total_users_count FROM auth.users;
  
  -- Compter les étudiants (role = 'apprenant', 'student', 'eleve')
  SELECT COUNT(*) INTO total_students_count 
  FROM auth.users 
  WHERE (raw_user_meta_data->>'role') IN ('apprenant', 'student', 'eleve');
  
  -- Compter les enseignants (role = 'enseignant', 'teacher', 'formateur')
  SELECT COUNT(*) INTO total_teachers_count 
  FROM auth.users 
  WHERE (raw_user_meta_data->>'role') IN ('enseignant', 'teacher', 'formateur');
  
  -- Compter les entreprises (role = 'entreprise', 'company', 'partenaire')
  SELECT COUNT(*) INTO total_companies_count 
  FROM auth.users 
  WHERE (raw_user_meta_data->>'role') IN ('entreprise', 'company', 'partenaire');
  
  -- Construire le résultat JSON
  result := json_build_object(
    'total_users', total_users_count,
    'total_students', total_students_count,
    'total_teachers', total_teachers_count,
    'total_companies', total_companies_count
  );
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Donner les permissions appropriées
GRANT EXECUTE ON FUNCTION get_user_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_stats() TO service_role;
```

4. Exécutez la requête (bouton **Run**)

### Étape 2 : Tester la fonction
Dans le SQL Editor, testez la fonction :
```sql
SELECT get_user_stats();
```

Vous devriez voir un résultat comme :
```json
{
  "total_users": 1,
  "total_students": 1,
  "total_teachers": 0,
  "total_companies": 0
}
```

### Étape 3 : Vérifier le dashboard
1. Retournez dans le dashboard admin de votre application
2. Cliquez sur le bouton **🔍 Debug** dans la section "Total Utilisateurs"
3. Ouvrez la console du navigateur (F12) pour voir les logs de debug
4. Rafraîchissez la page pour voir les nouvelles statistiques

## 🔄 Fonctionnement automatique

Une fois la fonction créée :
- ✅ Les statistiques se mettent à jour automatiquement toutes les 30 secondes
- ✅ Le dashboard affiche le vrai nombre d'utilisateurs de `auth.users`
- ✅ Les utilisateurs sont classés selon leur rôle (étudiant/enseignant/entreprise)
- ✅ En cas d'erreur, le système utilise automatiquement les tables de profils comme fallback

## 🐛 Dépannage

Si ça ne fonctionne pas :
1. Vérifiez que la fonction a été créée sans erreur dans Supabase
2. Consultez les logs de la console du navigateur
3. Le bouton "🔍 Debug" vous aidera à identifier le problème
4. Le système utilise automatiquement un fallback vers les tables de profils

## 📊 Résultat attendu

Après application, votre dashboard admin devrait afficher :
- **Total Utilisateurs** : 1 (correspond à Alioune Diarra)
- **Enseignants** : 0 ou 1 (selon le rôle d'Alioune)
- **Entreprises** : 0
- Les statistiques se mettent à jour automatiquement et reflètent la vraie table `auth.users`
