# 🚀 Edge Functions Supabase - Génération d'Illustrations

## Vue d'ensemble

Cette implémentation utilise les **Edge Functions Supabase** pour sécuriser et optimiser la génération d'illustrations avec Napkin.ai.

## Avantages des Edge Functions

✅ **Sécurité** - Clé API Napkin.ai côté serveur  
✅ **Performance** - Exécution proche des utilisateurs  
✅ **Scalabilité** - Auto-scaling automatique  
✅ **Monitoring** - Logs et métriques intégrés  
✅ **Timeout handling** - Gestion robuste des erreurs  

## Architecture

```
Client (React) 
    ↓ 
Supabase Edge Function 
    ↓ 
Napkin.ai API 
    ↓ 
Sauvegarde automatique en base
```

## Structure des fichiers

```
supabase/
└── functions/
    └── generate-illustration/
        └── index.ts           # Edge Function principale
```

## Configuration requise

### 1. Variables d'environnement Supabase

Dans votre **Dashboard Supabase** → **Edge Functions** → **Settings** :

```bash
NAPKIN_API_KEY=your_napkin_ai_api_key
SUPABASE_URL=your_supabase_url  
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 2. Permissions requises

L'Edge Function utilise la **Service Role Key** pour :
- Lire/écrire dans la table `ressources`
- Bypasser les politiques RLS si nécessaire

## Déploiement

### Prérequis
```bash
npm install -g supabase
```

### Commandes
```bash
# 1. Connexion
supabase login

# 2. Lier le projet (une seule fois)
supabase link --project-ref YOUR_PROJECT_REF

# 3. Déployer la fonction
supabase functions deploy generate-illustration

# 4. Tester la fonction
supabase functions invoke generate-illustration --data '{"ping":true}'
```

## API de l'Edge Function

### Endpoint
```
POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/generate-illustration
```

### Payload
```json
{
  "resourceId": "optional_resource_id",
  "content": "Contenu texte pour génération",
  "title": "Titre de la ressource",
  "subject": "Mathématiques",
  "level": "Collège",
  "chapterTitle": "Géométrie"
}
```

### Réponse succès
```json
{
  "success": true,
  "illustrationId": "123",
  "imageUrl": "https://...",
  "message": "Illustration générée avec succès"
}
```

### Réponse erreur
```json
{
  "success": false,
  "error": "Description de l'erreur"
}
```

## Gestion d'erreurs

L'Edge Function gère automatiquement :
- ❌ **Timeout Napkin.ai** → Erreur avec message clair
- ❌ **Clé API invalide** → Mode démo automatique
- ❌ **Erreur BD** → Rollback et log détaillé
- ❌ **Payload invalide** → Validation avec messages explicites

## Monitoring

### Logs Supabase
Consultez les logs dans **Dashboard Supabase** → **Edge Functions** → **Logs**

### Métriques disponibles
- Nombre d'appels par jour
- Temps d'exécution moyen
- Taux d'erreur
- Usage de la bande passante

## Tests locaux

```bash
# Démarrer l'émulateur local
supabase functions serve

# Tester la fonction
curl -X POST http://localhost:54321/functions/v1/generate-illustration \
  -H "Content-Type: application/json" \
  -d '{"content":"Test content","title":"Test Title"}'
```

## Sécurité

- ✅ **Clé API** jamais exposée côté client
- ✅ **CORS** configuré pour votre domaine
- ✅ **Rate limiting** via Supabase
- ✅ **Authentification** optionnelle via JWT

## Coûts

- **Napkin.ai** : Selon votre plan API
- **Supabase Edge Functions** : 500k appels/mois gratuits
- **Stockage images** : Inclus dans le plan Supabase

## Troubleshooting

### Erreur "Function not found"
```bash
# Vérifier le déploiement
supabase functions list
```

### Erreur "Environment variable not set"
```bash
# Configurer les variables via dashboard ou CLI
supabase secrets set NAPKIN_API_KEY=your_key
```

### Mode démo activé
```bash
# La clé NAPKIN_API_KEY n'est pas configurée
# → Ajouter la vraie clé dans les secrets Supabase
```
