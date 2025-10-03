import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator, Atom, Microscope, BookOpen, ChevronRight } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { supabase } from '@/integrations/supabase/client';
import { senegalSubjects, Subject } from '@/data/courseStructure';

// Types locaux pour détacher la page des données en dur
        .select('id, titre, description, simulation_url')
        .eq('chapter_title', chapterKey)
        .eq('subject', subjectId)
        .not('simulation_url', 'is', null)
        .neq('simulation_url', '')
        .order('id', { ascending: true });
      setSimulations(data || []);
      setLoading(false);
    }
    fetchSims();
  }, [subjectId, chapterKey]);

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Chargement des simulations…</div>;
  }
  if (!simulations.length) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Aucune simulation disponible pour ce chapitre.</p>
        <p className="text-sm mt-2">Bientôt disponible...</p>
      </div>
    );
  }
  return (
    <div className="mb-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">3. Choisir une simulation</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {simulations.map((sim) => (
          <div
            key={sim.id}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
              selectedSim === String(sim.id)
                ? 'border-teal-400 bg-teal-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedSim(String(sim.id))}
          >
            <h4 className="font-medium text-gray-800 mb-2">{sim.titre}</h4>
            <p className="text-sm text-gray-600 mb-3">{sim.description || ''}</p>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-teal-100 text-teal-700 rounded text-xs">Simulation DB</span>
              <span className="px-2 py-1 bg-teal-100 text-teal-700 rounded text-xs">Gratuit</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator, Atom, Microscope, BookOpen, ChevronRight } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { supabase } from '@/integrations/supabase/client';
import { senegalSubjects, Subject } from '@/data/courseStructure';

// Types locaux pour détacher la page des données en dur
type SimChapter = { id: string; title: string; originalChapter?: string; resourceTitle?: string; count?: number; hasSimulations?: boolean };

const iconForSubject = (id: string) => {
  switch (id) {
    case 'mathematiques':
      return <Calculator className="h-6 w-6" />;
    case 'physique-chimie':
      return <Atom className="h-6 w-6" />;
    case 'svt':
      return <Microscope className="h-6 w-6" />;
    default:
      return <BookOpen className="h-6 w-6" />;
  }
};

// Mapping des simulations par contenu de cours (basé sur mots-clés du contenu)
type SimulationItem = { 
  id: string; 
  title: string; 
  description: string; 
  url?: string;
  simulation_url?: string; // Ajout pour support dynamique depuis la base
  simulation_type?: string; // Optionnel, pour distinguer le type
  pedagogicalInstructions?: string[]; // Consignes pédagogiques basées sur le cours
  courseKeywords?: string[]; // Mots-clés pour matcher avec le contenu du cours
};
type SimulationsMap = Record<string, Record<string, SimulationItem[]>>;

// Mapping intelligent basé sur le contenu réel des cours
const simulationsBySubjectChapter: SimulationsMap = {
  "svt": {
    // Volcanisme - basé sur des cours qui parlent de "magma", "éruption", "plaques"
    "le-volcanisme": [
      { 
        id: "plate-tectonics", 
        title: "Formation des volcans", 
        description: "Explorez la formation des volcans et la tectonique des plaques.",
        url: "https://phet.colorado.edu/sims/html/plate-tectonics/latest/plate-tectonics_fr.html",
        courseKeywords: ["volcan", "magma", "éruption", "lave", "plaques", "tectonique"],
        pedagogicalInstructions: [
          "1. Observez les plaques tectoniques en mouvement",
          "2. Identifiez les zones de formation des volcans",
          "3. Suivez le trajet du magma depuis la chambre magmatique",
          "4. Comparez les types d'éruptions (effusive vs explosive)"
        ]
      },
      { 
        id: "states-of-matter", 
        title: "Magma et états de la matière", 
        description: "Comprenez les changements d'états dans la formation du magma.",
        url: "https://phet.colorado.edu/sims/html/states-of-matter/latest/states-of-matter_fr.html",
        courseKeywords: ["magma", "fusion", "température", "refroidissement", "cristallisation"],
        pedagogicalInstructions: [
          "1. Chauffez la matière pour simuler la fusion du magma",
          "2. Observez le passage de solide à liquide (fusion)",
          "3. Refroidissez pour voir la cristallisation",
          "4. Reliez cela à la formation des roches volcaniques"
        ]
      }
    ],
    
    // Formation des roches - basé sur des cours qui parlent de "cristallisation", "minéraux"
    "la-formation-des-roches-magmatiques": [
      { 
        id: "states-of-matter-basics", 
        title: "Cristallisation des roches", 
        description: "Observez comment le refroidissement du magma forme les roches magmatiques.",
        url: "https://phet.colorado.edu/sims/html/states-of-matter-basics/latest/states-of-matter-basics_fr.html",
        courseKeywords: ["cristallisation", "refroidissement", "roches", "minéraux", "texture"],
        pedagogicalInstructions: [
          "1. Partez d'un liquide chaud (magma)",
          "2. Diminuez progressivement la température",
          "3. Observez la formation de cristaux (minéraux)",
          "4. Notez que plus le refroidissement est lent, plus les cristaux sont gros"
        ]
      },
      { 
        id: "build-an-atom", 
        title: "Structure des minéraux", 
        description: "Découvrez la structure atomique des minéraux des roches magmatiques.",
        url: "https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_fr.html",
        courseKeywords: ["minéraux", "atomes", "structure", "composition", "éléments"],
        pedagogicalInstructions: [
          "1. Construisez un atome de silicium (Si) - base des roches",
          "2. Ajoutez de l'oxygène (O) pour former SiO₂ (quartz)",
          "3. Explorez d'autres éléments présents dans les roches",
          "4. Comprenez pourquoi certains minéraux sont plus durs que d'autres"
        ]
      }
    ],
    
    // Digestion - basé sur des cours qui parlent de "estomac", "intestin", "absorption"
    "la-digestion-et-absorption": [
      { 
        id: "ph-scale", 
        title: "pH et digestion gastrique", 
        description: "Explorez le rôle de l'acidité dans la digestion.",
        url: "https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_fr.html",
        courseKeywords: ["estomac", "acidité", "pH", "suc gastrique", "digestion"],
        pedagogicalInstructions: [
          "1. Mesurez le pH de l'estomac (très acide, pH~1-2)",
          "2. Comparez avec le pH du sang (légèrement basique, pH~7.4)",
          "3. Observez l'effet de l'acidité sur la digestion des protéines",
          "4. Testez l'effet des antiacides sur le pH gastrique"
        ]
      },
      { 
        id: "sugar-and-salt-solutions", 
        title: "Absorption des nutriments", 
        description: "Comprenez comment les nutriments se dissolvent et sont absorbés.",
        url: "https://phet.colorado.edu/sims/html/sugar-and-salt-solutions/latest/sugar-and-salt-solutions_fr.html",
        courseKeywords: ["absorption", "nutriments", "intestin", "glucose", "dissolution"],
        pedagogicalInstructions: [
          "1. Dissolvez du sucre dans l'eau (comme le glucose dans l'intestin)",
          "2. Observez les molécules se séparer et se mélanger",
          "3. Variez la concentration pour voir l'effet sur l'absorption",
          "4. Reliez cela au passage des nutriments dans le sang"
        ]
      }
    ]
  },

  "physique-chimie": {
    // États de la matière - cours sur "solide", "liquide", "gaz"
    "etats-matiere": [
      { 
        id: "states-of-matter", 
        title: "États et changements d'états", 
        description: "Explorez les transitions entre solide, liquide et gaz.",
        url: "https://phet.colorado.edu/sims/html/states-of-matter/latest/states-of-matter_fr.html",
        courseKeywords: ["solide", "liquide", "gaz", "fusion", "vaporisation", "sublimation"],
        pedagogicalInstructions: [
          "1. Chauffez un solide et observez sa fusion",
          "2. Continuez le chauffage pour observer la vaporisation", 
          "3. Refroidissez pour voir les changements inverses",
          "4. Notez les températures de changement d'état"
        ]
      }
    ],

    // Masse volumique - cours sur "densité", "masse", "volume"
    "masse-volumique-densite": [
      { 
        id: "density", 
        title: "Masse volumique et densité", 
        description: "Mesurez masse et volume pour calculer la masse volumique.",
        url: "https://phet.colorado.edu/sims/html/density/latest/density_fr.html",
        courseKeywords: ["masse", "volume", "densité", "masse volumique", "flottabilité"],
        pedagogicalInstructions: [
          "1. Placez un objet sur la balance pour mesurer sa masse",
          "2. Plongez-le dans l'eau pour mesurer son volume",
          "3. Calculez sa masse volumique (ρ = m/V)",
          "4. Vérifiez s'il flotte ou coule selon sa densité par rapport à l'eau"
        ]
      }
    ]
  },

  "mathematiques": {
    "fonctions-lineaires": [
      { 
        id: "graphing-lines", 
        title: "Fonctions linéaires y = mx + b", 
        description: "Explorez les droites et leurs équations.",
        url: "https://phet.colorado.edu/sims/html/graphing-lines/latest/graphing-lines_fr.html",
        courseKeywords: ["fonction", "linéaire", "droite", "pente", "ordonnée"],
        pedagogicalInstructions: [
          "1. Variez la pente (m) et observez l'inclinaison de la droite",
          "2. Modifiez l'ordonnée à l'origine (b) et voyez où la droite coupe l'axe y",
          "3. Tracez plusieurs droites et comparez leurs équations",
          "4. Identifiez les droites parallèles (même pente)"
        ]
      }
    ],
    "geometrie": [
      { 
        id: "area-builder", 
        title: "Aires et périmètres", 
        description: "Construisez des formes et calculez leurs aires.",
        url: "https://phet.colorado.edu/sims/html/area-builder/latest/area-builder_fr.html",
        courseKeywords: ["aire", "périmètre", "rectangle", "carré", "géométrie"],
        pedagogicalInstructions: [
          "1. Construisez un rectangle et calculez son aire",
          "2. Modifiez ses dimensions et observez l'effet sur l'aire",
          "3. Comparez l'aire et le périmètre de différentes formes",
          "4. Vérifiez vos calculs avec les formules du cours"
        ]
      }
    ]
  }
};

// Fonction pour détecter le contenu pertinent d'un cours
const detectCourseContent = (courseContent: string, courseTitle: string): string[] => {
  const content = (courseContent + ' ' + courseTitle).toLowerCase();
  const keywords: string[] = [];
  
  // Détection des mots-clés scientifiques
  if (content.includes('volcan') || content.includes('magma') || content.includes('éruption')) {
    keywords.push('volcanisme');
  }
  if (content.includes('masse') && content.includes('volume')) {
    keywords.push('masse-volumique');
  }
  if (content.includes('digestion') || content.includes('estomac') || content.includes('intestin')) {
    keywords.push('digestion');
  }
  
  return keywords;
};

// Fonction pour obtenir les simulations basées sur le contenu du cours
const getSimulationsForCourseContent = (courseContent: string, courseTitle: string, subjectId: string): SimulationItem[] => {
  const detectedKeywords = detectCourseContent(courseContent, courseTitle);
  const allSimulations = Object.values(simulationsBySubjectChapter[subjectId] || {}).flat();
  
  // Filtrer les simulations qui correspondent aux mots-clés détectés
  return allSimulations.filter(sim => 
    sim.courseKeywords?.some(keyword => 
      detectedKeywords.some(detected => detected.includes(keyword) || keyword.includes(detected))
    )
  );
};

// Fonction pour générer l'URL PhET avec support français
const getPhETUrl = (simKey: string, simData?: SimulationItem) => {
  // Si une URL custom est fournie, l'utiliser directement
  if (simData?.url) {
    return simData.url;
  }
  
  // URLs spéciales pour les simulations non-PhET
  if (simKey === 'geogebra-geometry') {
    return 'https://www.geogebra.org/geometry';
  }
  if (simKey === 'desmos-calculator') {
    return 'https://www.desmos.com/calculator';
  }
  
  // URL PhET standard avec support français
  return `https://phet.colorado.edu/sims/html/${simKey}/latest/${simKey}_fr.html`;
};

// Utils pour normaliser les titres en identifiants compatibles avec notre mapping
const removeDiacritics = (str: string) => str.normalize('NFD').replace(/\p{Diacritic}+/gu, '');
const toKey = (str: string) =>
  removeDiacritics(String(str || ''))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const chapterKeyFromTitle = (title: string, subjectId: string) => {
  const t = removeDiacritics(String(title || '')).toLowerCase();
  
  // Mapping spécifique pour SVT basé sur la structure "Chapitre X"
  if (subjectId === 'svt') {
    // Mapping par numéro de chapitre pour SVT
    if (t.includes('chapitre 1') || t === 'chapitre 1') return 'le-volcanisme';
    if (t.includes('chapitre 2') || t === 'chapitre 2') return 'la-formation-des-roches-magmatiques';
    if (t.includes('chapitre 3') || t === 'chapitre 3') return 'les-seismes-et-la-structure-du-globe';
    if (t.includes('chapitre 4') || t === 'chapitre 4') return 'les-ressources-naturelles';
    if (t.includes('chapitre 5') || t === 'chapitre 5') return 'la-digestion-et-absorption';
    
    // Fallback: mapping par mots-clés dans le titre
    if (t.includes('volcanisme') || t.includes('volcan')) return 'le-volcanisme';
    if ((t.includes('formation') && (t.includes('roche') || t.includes('magmatique'))) || 
        (t.includes('roche') && t.includes('magmatique'))) return 'la-formation-des-roches-magmatiques';
    if (t.includes('seisme') || t.includes('séisme') || 
        (t.includes('structure') && t.includes('globe')) ||
        t.includes('tectonique')) return 'les-seismes-et-la-structure-du-globe';
    if (t.includes('ressource') && (t.includes('naturelle') || t.includes('gestion') || t.includes('durable'))) return 'les-ressources-naturelles';
    if (t.includes('digestion') || t.includes('absorption') || 
        (t.includes('intestinal') && t.includes('humain'))) return 'la-digestion-et-absorption';
  }
  
  // Mapping pour Mathématiques par numéro de chapitre
  if (subjectId === 'mathematiques') {
    if (t.includes('chapitre 1')) return 'geometrie';
    if (t.includes('chapitre 2')) return 'algebre';
    if (t.includes('chapitre 3')) return 'probabilites';
    if (t.includes('chapitre 4')) return 'statistiques';
    // Fallback par mots-clés
    if (t.includes('fonction')) return 'algebre';
    if (t.includes('geom')) return 'geometrie';
    if (t.includes('algebr')) return 'algebre';
    if (t.includes('probabilit')) return 'probabilites';
    if (t.includes('statistique')) return 'statistiques';
  }
  
  // Mapping pour Physique-Chimie par numéro de chapitre
  if (subjectId === 'physique-chimie') {
    if (t.includes('chapitre 1')) return 'etats-matiere';
    if (t.includes('chapitre 2')) return 'masse-volumique-densite';
    if (t.includes('chapitre 3')) return 'ondes';
    if (t.includes('chapitre 4')) return 'circuits';
    if (t.includes('chapitre 5')) return 'optique';
    // Fallback par mots-clés
    if (t.includes('electric') || t.includes('circuit')) return 'circuits';
    if (t.includes('etat') && (t.includes('matiere') || t.includes('matière'))) return 'etats-matiere';
    if (t.includes('masse') && (t.includes('volumique') || t.includes('densite') || t.includes('densité'))) return 'masse-volumique-densite';
    if (t.includes('onde')) return 'ondes';
    if (t.includes('optique') || t.includes('lumiere') || t.includes('lumière')) return 'optique';
  }
  
  // Repli générique - normaliser le titre en clé
  return toKey(title);
};

// Composant d'affichage dynamique de la simulation depuis la base
function SimulationPracticeDB({ chapterId }: { chapterId: number }) {
  const [simulationUrl, setSimulationUrl] = React.useState<string | null>(null);
  const [simulationTitle, setSimulationTitle] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchSimulation() {
      const { data, error } = await supabase
        .from('ressources')
        .select('simulation_url, titre')
        .eq('id', chapterId)
        .single();
      if (data) {
        setSimulationUrl(data.simulation_url);
        setSimulationTitle(data.titre);
      }
    }
    if (chapterId) fetchSimulation();
  }, [chapterId]);

  return (
    <div>
      <h2>{simulationTitle || 'Simulation'}</h2>
      {simulationUrl ? (
        <iframe
          src={simulationUrl}
          title={simulationTitle || 'Simulation'}
          width="100%"
          height="600"
          allowFullScreen
          style={{ border: 'none', background: '#f8f8f8' }}
        />
      ) : (
        <div>Aucune simulation disponible pour cette leçon.</div>
      )}
    </div>
  );
}

export default function Simulations() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  
  const [selectedSubject, setSelectedSubject] = React.useState<Subject | null>(null);
  const [selectedChapter, setSelectedChapter] = React.useState<string>('');
  const [selectedSim, setSelectedSim] = React.useState<string>('');
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  // Données dynamiques - chapitres depuis ressources comme dans Apprendre
  const [chaptersFromDb, setChaptersFromDb] = React.useState<SimChapter[]>([]);
  const [loadingChapters, setLoadingChapters] = React.useState<boolean>(false);

  const goBack = () => {
    navigate('/dashboard?panel=practice');
  };

  const toggleFullscreen = () => {
    if (!iframeRef.current) return;

    if (!document.fullscreenElement) {
      iframeRef.current.requestFullscreen().catch(err => {
        console.error('Erreur lors de l\'activation du plein écran:', err);
      });
    } else {
      document.exitFullscreen().catch(err => {
        console.error('Erreur lors de la sortie du plein écran:', err);
      });
    }
  };

  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Helper: obtenir la liste des simulations pour (matière, chapitre)
  const getChapterSimulations = React.useCallback((subjectId: string, chapterId: string): SimulationItem[] => {
    const subject = simulationsBySubjectChapter[subjectId];
    if (!subject) return [];
    const sims = subject[chapterId];
    return Array.isArray(sims) ? sims : [];
  }, []);

  // Charger les chapitres pour la matière sélectionnée (exactement comme dans Apprendre)
  React.useEffect(() => {
    const loadChapters = async () => {
      if (!selectedSubject) {
        setChaptersFromDb([]);
        return;
      }
      setLoadingChapters(true);
      try {
        // Même requête que dans Apprendre - sans filtrage par catégorie pour simulations
        const { data, error } = await supabase
          .from('ressources')
          .select('id, chapter_title, titre')
          .eq('subject', selectedSubject.id)
          .not('chapter_title', 'is', null)
          .neq('chapter_title', '')
          .order('id', { ascending: true });

        if (error) throw error;

        const rows = (data as Array<{ id?: number; chapter_title?: string | null; titre?: string | null }>) || [];
        console.log('🔍 Données brutes des chapitres depuis Supabase:', rows);
        
        // Build map: chapter -> { first resource title, count } comme dans Apprendre
        const map = new Map<string, { resourceTitle?: string; count: number }>();
        for (const r of rows) {
          const chap = (r.chapter_title || '').toString().trim();
          if (!chap) continue;
          const prev = map.get(chap);
          if (!prev) {
            map.set(chap, { resourceTitle: r.titre || undefined, count: 1 });
          } else {
            map.set(chap, { resourceTitle: prev.resourceTitle, count: prev.count + 1 });
          }
        }
        
        console.log('🗺️ Map des chapitres construite:', Array.from(map.entries()));
        
        // Convertir en format pour simulations avec vérification des simulations disponibles
        const items = Array.from(map.entries()).map(([chapter, meta]) => {
          const chapterKey = chapterKeyFromTitle(chapter, selectedSubject.id);
          const simulations = getChapterSimulations(selectedSubject.id, chapterKey);
          
          // Utiliser le titre de la ressource comme titre principal (comme dans Apprendre)
          const displayTitle = meta.resourceTitle || chapter;
          
          return {
            id: chapterKey,
            title: displayTitle, // Utiliser le titre de la ressource au lieu du chapter_title générique
            originalChapter: chapter, // Garder l'original pour le debug
            resourceTitle: meta.resourceTitle,
            count: meta.count,
            hasSimulations: simulations.length > 0
          };
        });
        
        setChaptersFromDb(items);
        console.log('📚 Chapitres chargés pour simulations:', items);
      } catch (err) {
        console.error('Erreur chargement chapitres:', err);
        setChaptersFromDb([]);
      } finally {
        setLoadingChapters(false);
      }
    };
    loadChapters();
  }, [selectedSubject, getChapterSimulations]);

  // Obtenir la simulation sélectionnée
  const selectedSimData = React.useMemo(() => {
    if (!selectedSubject || !selectedChapter || !selectedSim) return null;
    return getChapterSimulations(selectedSubject.id, selectedChapter).find(s => s.id === selectedSim) || null;
  }, [selectedSubject, selectedChapter, selectedSim, getChapterSimulations]);

  const currentChapter = React.useMemo(() => (
    chaptersFromDb.find(c => c.id === selectedChapter) || null
  ), [chaptersFromDb, selectedChapter]);

  return (
    <div className={`relative min-h-screen bg-gradient-to-br from-teal-50 to-cyan-100 ${isMobile ? 'pt-0 pb-12' : 'pt-0 pb-8'}`}>
      {/* Header compact */}
      <div className="bg-teal-400 text-white py-0 -mt-1 mb-2">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={goBack}
                className="text-white hover:bg-teal-500"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Retour
              </Button>
              <div className="h-4 w-px bg-teal-300" />
              <h1 className="text-lg font-bold">Labo Virtuel - Simulations PhET</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        <Card className="bg-white rounded-2xl shadow-sm p-4 md:p-6">
          {/* Sélecteur de matière */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">1. Choisir une matière</h3>
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ${isMobile ? 'sm:gap-4' : 'sm:gap-6'}`}>
              {senegalSubjects.map((subject) => (
                <Card key={subject.id} className="cursor-pointer bg-white rounded-2xl shadow-sm hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 ease-out">
                  <CardHeader className={`${isMobile ? 'p-3' : 'p-6'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`${isMobile ? 'p-2' : 'p-3'} bg-primary/10 rounded-lg flex-shrink-0`}>
                          {React.cloneElement(subject.icon as React.ReactElement, {
                            className: isMobile ? 'h-5 w-5' : 'h-8 w-8'
                          })}
                        </div>
                        <div className="min-w-0 flex-1">
                          <CardTitle className={`${isMobile ? 'text-sm leading-tight' : 'text-lg leading-tight'}`}>
                            {subject.name}
                          </CardTitle>
                        </div>
                      </div>
                      <ChevronRight className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'} text-muted-foreground flex-shrink-0`} />
                    </div>
                  </CardHeader>
                  <CardContent className={`${isMobile ? 'px-3 pb-3' : 'p-6 pt-0'}`}>
                    <Button
                      className="w-full"
                      onClick={() => {
                        setSelectedSubject(subject);
                        setSelectedChapter('');
                        setSelectedSim('');
                      }}
                    >
                      Pratiquer
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Sélecteur de chapitre */}
          {selectedSubject && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                2. Choisir un chapitre ({selectedSubject.name})
              </h3>
              {loadingChapters ? (
                <div className="text-center py-8 text-gray-600">Chargement des chapitres…</div>
              ) : chaptersFromDb.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>Aucun chapitre trouvé pour cette matière.</p>
                  <p className="text-sm mt-2">Vérifiez que des ressources existent dans la base de données.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {chaptersFromDb.map((chapter) => (
                    <button
                      key={chapter.id}
                      onClick={() => {
                        if (chapter.hasSimulations) {
                          setSelectedChapter(chapter.id);
                          setSelectedSim('');
                        }
                      }}
                      disabled={!chapter.hasSimulations}
                      className={`p-3 rounded-lg border-2 transition-all text-left ${
                        !chapter.hasSimulations
                          ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                          : selectedChapter === chapter.id
                          ? 'border-teal-400 bg-teal-50 text-teal-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700 cursor-pointer'
                      }`}
                    >
                      <div className="font-medium">{chapter.title}</div>
                      <div className="text-sm text-gray-500">
                        {chapter.hasSimulations 
                          ? `${getChapterSimulations(selectedSubject.id, chapter.id).length} simulation(s) disponible(s)`
                          : 'Pas disponible pour le moment'
                        }
                      </div>
                      {/* debug info removed */}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Liste des simulations */}
          {selectedChapter && selectedSubject && (
            <SimulationsFromDB 
              subjectId={selectedSubject.id} 
              chapterKey={selectedChapter} 
              selectedSim={selectedSim} 
              setSelectedSim={setSelectedSim} 
            />
          )}
// Nouveau composant pour afficher les simulations depuis la base
interface SimulationsFromDBProps {
  subjectId: string;
  chapterKey: string;
  selectedSim: string;
  setSelectedSim: (id: string) => void;
}
function SimulationsFromDB({ subjectId, chapterKey, selectedSim, setSelectedSim }: SimulationsFromDBProps) {
  const [simulations, setSimulations] = React.useState<Array<{id: number, titre: string, description?: string, simulation_url?: string}>>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    async function fetchSims() {
      setLoading(true);
      const { data, error } = await supabase
        .from('ressources')
        .select('id, titre, description, simulation_url')
        .eq('chapter_title', chapterKey)
        .eq('subject', subjectId)
        .not('simulation_url', 'is', null)
        .neq('simulation_url', '')
        .order('id', { ascending: true });
      setSimulations(data || []);
      setLoading(false);
    }
    fetchSims();
  }, [subjectId, chapterKey]);

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Chargement des simulations…</div>;
  }
  if (!simulations.length) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Aucune simulation disponible pour ce chapitre.</p>
        <p className="text-sm mt-2">Bientôt disponible...</p>
      </div>
    );
  }
  return (
    <div className="mb-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">3. Choisir une simulation</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {simulations.map((sim) => (
          <div
            key={sim.id}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
              selectedSim === String(sim.id)
                ? 'border-teal-400 bg-teal-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedSim(String(sim.id))}
          >
            <h4 className="font-medium text-gray-800 mb-2">{sim.titre}</h4>
            <p className="text-sm text-gray-600 mb-3">{sim.description || ''}</p>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-teal-100 text-teal-700 rounded text-xs">Simulation DB</span>
              <span className="px-2 py-1 bg-teal-100 text-teal-700 rounded text-xs">Gratuit</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

          {/* Simulation dynamique depuis la base de données */}
          {selectedSimData && (
            <SimulationPracticeDB chapterId={parseInt(selectedSimData.id)} />
          )}
          
          {/* Messages d'accueil et de sélection */}
          {!selectedSubject && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🧪</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Bienvenue dans le Labo Virtuel
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Choisissez une matière pour accéder aux simulations interactives correspondantes. 
                Ces simulations proviennent de PhET (Université du Colorado), GeoGebra et Desmos, 
                et sont organisées exactement comme dans la section Apprendre, par matière et chapitre.
              </p>
              <div className="flex justify-center gap-4 mt-6">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">PhET</span>
                  <span className="text-sm text-gray-500">Physique & Sciences</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">GeoGebra</span>
                  <span className="text-sm text-gray-500">Mathématiques</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">Desmos</span>
                  <span className="text-sm text-gray-500">Graphiques</span>
                </div>
              </div>
            </div>
          )}

          {selectedSubject && !selectedChapter && (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">
                {React.cloneElement(selectedSubject.icon, { className: 'h-16 w-16 mx-auto' })}
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {selectedSubject.name}
              </h3>
              <p className="text-gray-600">
                Sélectionnez un chapitre pour voir les simulations disponibles.
              </p>
            </div>
          )}

          {selectedSubject && selectedChapter && !selectedSim && (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">⚗️</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                {currentChapter?.title || selectedChapter}
              </h3>
              <p className="text-gray-600">
                Sélectionnez une simulation pour commencer à expérimenter.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
