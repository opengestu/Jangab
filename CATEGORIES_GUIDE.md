# Système de Catégories pour les Cours

## Description
Ce système permet d'organiser les cours par catégories, notamment pour la matière SVT qui a été divisée en deux catégories principales.

## Catégories disponibles

### SVT (Sciences de la Vie et de la Terre)
- **Sciences de la vie** (`sciences-vie`) 🧬
  - Biologie cellulaire
  - Génétique
  - Physiologie
  - Écologie
  - Évolution

- **Sciences de la terre** (`sciences-terre`) 🌍
  - Géologie
  - Climatologie
  - Volcanisme
  - Tectonique des plaques
  - Minéralogie

## Utilisation

### Pour les administrateurs
1. Dans le formulaire de création de cours, sélectionnez d'abord la matière "SVT"
2. Le champ "Catégorie" devient alors disponible avec les options :
   - Sciences de la vie
   - Sciences de la terre
3. Choisissez la catégorie appropriée selon le contenu du cours
4. La catégorie sera affichée comme un badge vert dans la liste des cours

### Base de données
- Une nouvelle colonne `category` a été ajoutée à la table `ressources`
- La fonction `admin_create_resource` a été mise à jour pour supporter ce paramètre
- Un index a été créé pour optimiser les recherches par catégorie

### Extension future
Le système peut facilement être étendu pour d'autres matières en ajoutant de nouvelles catégories dans le sélecteur du composant AdminDashboard.

## Exemples d'utilisation

### Cours de Sciences de la vie
- "La cellule et ses organites" → Catégorie: Sciences de la vie
- "L'hérédité mendélienne" → Catégorie: Sciences de la vie
- "Les écosystèmes" → Catégorie: Sciences de la vie

### Cours de Sciences de la terre
- "Formation des roches" → Catégorie: Sciences de la terre
- "Les séismes et volcans" → Catégorie: Sciences de la terre
- "Le cycle de l'eau" → Catégorie: Sciences de la terre
