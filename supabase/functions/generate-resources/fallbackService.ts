
import { ResourceSuggestion } from './types.ts';

export async function generateFallbackResources(subject: string, topic: string): Promise<ResourceSuggestion[]> {
  console.log(`Génération des ressources de secours pour: ${subject} - ${topic}`);
  
  // Create custom resource ID to ensure unique identifiers
  const createId = (index: number) => `fallback-${subject.toLowerCase()}-${index}-${Date.now()}`;
  
  // Generate fallback resources based on the subject
  const defaultResources: ResourceSuggestion[] = [];
  
  // Mathématiques
  if (subject.toLowerCase().includes('math')) {
    defaultResources.push(
      {
        id: createId(1),
        title: "Khan Academy - Cours de mathématiques",
        description: "Leçons interactives et exercices couvrant tous les niveaux mathématiques",
        url: "https://fr.khanacademy.org/math",
        type: "course",
        platform: "Khan Academy",
        difficulty: "tous niveaux",
        content: "<h2>Khan Academy - Mathématiques</h2><p>Cette plateforme propose des cours complets et gratuits en mathématiques, allant du niveau primaire jusqu'au niveau universitaire. Les leçons sont présentées sous forme de vidéos et incluent des exercices interactifs pour pratiquer.</p><ul><li>Vidéos explicatives</li><li>Exercices pratiques</li><li>Suivi de progression</li><li>Contenu adapté à tous les niveaux</li></ul>"
      },
      {
        id: createId(2),
        title: "Mathématiques du secondaire - Vidéos explicatives",
        description: "Collection de vidéos explicatives sur les concepts mathématiques essentiels",
        url: "https://www.youtube.com/playlist?list=PLVUDyLkMiTcsHpDKWgYn8xyOmNxKCrjIL",
        type: "video",
        platform: "YouTube",
        difficulty: "intermédiaire"
      },
      {
        id: createId(3),
        title: "Exercices de mathématiques - Niveau Lycée",
        description: "Fiches d'exercices avec corrections pour renforcer les compétences mathématiques",
        url: "https://www.maths-et-tiques.fr/index.php/cours-maths",
        type: "exercise",
        platform: "Maths-et-tiques",
        difficulty: "intermédiaire",
        content: "<h2>Exercices de mathématiques - Niveau Lycée</h2><p>Cette ressource propose des fiches d'exercices avec corrections détaillées pour tous les niveaux du lycée.</p><p>Les exercices sont organisés par thèmes et par niveaux, permettant une progression adaptée à chacun.</p><h3>Thèmes disponibles:</h3><ul><li>Algèbre</li><li>Analyse</li><li>Géométrie</li><li>Probabilités et statistiques</li></ul>"
      }
    );
  } 
  // Physique-Chimie
  else if (subject.toLowerCase().includes('phys') || subject.toLowerCase().includes('chim')) {
    defaultResources.push(
      {
        id: createId(1),
        title: "Cours de Physique-Chimie - Niveau Lycée",
        description: "Cours complets et exercices pour tous les niveaux du lycée",
        url: "https://www.physagreg.fr/cours-physique-chimie.php",
        type: "course",
        platform: "PhysaGreg",
        difficulty: "intermédiaire",
        content: "<h2>Cours de Physique-Chimie</h2><p>Cette ressource propose des cours complets de physique-chimie pour les élèves du lycée.</p><p>Les cours sont organisés par niveaux et par thèmes, et incluent des exercices corrigés.</p>"
      },
      {
        id: createId(2),
        title: "Les fondamentaux de la Physique expliqués simplement",
        description: "Vidéos explicatives sur les concepts fondamentaux de la physique",
        url: "https://www.youtube.com/c/ScienceEtonnante",
        type: "video",
        platform: "YouTube - Science Étonnante",
        difficulty: "débutant à intermédiaire"
      },
      {
        id: createId(3),
        title: "Expériences de chimie à faire chez soi",
        description: "Guide d'expériences simples pour comprendre les principes de la chimie",
        url: "https://culturesciences.chimie.ens.fr/",
        type: "article",
        platform: "CultureSciences Chimie",
        difficulty: "débutant",
        content: "<h2>Expériences de chimie à faire chez soi</h2><p>Ce guide propose des expériences simples à réaliser chez soi pour comprendre les principes fondamentaux de la chimie.</p><p>Chaque expérience est accompagnée d'explications scientifiques détaillées.</p>"
      }
    );
  }
  // Français
  else if (subject.toLowerCase().includes('fran')) {
    defaultResources.push(
      {
        id: createId(1),
        title: "Améliorer son expression écrite en français",
        description: "Guide complet pour améliorer son style d'écriture et sa grammaire",
        url: "https://www.francaisfacile.com/",
        type: "course",
        platform: "Français Facile",
        difficulty: "tous niveaux",
        content: "<h2>Améliorer son expression écrite</h2><p>Ce guide propose des exercices et des conseils pour améliorer son style d'écriture en français.</p><p>Il aborde notamment les questions de grammaire, de syntaxe et de style.</p>"
      },
      {
        id: createId(2),
        title: "Littérature française - Les grands classiques",
        description: "Présentation des œuvres majeures de la littérature française",
        url: "https://www.lumni.fr/college/francais/litterature",
        type: "article",
        platform: "Lumni",
        difficulty: "intermédiaire"
      },
      {
        id: createId(3),
        title: "Techniques d'analyse littéraire",
        description: "Méthodologie pour l'analyse de textes littéraires",
        url: "https://www.etudes-litteraires.com/methode.php",
        type: "course",
        platform: "Études littéraires",
        difficulty: "intermédiaire à avancé",
        content: "<h2>Techniques d'analyse littéraire</h2><p>Cette ressource présente les différentes méthodes d'analyse de textes littéraires.</p><p>Elle aborde notamment le commentaire composé, la dissertation et l'explication de texte.</p>"
      }
    );
  }
  // Histoire-Géographie
  else if (subject.toLowerCase().includes('hist') || subject.toLowerCase().includes('géo')) {
    defaultResources.push(
      {
        id: createId(1),
        title: "Chronologie interactive de l'histoire mondiale",
        description: "Frise chronologique interactive présentant les grands événements historiques",
        url: "https://www.lumni.fr/college/histoire",
        type: "article",
        platform: "Lumni",
        difficulty: "tous niveaux"
      },
      {
        id: createId(2),
        title: "Cartographie et géopolitique contemporaine",
        description: "Analyse des enjeux géopolitiques actuels à travers des cartes",
        url: "https://www.diploweb.com/",
        type: "article",
        platform: "Diploweb",
        difficulty: "avancé",
        content: "<h2>Cartographie et géopolitique</h2><p>Cette ressource propose des analyses approfondies des enjeux géopolitiques contemporains.</p><p>Les analyses sont accompagnées de cartes et de schémas explicatifs.</p>"
      },
      {
        id: createId(3),
        title: "Documentaires historiques - Grandes périodes de l'histoire",
        description: "Collection de documentaires sur les périodes clés de l'histoire",
        url: "https://www.youtube.com/user/notabenemovies",
        type: "video",
        platform: "YouTube - Nota Bene",
        difficulty: "débutant à intermédiaire"
      }
    );
  }
  // SVT (Sciences de la Vie et de la Terre)
  else if (subject.toLowerCase().includes('svt') || subject.toLowerCase().includes('bio')) {
    defaultResources.push(
      {
        id: createId(1),
        title: "Atlas d'anatomie interactive",
        description: "Visualisation 3D des systèmes du corps humain",
        url: "https://www.visiblebody.com/fr/",
        type: "course",
        platform: "Visible Body",
        difficulty: "intermédiaire",
        content: "<h2>Atlas d'anatomie interactive</h2><p>Cet outil permet d'explorer en 3D les différents systèmes du corps humain.</p><p>Il est particulièrement utile pour comprendre l'anatomie et la physiologie humaine.</p>"
      },
      {
        id: createId(2),
        title: "Écosystèmes et biodiversité - Cours fondamental",
        description: "Étude des relations entre les êtres vivants et leur environnement",
        url: "https://edu.mnhn.fr/course/index.php?categoryid=3",
        type: "course",
        platform: "Muséum national d'Histoire naturelle",
        difficulty: "intermédiaire"
      },
      {
        id: createId(3),
        title: "La géologie expliquée simplement",
        description: "Vidéos explicatives sur les phénomènes géologiques",
        url: "https://www.youtube.com/playlist?list=PL1JRRCzX1nPOdJcFYz8K3EaYJ3vwbh1y6",
        type: "video",
        platform: "YouTube - C'est pas sorcier",
        difficulty: "débutant",
        content: "<h2>La géologie expliquée simplement</h2><p>Cette série de vidéos explique de façon accessible les principaux phénomènes géologiques.</p><p>Les explications sont accompagnées d'expériences et de schémas explicatifs.</p>"
      }
    );
  }
  // Anglais
  else if (subject.toLowerCase().includes('angl')) {
    defaultResources.push(
      {
        id: createId(1),
        title: "Améliorer sa compréhension orale en anglais",
        description: "Exercices d'écoute progressifs pour tous niveaux",
        url: "https://learnenglish.britishcouncil.org/skills/listening",
        type: "exercise",
        platform: "British Council",
        difficulty: "tous niveaux"
      },
      {
        id: createId(2),
        title: "Grammaire anglaise - Les points essentiels",
        description: "Guide complet des règles grammaticales en anglais",
        url: "https://www.englishpage.com/grammar/",
        type: "course",
        platform: "English Page",
        difficulty: "intermédiaire",
        content: "<h2>Grammaire anglaise - Les points essentiels</h2><p>Ce guide présente de façon méthodique les règles grammaticales de l'anglais.</p><p>Chaque point de grammaire est illustré par des exemples et des exercices.</p>"
      },
      {
        id: createId(3),
        title: "Vocabulaire thématique anglais",
        description: "Listes de vocabulaire organisées par thèmes",
        url: "https://www.vocabulary.com/lists/",
        type: "article",
        platform: "Vocabulary.com",
        difficulty: "débutant à intermédiaire"
      }
    );
  }
  // Fallback général pour les autres matières
  else {
    defaultResources.push(
      {
        id: createId(1),
        title: `Introduction à ${subject}`,
        description: `Cours fondamental sur les bases de ${subject}`,
        url: "https://www.schoolmouv.fr/",
        type: "course",
        platform: "SchoolMouv",
        difficulty: "débutant",
        content: `<h2>Introduction à ${subject}</h2><p>Ce cours présente les concepts fondamentaux de ${subject}.</p><p>Il est conçu pour les débutants et propose une approche progressive.</p>`
      },
      {
        id: createId(2),
        title: `${subject} - Explications en vidéo`,
        description: `Collection de vidéos explicatives sur ${subject}`,
        url: "https://www.youtube.com/c/lesbonsprofs",
        type: "video",
        platform: "YouTube - Les Bons Profs",
        difficulty: "tous niveaux"
      },
      {
        id: createId(3),
        title: `Exercices pratiques de ${subject}`,
        description: `Série d'exercices pour mettre en pratique les connaissances en ${subject}`,
        url: "https://www.kartable.fr/",
        type: "exercise",
        platform: "Kartable",
        difficulty: "intermédiaire",
        content: `<h2>Exercices pratiques de ${subject}</h2><p>Cette série d'exercices permet de mettre en pratique les connaissances acquises en ${subject}.</p><p>Les exercices sont accompagnés de corrigés détaillés.</p>`
      }
    );
  }
  
  // Filter resources if topic is provided to make them more relevant
  if (topic && topic.trim().length > 0) {
    const topicLower = topic.toLowerCase();
    
    // Try to make some resources more specific to the topic
    defaultResources.forEach(resource => {
      if (resource.title.includes(subject)) {
        resource.title = resource.title.replace(subject, `${subject}: ${topic}`);
      }
      if (resource.description.includes(subject)) {
        resource.description = resource.description.replace(subject, `${subject} (${topic})`);
      }
      if (resource.content && resource.content.includes(subject)) {
        resource.content = resource.content.replace(subject, `${subject} - ${topic}`);
      }
    });
  }
  
  console.log(`${defaultResources.length} ressources de secours générées pour ${subject}`);
  return defaultResources;
}
