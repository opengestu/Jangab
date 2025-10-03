# 🎨 Système d'Illustration Automatique NetJangLab

## Vue d'ensemble
Le système d'illustration automatique génère des illustrations éducatives pour les ressources de type "texte" et "fichier" en utilisant l'API Napkin.AI via Supabase Edge Functions.

## Architecture

### 1. Frontend (React/TypeScript)
- **AdminDashboard.tsx** : Interface principale avec génération automatique
- **useAutoIllustration.ts** : Hook pour la génération d'illustrations
- **napkinService.ts** : Service client pour l'API Napkin

### 2. Backend (Supabase Edge Function)
- **generate-illustration** : Edge Function Deno qui appelle Napkin.AI
- **Stockage** : Les URLs d'illustration sont sauvées dans `file_url`

### 3. Base de données
- **Table ressources** : Colonne `file_url` utilisée pour stocker les URLs d'illustration
- **Type 'illustration'** : Nouveau type pour les ressources avec illustration générée

## Flux de fonctionnement

### Génération automatique
1. Utilisateur crée une ressource de type "texte" ou "fichier"
2. Si le contenu > 50 caractères → génération automatique
3. Prompt intelligent créé basé sur titre + chapitre + contenu
4. Appel Edge Function → Napkin.AI → URL illustration
5. Sauvegarde URL dans `file_url` et type devient 'illustration'
6. Actualisation automatique de la liste

### Génération manuelle
1. Bouton 🎨 à côté de chaque ressource
2. Même processus que génération automatique
3. Possibilité de régénérer à volonté

## Configuration Edge Function

### Variables d'environnement requises
```bash
NAPKIN_API_KEY=votre_clé_napkin_ai
SUPABASE_URL=votre_url_supabase
SUPABASE_SERVICE_ROLE_KEY=votre_clé_service_role
```

### Déploiement
1. Copiez le code de `add-illustration-columns.sql` 
2. Créez une Edge Function nommée `generate-illustration`
3. Configurez les variables d'environnement
4. Testez avec une ressource de type texte

## Code Edge Function
Le code complet est dans `add-illustration-columns.sql` :
- Génération de prompts éducatifs intelligents
- Intégration Napkin.AI avec gestion d'erreurs
- Sauvegarde automatique dans `file_url`
- Support CORS pour les appels frontend

## Interface utilisateur

### Affichage des illustrations
- **Type 'illustration'** : Affiche l'image avec bordure violette
- **Responsive** : Taille maximale adaptée mobile/desktop
- **Interactions** : Clic pour ouvrir en grand, gestion d'erreurs

### Indicateurs visuels
- 🎨 Icône pour génération manuelle
- 🖼️ Icône pour illustrations existantes
- Toast notifications pour feedback utilisateur
- États de chargement pendant génération

## Types TypeScript

### NapkinGenerationRequest
```typescript
interface NapkinGenerationRequest {
  resourceId?: string;
  content: string;
  title?: string;
  subject?: string;
  level?: string;
  chapterTitle?: string;
}
```

### NapkinGenerationResponse
```typescript
interface NapkinGenerationResponse {
  success: boolean;
  illustrationId?: string;
  fileUrl?: string;  // URL de l'illustration générée
  message?: string;
  error?: string;
}
```

## Exemples d'utilisation

### Prompt généré automatiquement
```
Cours de Mathématiques niveau Secondaire: Les Équations du Second Degré - Introduction aux Polynômes. 
Contenu: Une équation du second degré est une équation polynomiale de degré 2. 
Elle se présente sous la forme ax² + bx + c = 0 où a, b et c sont des constantes...
```

### Réponse Napkin.AI
```json
{
  "success": true,
  "fileUrl": "https://napkin-ai-images.s3.amazonaws.com/illustration-12345.png",
  "message": "Illustration générée avec succès",
  "illustrationId": "napkin_12345"
}
```

## Dépannage

### Problèmes courants
1. **Clé API invalide** : Vérifiez `NAPKIN_API_KEY`
2. **CORS** : Headers CORS configurés dans l'Edge Function
3. **Contenu trop court** : Minimum 50 caractères requis
4. **Type non supporté** : Seuls 'text' et 'file' déclenchent la génération

### Logs de débogage
- Console navigateur : Étapes de génération avec emojis
- Edge Function logs : Appels API et erreurs Napkin
- Toast notifications : Feedback utilisateur en temps réel

## État actuel
✅ Code complet implémenté
✅ Interface utilisateur prête
✅ Edge Function configurée
🔄 Attente déploiement et test final

## Prochaines étapes
1. Déployez l'Edge Function sur Supabase Dashboard
2. Configurez les variables d'environnement
3. Testez en créant une ressource de type texte
4. Vérifiez l'affichage des illustrations générées
