
export const defaultSubjects = [
  {
    id: "math",
    name: "Mathématiques",
    description: "Algèbre, géométrie et calcul",
    topics: ["Algèbre", "Géométrie", "Analyse", "Probabilités", "Statistiques"]
  },
  {
    id: "physics-chemistry",
    name: "Physique-Chimie",
    description: "Mécanique, électricité et chimie",
    topics: ["Mécanique", "Électricité", "Thermodynamique", "Chimie organique", "Chimie inorganique"]
  },
  {
    id: "svt",
    name: "Sciences de la Vie et de la Terre",
    description: "Biologie et géologie",
    topics: ["Génétique", "Écologie", "Évolution", "Géologie", "Physiologie"]
  },
  {
    id: "french",
    name: "Français",
    description: "Expression écrite et littérature",
    topics: ["Grammaire", "Conjugaison", "Littérature", "Dissertation", "Commentaire"]
  },
  {
    id: "english",
    name: "Anglais",
    description: "Compréhension et expression",
    topics: ["Compréhension écrite", "Expression orale", "Grammaire", "Vocabulaire", "Culture"]
  },
  {
    id: "history-geo",
    name: "Histoire-Géographie",
    description: "Histoire et géographie",
    topics: ["Histoire du Sénégal", "Histoire mondiale", "Géographie du Sénégal", "Géographie mondiale", "Géopolitique"]
  },
  {
    id: "philosophy",
    name: "Philosophie",
    description: "Réflexion critique et argumentation",
    topics: ["Épistémologie", "Métaphysique", "Éthique", "Politique", "Logique"]
  },
  {
    id: "arabic",
    name: "Arabe",
    description: "Langue et culture",
    topics: ["Grammaire", "Conjugaison", "Littérature", "Culture", "Histoire"]
  },
  {
    id: "economics",
    name: "Sciences Économiques",
    description: "Économie et gestion",
    topics: ["Microéconomie", "Macroéconomie", "Gestion", "Comptabilité", "Finance"]
  }
];

// Matières spécifiques aux lycées sénégalais avec différenciation des séries S et L
export const senegalHighSchoolSubjects = [
  // Matières communes à toutes les séries
  { id: "french", name: "Français", series: ["S", "L"], topics: ["Dissertation", "Commentaire composé", "Argumentation", "Analyse littéraire"] },
  { id: "english", name: "Anglais", series: ["S", "L"], topics: ["Compréhension écrite", "Expression orale", "Grammaire", "Littérature anglophone"] },
  { id: "history", name: "Histoire", series: ["S", "L"], topics: ["Histoire du Sénégal", "Décolonisation", "Guerres mondiales", "Civilisations anciennes"] },
  { id: "geography", name: "Géographie", series: ["S", "L"], topics: ["Géographie du Sénégal", "Démographie", "Climat", "Développement durable"] },
  { id: "philosophy", name: "Philosophie", series: ["S", "L"], topics: ["Conscience", "Liberté", "Vérité", "Théorie de la connaissance"] },
  { id: "arabic", name: "Arabe", series: ["S", "L"], topics: ["Grammaire arabe", "Littérature arabe", "Expression écrite", "Culture arabo-musulmane"] },
  { id: "civics", name: "Éducation Civique", series: ["S", "L"], topics: ["Citoyenneté", "Institutions sénégalaises", "Droits de l'homme", "Vie démocratique"] },
  
  // Matières principalement pour la série S (Sciences)
  { id: "math", name: "Mathématiques", series: ["S"], topics: ["Géométrie dans l'espace", "Dérivées et intégrales", "Équations différentielles", "Probabilités et statistiques"] },
  { id: "physics", name: "Physique", series: ["S"], topics: ["Mécanique newtonienne", "Électricité", "Optique géométrique", "Ondes mécaniques"] },
  { id: "chemistry", name: "Chimie", series: ["S"], topics: ["Réactions d'oxydoréduction", "Chimie organique", "Solutions aqueuses", "Cinétique chimique"] },
  { id: "biology", name: "Sciences Naturelles", series: ["S"], topics: ["Génétique", "Système nerveux", "Écosystèmes", "Reproduction"] },
  
  // Matières principalement pour la série L (Littéraire)
  { id: "literature", name: "Littérature", series: ["L"], topics: ["Analyse littéraire", "Genres littéraires", "Auteurs sénégalais", "Littérature francophone"] },
  { id: "economics", name: "Économie", series: ["L"], topics: ["Microéconomie", "Macroéconomie", "Développement économique", "Commerce international"] },
  { id: "accounting", name: "Comptabilité", series: ["L"], topics: ["Bilan comptable", "Compte de résultat", "Analyse financière", "Fiscalité"] },
  { id: "management", name: "Gestion", series: ["L"], topics: ["Stratégie d'entreprise", "Gestion des ressources humaines", "Marketing", "Finance d'entreprise"] }
];

// Fonction pour obtenir les matières filtrées par série
export const getSubjectsBySeries = (series: string | null) => {
  if (!series) {
    return senegalHighSchoolSubjects;
  }
  
  return senegalHighSchoolSubjects.filter(subject => 
    subject.series && subject.series.includes(series)
  );
};
