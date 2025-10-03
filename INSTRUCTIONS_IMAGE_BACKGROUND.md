# Instructions pour ajouter l'image de background

## Étape 1 : Copier l'image

Copiez l'image depuis :
```
c:\Users\DELL\AppData\Local\Packages\MicrosoftWindows.Client.Core_cw5n1h2txyewy\TempState\ScreenClip\{130588CE-D327-419A-9F86-4E10B71F2617}.png
```

Vers le dossier :
```
public/lovable-uploads/janglab-kids-lab.jpg
```

## Étape 2 : Utiliser PowerShell

Ouvrez PowerShell dans le dossier du projet et exécutez :

```powershell
# Créer le dossier si nécessaire
New-Item -ItemType Directory -Force -Path "public/lovable-uploads"

# Copier l'image
Copy-Item "c:\Users\DELL\AppData\Local\Packages\MicrosoftWindows.Client.Core_cw5n1h2txyewy\TempState\ScreenClip\{130588CE-D327-419A-9F86-4E10B71F2617}.png" -Destination "public/lovable-uploads/janglab-kids-lab.jpg"
```

## Étape 3 : Vérifier

L'image devrait maintenant apparaître en arrière-plan de la section hero avec un effet de transparence et un overlay dégradé turquoise.

## Alternative : Upload via Lovable

Si vous utilisez Lovable.dev :
1. Allez dans l'onglet "Assets"
2. Uploadez l'image
3. Nommez-la "janglab-kids-lab.jpg"
4. Lovable la placera automatiquement dans `/lovable-uploads/`

## Résultat

L'image des enfants dans le laboratoire JàngLab apparaîtra en background de la section hero avec :
- Opacité de 20% pour ne pas surcharger le texte
- Overlay dégradé turquoise pour maintenir la cohérence visuelle
- Effet de flou léger (backdrop-blur) sur la zone de texte
