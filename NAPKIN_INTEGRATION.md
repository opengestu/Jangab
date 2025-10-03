# 🎨 Génération Automatique d'Illustrations avec Napkin.ai

## Vue d'ensemble

Cette fonctionnalité génère automatiquement des illustrations pédagogiques lorsqu'un administrateur ajoute une ressource de type **"Texte"** dans le dashboard admin.

## Comment ça fonctionne

### 1. Processus automatique
1. **Admin crée une ressource texte** → Remplir le formulaire avec type = "📝 Cours texte"
2. **Sauvegarde normale** → La ressource est enregistrée dans la table `ressources`
3. **Génération automatique** → Le contenu texte est envoyé à Napkin.ai
4. **Création d'illustration** → Une nouvelle ressource de type "illustration" est automatiquement créée

### 2. Conditions de déclenchement
- ✅ Type de ressource = `text`
- ✅ Contenu non vide
- ✅ Contenu d'au moins 50 caractères
- ✅ Clé API Napkin.ai configurée

### 3. Résultat
- **Pour l'admin** : Une notification de succès + indicateur de génération en cours
- **Pour l'élève** : L'illustration apparaît automatiquement dans l'onglet "Illustrations"

## Configuration

### Variables d'environnement (.env.local)
```bash
# Clé API Napkin.ai (OBLIGATOIRE)
VITE_NAPKIN_API_KEY=your_napkin_ai_api_key

# Configuration optionnelle
VITE_NAPKIN_API_URL=https://api.napkin.ai
VITE_NAPKIN_GENERATION_STYLE=educational
```

### Mode développement
- Sans clé API → Mode démo avec images Picsum
- Avec clé API → Vraie génération Napkin.ai

## Structure des fichiers

```
src/
├── services/
│   └── napkinService.ts      # Service API Napkin.ai
├── hooks/
│   └── useAutoIllustration.ts # Hook React pour la génération
└── pages/
    └── AdminDashboard.tsx     # Interface admin mise à jour
```

## Interface utilisateur

### Admin Dashboard
- **Sélecteur de type** : Avec indication de génération automatique pour "Cours texte"
- **Indicateur visuel** : Spinner pendant la génération
- **Types d'icônes** : Chaque type de ressource a son icône distincte
- **Badge spécial** : Les illustrations auto-générées sont marquées "🎨 Auto-générée"

### Liste des ressources
- **📝** Texte (vert)
- **🎥** Vidéo (rouge) 
- **🎨** Illustration (violet)
- **✏️** Exercice (orange)
- **❓** Quiz (indigo)
- **📎** Fichier (bleu)

## Personnalisation du prompt

Le service optimise automatiquement le prompt envoyé à Napkin.ai :
- **Titre** de la ressource
- **Matière** (subject)
- **Niveau** (level)
- **Mots-clés extraits** du contenu
- **Style éducatif** adapté à l'apprentissage

## Gestion d'erreurs

- **Échec de génération** → Log + toast d'erreur, mais la ressource texte reste créée
- **Clé API manquante** → Mode démo automatique
- **Contenu insuffisant** → Génération ignorée silencieusement

## Notes techniques

- **Génération asynchrone** → N'interrompt pas la création de la ressource principale
- **Gestion de timeout** → Évite les blocages
- **Extraction de mots-clés** → Logique simple intégrée
- **Compatibilité RLS** → Fonctionne avec les politiques Supabase existantes
