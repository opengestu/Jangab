// import { useLocation } from 'react-router-dom'; // useNavigate est déjà importé
// Composant Modal simple
function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-xl shadow-lg p-6 relative min-w-[350px] max-w-[90vw] max-h-[90vh] overflow-auto">
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-xl">×</button>
        {children}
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

// Composant d'affichage dynamique de la simulation depuis la base
function SimulationPracticeDB({ chapterId }: { chapterId: number }) {
  const [simulationUrl, setSimulationUrl] = React.useState<string | null>(null);
  const [simulationTitle, setSimulationTitle] = React.useState<string | null>(null);
  const [htmlContent, setHtmlContent] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    async function fetchSimulation() {
      setLoading(true);
      const { data, error } = await supabase
        .from('ressources')
        .select('simulation_url, titre')
        .eq('id', chapterId)
        .single();
      if (data && data.simulation_url) {
        setSimulationUrl(data.simulation_url);
        setSimulationTitle(data.titre);
        
        // Récupérer le contenu HTML pour l'afficher dans srcdoc
        try {
          const response = await fetch(data.simulation_url);
          const html = await response.text();
          setHtmlContent(html);
        } catch (err) {
          console.error('Erreur lors du chargement du HTML:', err);
        }
      }
      setLoading(false);
    }
    if (chapterId) fetchSimulation();
  }, [chapterId]);

  return (
    <div className="mb-6">
      <div className="relative w-full overflow-hidden rounded-xl border bg-black/5">
        <div className="flex items-center justify-between p-3 bg-gray-50 border-b">
          <h4 className="font-medium text-gray-800">
            🌋 {simulationTitle || 'Simulation'}
          </h4>
          <div className="text-sm text-gray-500">
            Simulation interactive
          </div>
        </div>
        {loading ? (
          <div className="text-center py-12 text-gray-600">
            <div className="animate-pulse text-4xl mb-4">🌋</div>
            <p>Chargement de la simulation volcanique...</p>
          </div>
        ) : htmlContent ? (
          <div className="relative w-full h-[600px] md:h-[800px] bg-gradient-to-b from-sky-100 to-blue-200">
            <iframe
              srcDoc={htmlContent}
              title={simulationTitle || 'Simulation'}
              className="w-full h-full"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
              allowFullScreen
              style={{ 
                border: 'none', 
                background: 'linear-gradient(to bottom, #87CEEB 0%, #4682B4 100%)',
                borderRadius: '0 0 12px 12px'
              }}
            />
          </div>
        ) : simulationUrl ? (
          <iframe
            src={simulationUrl}
            title={simulationTitle || 'Simulation'}
            className="w-full h-[500px] md:h-[700px]"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            allowFullScreen
            loading="lazy"
            style={{ border: 'none', background: '#ffffff' }}
          />
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>Aucune simulation disponible pour cette leçon.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Nouveau composant pour afficher les simulations depuis la base
interface SimulationsFromDBProps {
  subjectId: string;
  chapterKey: string;
  selectedSim: string;
  setSelectedSim: (id: string) => void;
}

function SimulationsFromDB({ subjectId, chapterKey, selectedSim, setSelectedSim }: SimulationsFromDBProps) {
  const [simulations, setSimulations] = React.useState<Array<{id: number, titre: string, simulation_url: string | null}>>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    async function fetchSims() {
      setLoading(true);
      const { data, error } = await supabase
        .from('ressources')
        .select('id, titre, simulation_url')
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

export default function Simulations() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  // Pour le modal
  const [modalOpen, setModalOpen] = React.useState(false);
  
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
        
        // Convertir en format pour simulations avec vérification des simulations disponibles
        const items = Array.from(map.entries()).map(([chapter, meta]) => {
          const chapterKey = chapter;
          
          // Utiliser le titre de la ressource comme titre principal (comme dans Apprendre)
          const displayTitle = meta.resourceTitle || chapter;
          
          return {
            id: chapterKey,
            title: displayTitle, // Utiliser le titre de la ressource au lieu du chapter_title générique
            originalChapter: chapter, // Garder l'original pour le debug
            resourceTitle: meta.resourceTitle,
            count: meta.count,
            hasSimulations: true // Sera vérifié par SimulationsFromDB
          };
        });
        
        setChaptersFromDb(items);
      } catch (err) {
        console.error('Erreur chargement chapitres:', err);
        setChaptersFromDb([]);
      } finally {
        setLoadingChapters(false);
      }
    };
    loadChapters();
  }, [selectedSubject]);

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

          {/* Sélecteur de chapitre avec ouverture du modal */}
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
                        setSelectedChapter(chapter.id);
                        setSelectedSim('');
                        setModalOpen(true);
                      }}
                      className={`p-3 rounded-lg border-2 transition-all text-left ${
                        selectedChapter === chapter.id
                          ? 'border-teal-400 bg-teal-50 text-teal-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700 cursor-pointer'
                      }`}
                    >
                      <div className="font-medium">{chapter.title}</div>
                      <div className="text-sm text-gray-500">
                        Simulations disponibles
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Modal pour la liste des simulations */}
          <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
            {selectedChapter && selectedSubject && (
              <SimulationsFromDB 
                subjectId={selectedSubject.id} 
                chapterKey={selectedChapter} 
                selectedSim={selectedSim} 
                setSelectedSim={(id) => {
                  setSelectedSim(id);
                  setModalOpen(false);
                  navigate(`/practice/simulation/${id}`);
                }}
              />
            )}
          </Modal>

          {/* Simulation dynamique depuis la base de données */}
          {selectedSim && (
            <SimulationPracticeDB chapterId={parseInt(selectedSim)} />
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
                Ces simulations proviennent directement de la base de données.
              </p>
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