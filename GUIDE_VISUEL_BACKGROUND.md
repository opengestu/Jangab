# ✨ Background Hero - Guide Visuel

## 🎯 Objectif atteint

L'image de fond `janglab-kids-lab.png` est maintenant **visible uniquement dans la section hero** (la grande bannière en haut de page), exactement comme sur votre capture d'écran.

## 📸 Résultat attendu

Voici ce que vous devriez voir :
┌────────────────────────────────────────────────────────┐
│ HEADER (Fond blanc)                                    │
│ [Logo JàngLab] Accueil | Ressources | Connexion       │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ╔════════════════════════════════════════════════╗   │
│  ║  🖼️ SECTION HERO avec background image        ║   │
│  ║                                                 ║   │
│  ║  [Photo: janglab-kids-lab.png visible]         ║   │
│  ║  + Overlay gradient teal/cyan/emerald          ║   │
│  ║                                                 ║   │
│  ║  ┌─────────────────┐  ┌───────────────────┐   ║   │
│  ║  │ Plateforme      │  │                   │   ║   │
│  ║  │ conçue pour...  │  │  [Mockup écrans]  │   ║   │
│  ║  │                 │  │                   │   ║   │
│  ║  │ [S'inscrire] →  │  │                   │   ║   │
│  ║  └─────────────────┘  └───────────────────┘   ║   │
│  ╚════════════════════════════════════════════════╝   │
│                                                        │
├────────────────────────────────────────────────────────┤
│  📄 Reste de la page (Fond BLANC)                     │
│                                                        │
│  Pourquoi choisir JàngLab ?                           │
│  [Innovation] [Accessibilité] [Personnalisation]      │
│                                                        │
│  Fonctionnalités clés                                 │
│  ...                                                   │
└────────────────────────────────────────────────────────┘

## 🎨 Détails techniques

### Section Hero (avec background)

- **Image** : `/lovable-uploads/janglab-kids-lab.png`
- **Position** : `center` (au centre de la section)
- **Taille** : `cover` (couvre toute la section)
- **Overlay** : Gradient teal-cyan-emerald avec opacité 70-75%
- **Résultat** : Image visible à ~25-30% avec couleurs de la charte

### Le texte blanc reste lisible grâce à

- Bloc texte avec fond gradient semi-transparent
- `drop-shadow-lg` sur le titre
- `drop-shadow-md` sur les paragraphes
- `backdrop-blur-md` pour effet glassmorphism

## 🔍 Comment vérifier

1. **Ouvrez votre application** dans le navigateur
2. **Regardez la section hero** (juste après le header)
3. **Vous devriez voir** :
   - ✅ Image de fond visible derrière le texte
   - ✅ Couleurs teal/cyan de votre charte préservées
   - ✅ Texte blanc parfaitement lisible
   - ✅ Le reste de la page avec fond blanc

## ⚙️ Paramètres ajustables

### Si l'image est trop visible (trop peu de couleur)

Augmentez l'opacité de l'overlay dans `Home.tsx` ligne ~60 :

```tsx
from-teal-600/85 via-cyan-500/80 to-emerald-400/85
// Au lieu de /75, /70, /75
```

### Si l'image n'est pas assez visible (trop de couleur)

Réduisez l'opacité de l'overlay :

```tsx
from-teal-600/60 via-cyan-500/55 to-emerald-400/60
// Au lieu de /75, /70, /75
```

### Pour centrer l'image différemment

Modifiez `backgroundPosition` ligne ~57 :

```tsx
backgroundPosition: 'center top',    // Haut
backgroundPosition: 'center bottom', // Bas
backgroundPosition: 'left center',   // Gauche
backgroundPosition: 'right center',  // Droite
```

## ✅ Checklist de validation

- [ ] Le header a un fond blanc
- [ ] La section hero affiche l'image de fond
- [ ] Le texte "Plateforme conçue pour optimiser..." est lisible
- [ ] Le bouton "S'inscrire maintenant" est visible et cliquable
- [ ] Les mockups (ordinateur + téléphone) s'affichent à droite
- [ ] Le reste de la page (sections en dessous) a un fond blanc
- [ ] Les couleurs teal/cyan/emerald sont visibles dans la hero

## 📂 Fichiers concernés

- ✅ `src/pages/Home.tsx` - Modifié
- 📝 `FIX_BACKGROUND_VISIBILITY.md` - Documentation complète
- 📝 `RESUME_BACKGROUND_HERO.md` - Résumé des changements
- 📝 `GUIDE_VISUEL_BACKGROUND.md` - Ce guide (aide visuelle)

## 🚀 C'est prêt

Votre page d'accueil a maintenant un design moderne et professionnel :

- 🎨 Background image ciblé dans la hero
- 🤍 Fond blanc propre ailleurs
- 🎯 Texte parfaitement lisible
- ✨ Effet glassmorphism moderne

## Bonne continuation avec JàngLab ! 🚀
