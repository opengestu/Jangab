# Correction de la visibilité du background - Page d'accueil

## Problème identifié

L'image de fond (`janglab-kids-lab.png`) devait être visible **uniquement dans la section hero** (partie avec le texte principal et le bouton d'inscription), et non sur toute la page.

## Analyse

Le background était appliqué sur toute la page avec `position: fixed`, ce qui le rendait visible partout. L'objectif était de le limiter à la section hero tout en gardant le reste de la page avec un fond blanc propre.

## Solutions appliquées

### 1. Suppression du background fixe global

**Avant :**

```tsx
<div className="min-h-screen relative flex flex-col">
  <div 
    className="fixed inset-0 z-0"
    style={{
      backgroundImage: 'url(/lovable-uploads/janglab-kids-lab.png)',
      ...
    }}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-white/95 ..." />
  </div>
```

**Après :**

```tsx
<div className="min-h-screen bg-white flex flex-col">
  {/* Pas de background global - fond blanc */}
```

**Changements :**

- Suppression du `div` avec `position: fixed` qui appliquait le background sur toute la page
- Ajout de `bg-white` pour un fond blanc propre sur le reste de la page
- Le background sera maintenant uniquement dans la section hero

### 2. Déplacement du background dans la section Hero

**Avant (background séparé de janglab-kids-lab.jpg) :**

```tsx
<section className="... bg-gradient-to-br from-teal-600 via-cyan-500 to-emerald-400 ...">
  <div className="absolute inset-0 z-0">
    <img src="/lovable-uploads/janglab-kids-lab.jpg" ... />
    <div className="absolute inset-0 bg-gradient-to-br ..."></div>
  </div>
```

**Après (background principal janglab-kids-lab.png) :**

```tsx
<section className="... animate-fadein relative overflow-hidden">
  <div 
    className="absolute inset-0 z-0"
    style={{
      backgroundImage: 'url(/lovable-uploads/janglab-kids-lab.png)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    }}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-teal-600/75 via-cyan-500/70 to-emerald-400/75"></div>
  </div>
```

**Changements :**

- Le background `janglab-kids-lab.png` est maintenant appliqué **uniquement** sur la section hero
- Overlay gradient avec opacité 70-75% pour garder les couleurs de la charte tout en laissant voir l'image
- Suppression du background global qui couvrait toute la page

### 3. Header avec fond blanc opaque

**Avant :**

```tsx
<header className="... bg-white/60 backdrop-blur-md border-b border-gray-200/50 ...">
```

**Après :**

```tsx
<header className="... bg-white backdrop-blur-md border-b border-gray-200 ...">
```

**Changements :**

- Header avec fond blanc opaque (`bg-white`) pour une meilleure lisibilité
- Conserve l'effet `backdrop-blur-md` pour un style moderne
- Bordure `border-gray-200` pour une séparation claire

### 4. Amélioration de la lisibilité du texte dans la hero

Le texte blanc reste parfaitement lisible grâce à :

- Le bloc texte avec gradient semi-transparent `from-teal-700/80 via-cyan-600/75 to-emerald-600/80`
- `drop-shadow-lg` sur le titre H1
- `drop-shadow-md` sur les paragraphes
- `shadow-lg` sur le bouton CTA
- Effet `backdrop-blur-md` pour un effet glassmorphism élégant

## Résultat

✅ Le background `janglab-kids-lab.png` est maintenant visible **uniquement dans la section hero**  
✅ Le reste de la page a un **fond blanc propre** et professionnel  
✅ Les couleurs de la charte (teal/cyan/emerald) sont **préservées** avec l'overlay gradient  
✅ Le **texte reste parfaitement lisible** grâce aux drop-shadows et au gradient du bloc texte  
✅ Design **moderne et épuré** : background ciblé + fond blanc ailleurs  

## Test

Ouvrez la page d'accueil et vous verrez maintenant :

- ✅ **Section Hero** : L'image `janglab-kids-lab.png` visible en arrière-plan avec overlay coloré
- ✅ **Header** : Fond blanc opaque avec bordure subtile
- ✅ **Reste de la page** : Fond blanc propre (sections "Pourquoi choisir JàngLab", fonctionnalités, etc.)
- ✅ **Texte blanc** : Parfaitement lisible sur le background de la hero grâce aux ombres portées
- ✅ **Design cohérent** : Image d'impact dans la hero, propreté ailleurs

## Fichiers modifiés

- `src/pages/Home.tsx`
- `FIX_BACKGROUND_VISIBILITY.md` (cette documentation)

## Architecture de la solution

┌─────────────────────────────────────────┐
│  Header (fond blanc opaque)             │
├─────────────────────────────────────────┤
│  SECTION HERO                           │
│  ┌───────────────────────────────────┐  │
│  │ Background: janglab-kids-lab.png  │  │
│  │ Overlay: gradient teal/cyan 70%   │  │
│  │ ✓ Texte + bouton CTA visible      │  │
│  └───────────────────────────────────┘  │
├─────────────────────────────────────────┤
│  Reste de la page (fond blanc)         │
│  - Showcase section                     │
│  - Pourquoi choisir JàngLab            │
│  - Fonctionnalités clés                │
│  - Footer, etc.                         │
└─────────────────────────────────────────┘

## Notes techniques

- **Opacité de l'overlay hero** : `/75` et `/70` - ajustable selon les besoins de visibilité
- **Background position** : `center` - peut être ajusté : `top`, `bottom`, `center top`, etc.
- **Background size** : `cover` - l'image couvre toute la section hero
- **Reste de la page** : `bg-white` pour un contraste propre et professionnel
