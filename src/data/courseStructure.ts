import { Calculator, Atom, Microscope } from 'lucide-react';
import React from 'react';

// Structure complète des cours - Programme sénégalais
export interface Module {
  id: string;
  type: 'texte' | 'images' | 'videos' | 'exercices' | 'quiz';
  title: string;
  content: string;
  duration?: string;
  description?: string;
  completed?: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  description?: string;
  modules: Module[];
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  icon: React.ReactElement;
  chapters: Chapter[];
}

export const senegalSubjects: Subject[] = [
  {
    id: 'mathematiques',
    name: 'Mathématiques',
    description: 'Algèbre, géométrie, analyse et statistiques',
    icon: React.createElement(Calculator, { className: "h-6 w-6" }),
    chapters: [
      {
        id: 'fonctions',
        title: 'Étude des fonctions',
        description: 'Fonctions numériques et leurs propriétés',
        modules: [
          {
            id: 'fonctions-texte',
            type: 'texte',
            title: 'Théorie des fonctions',
            content: 'Introduction aux fonctions numériques, domaine de définition, image...',
            duration: '15 min'
          },
          {
            id: 'fonctions-images',
            type: 'images',
            title: 'Graphiques et courbes',
            content: 'Représentations graphiques des fonctions usuelles',
            duration: '10 min'
          },
          {
            id: 'fonctions-videos',
            type: 'videos',
            title: 'Démonstrations animées',
            content: 'Vidéos explicatives sur les transformations de fonctions',
            duration: '8 min'
          },
          {
            id: 'fonctions-exercices',
            type: 'exercices',
            title: 'Exercices pratiques',
            content: 'Applications et calculs sur les fonctions',
            duration: '20 min'
          },
          {
            id: 'fonctions-quiz',
            type: 'quiz',
            title: 'Quiz de vérification',
            content: 'QCM sur les propriétés des fonctions',
            duration: '10 min'
          }
        ]
      },
      {
        id: 'geometrie',
        title: 'Géométrie dans l\'espace',
        description: 'Volumes, aires et transformations',
        modules: [
          {
            id: 'geometrie-texte',
            type: 'texte',
            title: 'Théorie géométrique',
            content: 'Propriétés des solides, formules de volumes...',
            duration: '12 min'
          },
          {
            id: 'geometrie-images',
            type: 'images',
            title: 'Figures et schémas',
            content: 'Représentations 3D des solides usuels',
            duration: '8 min'
          },
          {
            id: 'geometrie-videos',
            type: 'videos',
            title: 'Constructions animées',
            content: 'Animations de construction de solides',
            duration: '6 min'
          },
          {
            id: 'geometrie-exercices',
            type: 'exercices',
            title: 'Calculs de volumes',
            content: 'Exercices de calcul d\'aires et volumes',
            duration: '25 min'
          },
          {
            id: 'geometrie-quiz',
            type: 'quiz',
            title: 'Quiz géométrie',
            content: 'Questions sur les propriétés des solides',
            duration: '8 min'
          }
        ]
      }
    ]
  },
  {
    id: 'physique-chimie',
    name: 'Physique-Chimie',
    description: 'Sciences physiques et chimiques',
    icon: React.createElement(Atom, { className: "h-6 w-6" }),
    chapters: [
      {
        id: 'structure-matiere',
        title: 'Structure de la matière',
        description: 'Atomes, molécules et liaisons chimiques',
        modules: [
          {
            id: 'structure-texte',
            type: 'texte',
            title: 'Théorie atomique',
            content: 'Structure de l\'atome, électrons, protons, neutrons...',
            duration: '18 min'
          },
          {
            id: 'structure-images',
            type: 'images',
            title: 'Modèles atomiques',
            content: 'Schémas et représentations des atomes',
            duration: '12 min'
          },
          {
            id: 'structure-videos',
            type: 'videos',
            title: 'Expériences chimiques',
            content: 'Démonstrations de réactions et liaisons',
            duration: '10 min'
          },
          {
            id: 'structure-exercices',
            type: 'exercices',
            title: 'Configuration électronique',
            content: 'Exercices sur la répartition des électrons',
            duration: '30 min'
          },
          {
            id: 'structure-quiz',
            type: 'quiz',
            title: 'Quiz structure atomique',
            content: 'QCM sur les particules et liaisons',
            duration: '12 min'
          }
        ]
      },
      {
        id: 'electricite',
        title: 'Électricité et circuits',
        description: 'Lois électriques et circuits',
        modules: [
          {
            id: 'electricite-texte',
            type: 'texte',
            title: 'Lois de l\'électricité',
            content: 'Loi d\'Ohm, lois de Kirchhoff, puissance...',
            duration: '20 min'
          },
          {
            id: 'electricite-images',
            type: 'images',
            title: 'Schémas électriques',
            content: 'Circuits en série, parallèle, symboles',
            duration: '15 min'
          },
          {
            id: 'electricite-videos',
            type: 'videos',
            title: 'Montages pratiques',
            content: 'Réalisation de circuits électriques',
            duration: '12 min'
          },
          {
            id: 'electricite-exercices',
            type: 'exercices',
            title: 'Calculs électriques',
            content: 'Applications des lois électriques',
            duration: '35 min'
          },
          {
            id: 'electricite-quiz',
            type: 'quiz',
            title: 'Quiz électricité',
            content: 'Questions sur les circuits et lois',
            duration: '15 min'
          }
        ]
      }
    ]
  },
  {
    id: 'svt',
  name: 'SVT',
    description: 'Biologie, géologie et environnement',
    icon: React.createElement(Microscope, { className: "h-6 w-6" }),
    chapters: [
      {
        id: 'cellule',
        title: 'Organisation cellulaire',
        description: 'Structure et fonctions de la cellule',
        modules: [
          {
            id: 'cellule-texte',
            type: 'texte',
            title: 'Théorie cellulaire',
            content: 'Structure de la cellule, organites, fonctions...',
            duration: '22 min'
          },
          {
            id: 'cellule-images',
            type: 'images',
            title: 'Microscopie cellulaire',
            content: 'Images au microscope, schémas de cellules',
            duration: '18 min'
          },
          {
            id: 'cellule-videos',
            type: 'videos',
            title: 'Divisions cellulaires',
            content: 'Mitose et méiose en animation',
            duration: '14 min'
          },
          {
            id: 'cellule-exercices',
            type: 'exercices',
            title: 'Identification cellulaire',
            content: 'Exercices de reconnaissance d\'organites',
            duration: '25 min'
          },
          {
            id: 'cellule-quiz',
            type: 'quiz',
            title: 'Quiz biologie cellulaire',
            content: 'QCM sur la structure cellulaire',
            duration: '10 min'
          }
        ]
      }
    ]
  }
];

export const practiceActivities = {
  simulations: [
    {
      id: 'sim-reactions',
      title: 'Simulateur de réactions chimiques',
      description: 'Expériences virtuelles de chimie',
      available: true
    },
    {
      id: 'sim-circuits',
      title: 'Circuits électriques virtuels',
      description: 'Montage et test de circuits',
      available: true
    },
    {
      id: 'sim-geometrie',
      title: 'Géométrie 3D interactive',
      description: 'Manipulation de solides',
      available: false
    }
  ],
  kits: [
    {
      id: 'kit-chimie',
      title: 'Kit chimie JàngLab',
      description: 'Matériel pour expériences réelles',
      available: false
    },
    {
      id: 'kit-physique',
      title: 'Kit électricité JàngLab',
      description: 'Composants électroniques',
      available: false
    }
  ],
  problemSolving: [
    {
      id: 'prob-environnement',
      title: 'Pollution de l\'eau au Sénégal',
      description: 'Étude de cas environnementale',
      available: true
    },
    {
      id: 'prob-energie',
      title: 'Énergie solaire domestique',
      description: 'Calculs et dimensionnement',
      available: true
    }
  ]
};
