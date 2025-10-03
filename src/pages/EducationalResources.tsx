import PdfViewer from '@/components/resources/PdfViewer';
import CourseReader from '@/components/resources/CourseReader';
import H5PQuiz from '@/components/resources/H5PQuiz';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/components/auth/useAuth';
import { useIsMobile } from '@/hooks/use-mobile';
import { useLearningStyleAssessment } from '@/hooks/useLearningStyleAssessment';
import { useEducationLevel } from '@/hooks/useEducationLevel';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  BookOpen, 
  Video, 
  FileText, 
  Brain, 
  CheckSquare, 
  MapPin, 
  ChevronRight, 
  Star, 
  ArrowLeft,
  ChevronLeft,
  Play,
  Clock,
  Target,
  File,
  Eye
} from 'lucide-react';
import { senegalSubjects, Subject, Chapter, Module } from '@/data/courseStructure';
import { BackButton } from '@/components/ui/back-button';
import Resource from '@/types/resource';

export default function EducationalResources({ embedded = false, onAtRootChange }: { embedded?: boolean; onAtRootChange?: (isAtRoot: boolean) => void } = { embedded: false }) {
  const { user } = useAuth();
  // Toujours appeler le hook ici - utiliser year au lieu de level pour la comparaison
  const { year: userLevel } = useEducationLevel();
  const isMobile = useIsMobile();
  const { existingAssessment, isLoading } = useLearningStyleAssessment();
  
  // Navigation state
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [chaptersFromDb, setChaptersFromDb] = useState<Array<{ chapter: string; resourceTitle?: string; count?: number }>>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  // Supabase resources state  
  const [supabaseResources, setSupabaseResources] = useState<Resource[]>([]);
  const [loadingResources, setLoadingResources] = useState(false);
  // Internal reader state
  const [readerResource, setReaderResource] = useState<Resource | null>(null);
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [readerBlobUrl, setReaderBlobUrl] = useState<string | null>(null);
  const [isReaderFullscreen, setIsReaderFullscreen] = useState(false);
  const [readerResolvedUrl, setReaderResolvedUrl] = useState<string | null>(null);
  // Image zoom level for image resources in reader (1 = fit, >1 = zoomed)
  const [imageZoom, setImageZoom] = useState<number>(1);
  const [selectedResourceType, setSelectedResourceType] = useState<string | null>(null);

  // Optional header image availability (used to show a custom back image if present in public/assets)
  const [headerImgAvailable, setHeaderImgAvailable] = useState(false);
  useEffect(() => {
    let mounted = true;
    const img = new Image();
    img.src = '/assets/header-back.png';
    img.onload = () => { if (mounted) setHeaderImgAvailable(true); };
    img.onerror = () => { if (mounted) setHeaderImgAvailable(false); };
    return () => { mounted = false; };
  }, []);

  // Notify parent whether we are at the root of the embedded resources view
  useEffect(() => {
    const isAtRoot = !selectedSubject && !selectedCategory && !selectedChapter && !selectedModule && !selectedResourceType && !isReaderOpen;
    if (typeof onAtRootChange === 'function') onAtRootChange(isAtRoot);
  }, [selectedSubject, selectedCategory, selectedChapter, selectedModule, selectedResourceType, isReaderOpen, onAtRootChange]);

  // Fonction de chargement des ressources avec useCallback
  const loadSupabaseResources = useCallback(async () => {
    if (!selectedSubject) return;
    
    setLoadingResources(true);
    try {
      let query = supabase
        .from('ressources')
        .select('*')
        .order('created_at', { ascending: false });

      // Filtrer par catégorie seulement si une catégorie est sélectionnée
      if (selectedCategory) {
        query = query.eq('category', selectedCategory);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erreur lors du chargement des ressources:', error);
        return;
      }

      console.log(`📁 Ressources chargées ${selectedCategory ? `pour ${selectedCategory}` : 'toutes'}:`, data?.length || 0);
      setSupabaseResources(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des ressources:', error);
    } finally {
      setLoadingResources(false);
    }
  }, [selectedSubject, selectedCategory]);

  // Ouvre une matière: sélectionne la matière et charge la liste des chapitres
  const handleOpenSubject = useCallback(async (subject: Subject) => {
    setSelectedSubject(subject);

    // Load chapter list from Supabase (same logic as the previous "Commencer" button)
    const subjectKey = subject.id || subject.name;
    try {
      // Fetch both chapter_title and a representative resource titre
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await (supabase as any)
        .from('ressources')
        .select('id, chapter_title, titre')
        .eq('subject', subjectKey)
        .order('id', { ascending: true });
      const dataRows = (res.data as Array<{ id?: number; chapter_title?: string | null; titre?: string | null }> | null) || [];
      const map = new Map<string, string | undefined>();
      for (const r of dataRows) {
        const chapRaw = r.chapter_title || '';
        const chap = chapRaw.toString().trim();
        if (!chap) continue;
        if (!map.has(chap)) {
          map.set(chap, r.titre || undefined);
        }
      }
      const items = Array.from(map.entries()).map(([chapter, resourceTitle]) => ({ chapter, resourceTitle }));
      setChaptersFromDb(items);
    } catch (err) {
      console.error('Erreur chargement chapitres depuis Supabase', err);
      setChaptersFromDb([]);
    }
  }, []);

  // Catégories connues par matière (fallback pour affichage même sans données DB)
  const knownCategories = useMemo<Record<string, string[]>>(
    () => ({
      svt: ['sciences-vie', 'sciences-terre'],
      mathematiques: ['numerique', 'geometrie'],
      'physique-chimie': ['physique', 'chimie'],
    }),
    []
  );

  // Reset navigation when the selected subject changes
  useEffect(() => {
    // Clear deeper selections when switching subject
    setSelectedCategory(null);
    setChaptersFromDb([]);
    setSelectedChapter(null);
    setSelectedResourceType(null);
  }, [selectedSubject]);

  // Charger dynamiquement les catégories distinctes pour la matière sélectionnée
  useEffect(() => {
    if (!selectedSubject) {
      setCategories([]);
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from('ressources')
        .select('category')
        .eq('subject', selectedSubject.id)
        .not('category', 'is', null)
        .neq('category', '');
      if (!error && Array.isArray(data)) {
        // Extraire les catégories uniques (filtrage JS)
        const rows = (data as unknown) as Array<{ category: unknown }>;
        const cats = Array.from(
          new Set(
            rows
              .map((r) => (typeof r.category === 'string' ? r.category : ''))
              .filter((v): v is string => Boolean(v))
          )
        );
        // Fusionner avec les catégories connues pour cette matière (pour toujours afficher les boutons attendus)
        const extras = selectedSubject ? (knownCategories[selectedSubject.id] || []) : [];
        const merged = Array.from(new Set([...cats, ...extras]));
  setCategories(merged);
      } else {
        const extras = selectedSubject ? (knownCategories[selectedSubject.id] || []) : [];
        setCategories([...extras]);
      }
    })();
  }, [selectedSubject, knownCategories]);

  useEffect(() => {
    if (selectedSubject) {
      loadSupabaseResources();
    }
  }, [selectedSubject, selectedCategory, loadSupabaseResources]);

  // Charger dynamiquement les chapitres selon la matière sélectionnée
  useEffect(() => {
    if (!selectedSubject) {
      setChaptersFromDb([]);
      return;
    }
    (async () => {
      let query = supabase
        .from('ressources')
        .select('id, chapter_title, titre, level')
        .eq('subject', selectedSubject.id)
        .not('chapter_title', 'is', null)
        .neq('chapter_title', '');

      // Filtrer par catégorie seulement si une catégorie est sélectionnée
      if (selectedCategory) {
        query = query.eq('category', selectedCategory);
      }

      // IMPORTANT: Filtrer par niveau de l'utilisateur pour éviter les mélanges
      // Réactiver le filtrage avec normalisation pour corriger le problème de titre
      if (userLevel) {
        // Normaliser le niveau utilisateur pour la comparaison
        const normalizedUserLevel = userLevel.toLowerCase()
          .replace(/è/g, 'e')
          .replace(/é/g, 'e')
          .replace(/à/g, 'a')
          .replace(/ç/g, 'c')
          .trim();
        query = query.eq('level', normalizedUserLevel);
      }

      const res = await query.order('id', { ascending: true });
      const { data, error } = res;
      if (!error && Array.isArray(data)) {
        const rows = (data as unknown) as Array<{ id?: number; chapter_title?: string | null; titre?: string | null }>;
        // Build map: chapter -> { first resource title, count }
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
        const items = Array.from(map.entries()).map(([chapter, meta]) => ({ chapter, resourceTitle: meta.resourceTitle, count: meta.count }));
        setChaptersFromDb(items);
        
        // Charger toutes les ressources pour le filtrage par niveau
        loadSupabaseResources();
      } else {
        setChaptersFromDb([]);
      }
    })();
  }, [selectedSubject, selectedCategory, userLevel, loadSupabaseResources]);

  // Load user favorites and progress (moved up to respect hooks rules)
  useEffect(() => {
    if (user?.id) {
      const savedFavorites = localStorage.getItem(`favorites_${user.id}`);
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
      const savedProgress = localStorage.getItem(`progress_${user.id}`);
      if (savedProgress) setCompletedModules(new Set(JSON.parse(savedProgress)));
    }
    // NOTE: we intentionally don't auto-load resources for the subject here.
    // Selecting a subject should first show its chapters; clicking a chapter will load resources for that chapter.
  }, [user, selectedSubject]);

  // Gérer l'affichage de la barre de navigation pendant la lecture plein écran (moved up to respect hooks rules)
  useEffect(() => {
    const bottomNav = document.querySelector('nav[class*="fixed bottom-0"]') as HTMLElement;
    if (bottomNav) {
      if (isReaderFullscreen) {
        bottomNav.style.display = 'none';
      } else {
        bottomNav.style.display = '';
      }
    }
    
    // Gérer le viewport mobile pour le mode plein écran
    if (isMobile) {
      const viewportMeta = document.querySelector('meta[name="viewport"]') as HTMLMetaElement;
      if (isReaderFullscreen) {
        if (viewportMeta) {
          viewportMeta.setAttribute('data-original-content', viewportMeta.content);
          viewportMeta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
        }
        // Empêcher le scroll du body
        document.body.style.overflow = 'hidden';
      } else {
        if (viewportMeta && viewportMeta.getAttribute('data-original-content')) {
          viewportMeta.content = viewportMeta.getAttribute('data-original-content') || 'width=device-width, initial-scale=1.0';
          viewportMeta.removeAttribute('data-original-content');
        }
        // Restaurer le scroll du body
        document.body.style.overflow = '';
      }
    }
    
    // Cleanup quand le composant se démonte
    return () => {
      if (bottomNav) {
        bottomNav.style.display = '';
      }
      if (isMobile) {
        document.body.style.overflow = '';
        const viewportMeta = document.querySelector('meta[name="viewport"]') as HTMLMetaElement;
        if (viewportMeta && viewportMeta.getAttribute('data-original-content')) {
          viewportMeta.content = viewportMeta.getAttribute('data-original-content') || 'width=device-width, initial-scale=1.0';
          viewportMeta.removeAttribute('data-original-content');
        }
      }
    };
  }, [isReaderFullscreen, isMobile]);

  // Affichage dynamique :
  // 1. Si aucune matière sélectionnée, afficher la liste des matières (déjà existant)
  // 2. Si matière sélectionnée et pas de catégorie sélectionnée, afficher les catégories
  // 3. Si catégorie sélectionnée, afficher les chapitres

  let dynamicContent: React.ReactNode = null;
  if (selectedSubject && categories.length > 0 && !selectedCategory) {
    dynamicContent = (
      <div className={`${isMobile ? '' : 'px-4 py-8'}`}>
        {/* Bouton Retour desktop - en dehors et au-dessus du contenu */}
        {!isMobile && (
          <div className="mb-8 max-w-4xl mx-auto">
            <button
              onClick={() => setSelectedSubject(null)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Retour</span>
            </button>
          </div>
        )}

        {/* Grille centrée des catégories */}
        <div className={`flex flex-col items-center ${isMobile ? 'gap-4 px-3 pt-8 pb-6' : 'gap-6 max-w-4xl mx-auto'} w-full`}>
          {categories.map((cat) => {
            const label = cat === 'sciences-vie' ? '🧬 Sciences de la vie' :
                          cat === 'sciences-terre' ? '🌍 Sciences de la terre' :
                          cat === 'numerique' ? '🔢 Numérique' :
                          cat === 'geometrie' ? '📐 Géométrie' :
                          cat === 'physique' ? '⚡ Physique' :
                          cat === 'chimie' ? '🧪 Chimie' :
                          cat;
            const icon = label.split(' ')[0];
            const text = label.replace(/^\S+\s?/, '').trim() || label;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`w-full ${
                  isMobile 
                    ? 'rounded-2xl py-3 bg-gradient-to-br from-cyan-400 to-teal-500 flex-col gap-2' 
                    : 'max-w-2xl bg-white px-8 py-6 rounded-2xl border border-gray-100 hover:border-primary/30 flex-row gap-6'
                } shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] flex items-center focus:outline-none focus:ring-2 focus:ring-primary/40`}
              >
                <span className={`flex items-center justify-center ${
                  isMobile 
                    ? 'w-12 h-12 bg-white/20 rounded-2xl text-3xl' 
                    : 'w-16 h-16 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl text-3xl'
                } flex-shrink-0 shadow-sm`}>
                  {icon}
                </span>
                <span className={`font-bold ${
                  isMobile 
                    ? 'text-base text-white text-center' 
                    : 'text-xl text-gray-800'
                }`}>
                  {text}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  } else if (selectedSubject && selectedCategory && chaptersFromDb.length > 0 && !selectedChapter) {
    console.log('DEBUG: Affichage des chapitres. chaptersFromDb.length:', chaptersFromDb.length, 'supabaseResources.length:', supabaseResources.length);
    
    // Normaliser les chaînes pour gérer les accents et la casse
    const normalizeLevel = (level: string) => {
      return level.toLowerCase()
        .replace(/è/g, 'e')
        .replace(/é/g, 'e')
        .replace(/à/g, 'a')
        .replace(/ç/g, 'c')
        .trim();
    };
    
    // Filtrer les chapitres pour n'afficher que ceux qui ont au moins une ressource du bon niveau ET de la bonne catégorie
    // Afficher les chapitres qui ont au moins une ressource du niveau de l'élève et de la catégorie sélectionnée
    const chaptersWithLevel = chaptersFromDb.filter(ch => {
      // Récupérer toutes les ressources de ce chapitre ET du niveau de l'utilisateur ET de la catégorie
      const chapterResources = supabaseResources.filter(r => {
        const sameChapter = (r.chapter_title || '').trim() === ch.chapter.trim();
        // Vérifier aussi que la ressource est du bon niveau
        const rightLevel = r.level && userLevel ? 
          normalizeLevel(r.level) === normalizeLevel(userLevel) : 
          !r.level && !userLevel; // Correspondance stricte
        // Vérifier aussi que la ressource appartient à la catégorie sélectionnée
        const rightCategory = r.category === selectedCategory;
        return sameChapter && rightLevel && rightCategory;
      });
      
      console.log('🧩 Debug filtrage chapitre avec niveau et catégorie:', {
        chapterName: ch.chapter,
        userLevel,
        selectedCategory,
        totalResources: supabaseResources.length,
        chapterResourcesCount: chapterResources.length,
        chapterResourceIds: chapterResources.map(r => ({ 
          id: r.id, 
          title: r.titre, 
          level: r.level, 
          category: r.category,
          chapter_title: r.chapter_title 
        }))
      });
      
      // Afficher le chapitre seulement s'il a des ressources du bon niveau
      return chapterResources.length > 0;
    });
    dynamicContent = (
      <div className="w-full">
        {/* Header mobile avec bouton retour */}
        {isMobile && (
          <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
            <div className="flex items-center px-4 py-3">
              <button
                onClick={() => setSelectedCategory(null)}
                className="w-10 h-10 rounded-full border-2 border-gray-800 flex items-center justify-center hover:bg-gray-100 transition-colors"
                aria-label="Retour"
              >
                <ChevronLeft className="h-5 w-5 text-gray-800 stroke-[2.5]" />
              </button>
              <h1 className="flex-1 text-center text-lg font-semibold text-gray-900 pr-10">
                {selectedSubject.name}
              </h1>
            </div>
          </div>
        )}
        
        <div className={`flex justify-center ${isMobile ? 'px-4 py-6' : 'px-4 py-6'}`}>
          {/* Cadre blanc centré englobant tous les chapitres */}
          <div className={`w-full max-w-6xl bg-white ${isMobile ? '' : 'rounded-3xl shadow-lg'} p-6 md:p-10`}>
            <div className={`grid ${isMobile ? 'gap-4 grid-cols-1' : 'gap-6 grid-cols-1 md:grid-cols-2'}`}>
            {chaptersWithLevel.map((ch) => (
              <Card
                key={`${ch.chapter}-${userLevel}-${selectedCategory}`}
                onClick={() => setSelectedChapter({ id: ch.chapter, title: ch.chapter, modules: [] })}
                role="button"
                className="w-full bg-gray-50 rounded-2xl shadow-sm hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 overflow-hidden border border-gray-100 hover:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
              >
                <CardHeader className={`${isMobile ? 'px-4 py-4' : 'px-6 py-5'}`}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      {/* Show full chapter title in one line where possible, allow wrapping if needed */}
                      {(() => {
                        const fullTitle = ch.resourceTitle ? `${ch.chapter} : ${ch.resourceTitle}` : ch.chapter;
                        return (
                          <div>
                            <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold leading-snug text-gray-900`}>{fullTitle}</h3>
                            <div className="text-sm text-muted-foreground mt-1.5">{`(${userLevel})`}</div>
                          </div>
                        );
                      })()}
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <ChevronRight className="h-6 w-6 text-muted-foreground" />
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
            </div>
          </div>
        </div>
      </div>
    );
  } else if (selectedSubject && selectedCategory && chaptersFromDb.length === 0 && !selectedChapter) {
    dynamicContent = (
      <div className="p-4">
        {isMobile && (
          <div className="mb-3">
            <BackButton
              className="text-sm"
              onClick={() => setSelectedCategory(null)}
              label="← Retour aux catégories"
            />
          </div>
        )}
  {/* Chapitres list — title removed */}
        <p className="text-muted-foreground mb-4">Aucun chapitre disponible pour cette catégorie pour le moment.</p>
      </div>
    );
  }

  if (dynamicContent) {
    const isAtRoot = !selectedSubject && !selectedCategory && !selectedChapter && !selectedModule && !selectedResourceType && !isReaderOpen;
    const showCategoriesView = selectedSubject && !selectedCategory;
    
    return (
      <div className={`${embedded ? '' : 'min-h-screen'} ${isMobile ? 'bg-white -mt-16' : 'bg-background p-6'} flex flex-col`}>
        {/* Header uniquement sur mobile pour la vue des catégories */}
        {!isAtRoot && showCategoriesView && isMobile && (
          <header className="bg-white border-b sticky top-0 z-10 shadow-sm w-full">
            <div className="flex items-center px-4 py-3">
              <button
                onClick={() => setSelectedSubject(null)}
                className="w-10 h-10 rounded-full border-2 border-gray-800 flex items-center justify-center hover:bg-gray-100 transition-colors"
                aria-label="Retour"
              >
                <ChevronLeft className="h-5 w-5 text-gray-800 stroke-[2.5]" />
              </button>
              <h1 className="flex-1 text-center text-lg font-semibold text-gray-900 pr-10">
                {selectedSubject?.name}
              </h1>
            </div>
          </header>
        )}

        {/* Header pour les autres vues (non-catégories) */}
        {!isAtRoot && !showCategoriesView && !isMobile && (
          <header className="bg-white border-b mb-4 w-full">
            <div className="max-w-6xl mx-auto px-4 py-3 flex justify-start">
              {headerImgAvailable ? (
                <button
                  onClick={() => {
                    if (selectedModule) setSelectedModule(null);
                    else if (selectedChapter) { setSelectedChapter(null); setSelectedResourceType(null); }
                    else if (selectedCategory) setSelectedCategory(null);
                    else if (selectedSubject) setSelectedSubject(null);
                  }}
                  className="flex items-center gap-2 p-0 bg-transparent border-0"
                >
                  <img src="/assets/header-back.png" alt="Retour" className="h-6" />
                </button>
                ) : (
                <div className="flex items-center">
                  <BackButton
                    className="text-sm"
                    onClick={() => {
                      // navigate back based on depth
                      if (selectedModule) setSelectedModule(null);
                      else if (selectedChapter) { setSelectedChapter(null); setSelectedResourceType(null); }
                      else if (selectedCategory) setSelectedCategory(null);
                      else if (selectedSubject) setSelectedSubject(null);
                    }}
                    label={selectedModule ? '← Retour aux modules' : selectedChapter ? '← Retour aux catégories' : selectedCategory ? '← Retour aux catégories' : '← Retour'}
                  />
                </div>
              )}
            </div>
          </header>
        )}

        <div className={`w-full flex justify-center ${isMobile && !showCategoriesView ? 'px-2 py-3' : ''}`}>
          <div className="w-full max-w-6xl">{dynamicContent}</div>
        </div>
      </div>
    );
  }

  const getPlayableUrl = async (res: Resource): Promise<string> => {
    const original = resolveResourceUrl(res);
    if (!original) return '';

    // Try a lightweight HEAD request to check Content-Type and Accept-Ranges
    try {
      const head = await fetch(original, { method: 'HEAD', mode: 'cors' });
      if (head && head.ok) {
        const ct = head.headers.get('content-type') || '';
        const ar = head.headers.get('accept-ranges') || '';
        if (/video\//i.test(ct) || /application\/octet-stream/i.test(ct) || /\.mp4$/i.test(original)) {
          return original;
        }
        // If server supports byte ranges it's likely a direct file and playable
        if (ar && ar.toLowerCase() === 'bytes') return original;
      }
    } catch (err) {
      // HEAD may fail cross-origin — ignore and continue to signed-url attempts
      console.warn('HEAD request failed or was blocked', err);
    }

    // If URL looks like Supabase storage, try to create a signed URL
    try {
      const match = original.match(/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/(.+)$/i);
      if (match) {
        const bucket = match[1];
        const path = decodeURIComponent(match[2]);
        // expires in 1 hour
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any).storage.from(bucket).createSignedUrl(path, 60 * 60);
        if (!error && data?.signedUrl) return data.signedUrl as string;
      } else if (original.includes('/object/public/')) {
        const after = original.split('/object/public/')[1] || '';
        const parts = after.split('/');
        const bucket = parts.shift();
        const path = parts.join('/');
        if (bucket && path) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const { data, error } = await (supabase as any).storage.from(bucket).createSignedUrl(path, 60 * 60);
          if (!error && data?.signedUrl) return data.signedUrl as string;
        }
      }
    } catch (err) {
      console.warn('Signed URL generation failed', err);
    }

    // fallback to original URL
    return original;
  };

  const openInReader = async (res: Resource) => {
    // If admin provided HTML content, create a blob URL to sandbox it in an iframe
    const html = (res as Resource & { content?: string })?.content;
    if (typeof html === 'string' && /<\/?[a-z][\s\S]*>/i.test(html)) {
      try {
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        setReaderBlobUrl(url);
      } catch (err) {
        console.error('Erreur création blob HTML', err);
        setReaderBlobUrl(null);
      }
    } else {
      setReaderBlobUrl(null);
    }
    // reset any previously resolved URL and open reader UI quickly
    setReaderResolvedUrl(null);
    setReaderResource(res);
    setIsReaderOpen(true);
  setImageZoom(1);
    // Sur mobile, ouvrir automatiquement en plein écran pour éviter les débordements
    if (isMobile) {
      setIsReaderFullscreen(true);
    }

    // attempt to find a playable URL (HEAD check, signed URL for Supabase)
    try {
      const playable = await getPlayableUrl(res);
      if (playable) setReaderResolvedUrl(playable);
    } catch (err) {
      console.warn('Error resolving playable url', err);
    }
  };

  const closeReader = () => {
  setIsReaderOpen(false);
    setReaderResource(null);
  setIsReaderFullscreen(false);
    if (readerBlobUrl) {
      try {
        URL.revokeObjectURL(readerBlobUrl);
      } catch (e) {
        console.warn('Erreur lors de la libération de l\'URL blob:', e);
      }
      setReaderBlobUrl(null);
    }
  };

  const resolveResourceUrl = (res?: Resource) => {
    let resolved = res?.file_url || res?.url || '';
    if (resolved && !/^https?:\/\//i.test(resolved)) {
      if (resolved.includes('.')) resolved = `https://${resolved}`;
    }
    return resolved;
  };

  // Helper to detect common image URLs
  const isImageUrl = (url?: string, fileNameHint?: string) => {
    const s = (url || fileNameHint || '').toLowerCase();
    return /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(s);
  };

  // Helpers to detect Vimeo and YouTube IDs from URLs
  const extractVimeoId = (url?: string) => {
    if (!url) return null;
    try {
      const m = url.match(/(?:vimeo\.com\/(?:video\/)?)([0-9]+)/i);
      return m ? m[1] : null;
    } catch (e) { return null; }
  };

  const extractYouTubeId = (url?: string) => {
    if (!url) return null;
    try {
      const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,11})/i);
      return m ? m[1] : null;
    } catch (e) { return null; }
  };

  // Helper to detect if URL is a direct video file link (Mega, Drive, etc.)
  const isDirectVideoLink = (url?: string) => {
    if (!url) return false;
    // Check for common video file extensions or known direct video hosting patterns
    return (
      /\.(mp4|webm|ogg|avi|mov|mkv|m4v)(\?|$)/i.test(url) ||
      url.includes('mega.nz') ||
      url.includes('drive.google.com') ||
      url.includes('dropbox.com') ||
      url.includes('onedrive.live.com') ||
      url.includes('cloudinary.com') ||
      // Add other direct video hosting services
      /\/file\/[^/]+\.(mp4|webm|ogg)/i.test(url)
    );
  };

  // Helper to detect services that need special iframe handling (Mega, Drive, etc.)
  const needsSpecialIframe = (url?: string) => {
    if (!url) return false;
    return (
      url.includes('mega.nz') ||
      url.includes('drive.google.com') ||
      url.includes('dropbox.com') ||
      url.includes('onedrive.live.com')
    );
  };

  // Helper to convert Mega URLs to embeddable format
  const getMegaEmbedUrl = (url?: string) => {
    if (!url || !url.includes('mega.nz')) return url;
    
    // Convert different Mega URL formats to embed format
    // mega.nz/file/ABC123 -> mega.nz/embed/ABC123
    // mega.nz/#!ABC123!DEF456 -> mega.nz/embed#!ABC123!DEF456
    
    if (url.includes('/file/')) {
      return url.replace('/file/', '/embed/');
    }
    if (url.includes('/#!')) {
      return url.replace('/#!', '/embed#!');
    }
    if (url.includes('#!') && !url.includes('/embed')) {
      return url.replace('mega.nz', 'mega.nz/embed');
    }
    
    return url;
  };

  const toggleFavorite = (moduleId: string) => {
    if (!user?.id) return;
    
    const newFavorites = favorites.includes(moduleId) 
      ? favorites.filter(id => id !== moduleId) 
      : [...favorites, moduleId];
    setFavorites(newFavorites);
    localStorage.setItem(`favorites_${user.id}`, JSON.stringify(newFavorites));
    toast.success(newFavorites.includes(moduleId) ? "Ajouté aux favoris" : "Retiré des favoris");
  };

  const markModuleComplete = (moduleId: string) => {
    if (!user?.id) return;
    
    const newCompleted = new Set(completedModules);
    newCompleted.add(moduleId);
    setCompletedModules(newCompleted);
    localStorage.setItem(`progress_${user.id}`, JSON.stringify([...newCompleted]));
    toast.success("Module terminé !");
  };

  const getModuleIcon = (type: string) => {
    switch (type) {
      case 'cours': return <FileText className="h-4 w-4" />;
      case 'images': return <MapPin className="h-4 w-4" />;
      case 'videos': return <Video className="h-4 w-4" />;
      case 'exercices': return <Brain className="h-4 w-4" />;
      case 'quiz': return <CheckSquare className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  const getModuleTypeLabel = (type: string) => {
    const labels = {
      'text': 'Cours',
      'texte': 'Textes',
      'images': 'Images & Schémas',
      'video': 'Vidéos',
      'videos': 'Vidéos',
      'exercice': 'Exercices',
      'exercise': 'Exercices',
      'exercices': 'Exercices',
      'quiz': 'Quiz',
      'file': 'Interpretations',
      'interpretation': 'Interpretations'
    };
    return labels[type as keyof typeof labels] || type;
  };

  // Composant pour afficher les ressources Supabase
  const SupabaseResourcesView = ({ subject, showHeader = true, showBackToSubjects = true, resourceType, onBackToTypes, selectedChapter }: { subject: Subject; showHeader?: boolean; showBackToSubjects?: boolean; resourceType?: string | null; onBackToTypes?: () => void; selectedChapter?: Chapter | null }) => {
    // Filtrer les ressources selon le niveau de l'élève - utiliser year au lieu de level
    const { year: userLevel } = useEducationLevel();
    // Helper pour comparer le niveau
        const matchesLevel = (resourceLevel: string | undefined) => {
          // Logique stricte mais intelligente
          if (!resourceLevel && !userLevel) return true; // Ressources génériques pour utilisateurs sans niveau
          if (!resourceLevel || !userLevel) return false; // Pas de correspondance partielle
          // Normaliser les chaînes pour gérer les accents et la casse
          const normalizeLevel = (level: string) => {
            return level.toLowerCase()
              .replace(/è/g, 'e')
              .replace(/é/g, 'e')
              .replace(/à/g, 'a')
              .replace(/ç/g, 'c')
              .trim();
          };
          return normalizeLevel(resourceLevel) === normalizeLevel(userLevel);
    };
    return (
      <div className={`${isMobile ? 'space-y-3' : 'space-y-4'}`}>
        {/* Back handled by page header */}

        {/* Back handled by page header */}

        {showHeader && (
          <div className={`${isMobile ? 'mb-4' : 'mb-6'}`}>
            <h2 className={`${isMobile ? 'text-lg font-bold mb-1' : 'text-2xl font-bold mb-2'}`}>{subject.name}</h2>
            <p className={`${isMobile ? 'text-xs' : 'text-base'} text-muted-foreground`}>Ressources disponibles pour cette matière{resourceType ? ` • ${getModuleTypeLabel(resourceType)}` : ''}</p>
          </div>
        )}

        {!isReaderOpen && (
          <>
            {loadingResources ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : (() => {
              // Filtrer par type, par niveau et par chapitre pour vérifier s'il y a des ressources
              const filteredResources = supabaseResources.filter(r => {
                // Filtrer par type si spécifié
                if (resourceType && r.type !== resourceType) return false;
                
                // Filtrer par niveau
                if (!matchesLevel(r.level === null ? undefined : r.level)) return false;
                
                // Filtrer par chapitre si spécifié
                if (selectedChapter) {
                  const resourceChapter = (r.chapter_title || '').trim();
                  const selectedChapterTitle = (selectedChapter.title || '').trim();
                  if (resourceChapter !== selectedChapterTitle) return false;
                }
                
                return true;
              });

              // Si aucune ressource après filtrage, afficher le message
              if (filteredResources.length === 0) {
                return (
                  <div className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                        <FileText className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-lg font-semibold text-gray-700">Ce contenu sera bientôt disponible</p>
                      <p className="text-sm text-gray-500">Nous travaillons à ajouter de nouvelles ressources</p>
                    </div>
                  </div>
                );
              }

              return (
                <Card className={`rounded-2xl bg-white shadow-sm ${isMobile ? 'p-2' : 'p-4'} relative`}>
                  {/* Back button placed at top-left of the white card */}
                  {(typeof onBackToTypes === 'function' || typeof setSelectedResourceType === 'function') && (
                    <div className="absolute top-3 left-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (typeof onBackToTypes === 'function') {
                            onBackToTypes();
                          } else {
                            setSelectedResourceType(null);
                            setSelectedChapter(null);
                          }
                        }}
                      >
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Retour
                      </Button>
                    </div>
                  )}
                  <div className={`grid ${isMobile ? 'gap-3' : 'gap-4'}`}>
                    {(() => {
                      // Utiliser les ressources déjà filtrées
                      const resources = filteredResources;
                    // Group by chapter_title so related resources show under the same card
                    const groups: Record<string, Resource[]> = {};
                    for (const r of resources) {
                      const raw = (r.chapter_title || selectedChapter?.title || 'Untitled') as string;
                      const key = raw.toString().trim() || 'Untitled';
                      if (!groups[key]) groups[key] = [];
                      groups[key].push(r);
                    }

                    // Render each resource as its own card so multiple resources are shown separately.
                    return resources.map((r) => {
                      // Définir les couleurs selon le type
                      const typeColors = {
                        file: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-200' },
                        video: { bg: 'bg-red-50', icon: 'text-red-600', border: 'border-red-200' },
                        text: { bg: 'bg-green-50', icon: 'text-green-600', border: 'border-green-200' },
                        cours: { bg: 'bg-green-50', icon: 'text-green-600', border: 'border-green-200' },
                        exercise: { bg: 'bg-orange-50', icon: 'text-orange-600', border: 'border-orange-200' },
                        quiz: { bg: 'bg-purple-50', icon: 'text-purple-600', border: 'border-purple-200' }
                      };
                      const colors = typeColors[r.type as keyof typeof typeColors] || typeColors.file;

                      return (
                        <div key={`supabase_${r.id}`} className="group relative bg-white rounded-3xl border-2 border-gray-100 hover:border-primary/30 shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden">
                          <div className={`${isMobile ? 'p-6' : 'p-6'}`}>
                            {/* En-tête avec icône et titre */}
                            <div className={`flex items-start ${isMobile ? 'gap-3' : 'gap-4'} mb-4`}>
                              <div className={`flex-shrink-0 ${colors.bg} ${isMobile ? 'w-14 h-14' : 'w-16 h-16'} rounded-2xl flex items-center justify-center shadow-sm border-2 ${colors.border}`}>
                                {(r.type === 'file' || r.type === 'interpretation') && <File className={`${isMobile ? 'h-7 w-7' : 'h-8 w-8'} ${colors.icon}`} />}
                                {r.type === 'video' && <Video className={`${isMobile ? 'h-7 w-7' : 'h-8 w-8'} ${colors.icon}`} />}
                                {(r.type === 'cours' || r.type === 'text') && <FileText className={`${isMobile ? 'h-7 w-7' : 'h-8 w-8'} ${colors.icon}`} />}
                                {r.type === 'exercise' && <CheckSquare className={`${isMobile ? 'h-7 w-7' : 'h-8 w-8'} ${colors.icon}`} />}
                                {r.type === 'quiz' && <Brain className={`${isMobile ? 'h-7 w-7' : 'h-8 w-8'} ${colors.icon}`} />}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <h3 className={`${isMobile ? 'text-base' : 'text-2xl'} font-bold text-gray-900 ${isMobile ? 'mb-3' : 'mb-2'} line-clamp-2`}>
                                  {r.titre || r.chapter_title || 'Untitled'}
                                </h3>
                                {!isMobile && r.description && (
                                  <p className="text-sm text-gray-600 line-clamp-2">
                                    {r.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Métadonnées (tags) */}
                            {!isMobile && (
                              <div className="flex flex-wrap gap-2 mb-5">
                                {r.category && (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-green-700 text-xs font-semibold">
                                    {r.category === 'sciences-vie' && '🧬'}
                                    {r.category === 'sciences-terre' && '🌍'}
                                    {r.category === 'numerique' && '🔢'}
                                    {r.category === 'geometrie' && '📐'}
                                    {r.category === 'physique' && '⚡'}
                                    {r.category === 'chimie' && '🧪'}
                                    <span>
                                      {r.category === 'sciences-vie' ? 'Sciences de la vie' : 
                                       r.category === 'sciences-terre' ? 'Sciences de la terre' : 
                                       r.category === 'numerique' ? 'Numérique' :
                                       r.category === 'geometrie' ? 'Géométrie' :
                                       r.category === 'physique' ? 'Physique' :
                                       r.category === 'chimie' ? 'Chimie' : r.category}
                                    </span>
                                  </span>
                                )}
                                {r.subject && (
                                  <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 text-xs font-medium">
                                    {r.subject}
                                  </span>
                                )}
                                {r.level && (
                                  <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
                                    {r.level}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Boutons d'action */}
                            <div className={`flex ${isMobile ? 'items-center gap-2' : 'items-center gap-3'}`}>
                              {r.type !== 'file' && r.type !== 'interpretation' && (
                                <Button 
                                  className={`w-full ${isMobile ? 'h-10' : 'h-12'} rounded-xl bg-gradient-to-r from-primary to-cyan-500 text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300`}
                                  onClick={() => openInReader(r)}
                                >
                                  <Play className={`${isMobile ? 'h-4 w-4 mr-1.5' : 'h-5 w-5 mr-2'}`} />
                                  <span className={isMobile ? 'text-sm' : ''}>Commencer</span>
                                </Button>
                              )}

                              {(r.file_url || r.url) && (r.type === 'file' || r.type === 'interpretation') && (
                                <Button 
                                  variant="outline"
                                  className={`w-full ${isMobile ? 'h-10' : 'h-12'} rounded-xl border-2 border-gray-200 hover:border-primary hover:bg-primary/5 font-semibold transition-all duration-300`}
                                  onClick={() => openInReader(r)}
                                >
                                  <Eye className={`${isMobile ? 'h-4 w-4 mr-1.5' : 'h-5 w-5 mr-2'}`} />
                                  <span className={isMobile ? 'text-sm' : ''}>Voir</span>
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    });
                    })()}
                  </div>
                </Card>
              );
            })()}
          </>
        )}

        {/* Inline internal reader (affiché dans la page) */}
        {isReaderOpen && readerResource && (
          isReaderFullscreen ? (
            // Fullscreen overlay - optimisé pour prendre tout l'écran avec meilleure lisibilité
            <div className={`fixed inset-0 z-50 bg-gray-50 flex flex-col ${isMobile ? 'mobile-fullscreen' : ''}`}>
              <div className={`${isMobile ? 'p-3 py-3' : 'p-5'} flex items-center justify-between border-b bg-white shadow-sm flex-shrink-0`}>
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <CardTitle className={`${isMobile ? 'text-base font-semibold' : 'text-xl font-bold'} truncate text-gray-900`}>
                    {readerResource.titre || 'Lecture'}
                  </CardTitle>
                  {readerResolvedUrl === null && (
                    <Badge variant="outline" className={`${isMobile ? 'text-xs' : 'text-sm'}`}>Résolution…</Badge>
                  )}
                  {readerResolvedUrl && readerResolvedUrl !== (readerBlobUrl || resolveResourceUrl(readerResource)) && (
                    <Badge variant="secondary" className={`${isMobile ? 'text-xs' : 'text-sm'}`}>URL signée</Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {!isMobile && (
                    <Button variant="ghost" size="default" className="text-sm px-4 hover:bg-gray-100" onClick={() => setIsReaderFullscreen(false)}>
                      Retour
                    </Button>
                  )}
                  <Button variant="ghost" size="default" className={`${isMobile ? 'text-base px-3' : 'text-sm px-4'} hover:bg-gray-100`} onClick={closeReader}>
                    {isMobile ? '✕' : 'Fermer'}
                  </Button>
                </div>
              </div>
              <div className="flex-1 w-full overflow-hidden">{/* Contenu prend l'espace restant sans scroll ni padding */}
                {(() => {
                  const src = readerResolvedUrl || readerBlobUrl || resolveResourceUrl(readerResource);
                  if (!src) return (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center p-8">
                        <p className="text-lg text-gray-500">Aucune ressource URL disponible</p>
                      </div>
                    </div>
                  );
                  
                  // Si c'est un service qui nécessite un iframe spécial (Mega, Drive, etc.)
                  if (needsSpecialIframe(src)) {
                    const embedUrl = getMegaEmbedUrl(src);
                    return (
                      <iframe
                        src={embedUrl}
                        title={readerResource.titre || 'Vidéo'}
                        className="w-full h-full border-0"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
                        onError={() => {
                          console.error('Iframe blocked, trying fallback');
                          // Si l'iframe échoue, essayer le lecteur vidéo natif quand même
                        }}
                      />
                    );
                  }
                  
                  // Si c'est un cours (HTML structuré), utiliser CourseReader avec sommaire
                  const isCourse = readerResource.type === 'text' || readerResource.type === 'cours';
                  const looksLikeHtml = src.toLowerCase().includes('.html') || 
                                       src.toLowerCase().includes('.htm') ||
                                       src.startsWith('blob:'); // Les blobs contiennent souvent du HTML
                  
                  // Pour les types 'text' et 'cours', on suppose que c'est du HTML même sans extension
                  const shouldUseCourseReader = isCourse && (looksLikeHtml || readerBlobUrl);
                  
                  if (shouldUseCourseReader) {
                    return (
                      <CourseReader
                        url={src}
                        title={readerResource.titre || 'Cours'}
                        isMobile={isMobile}
                      />
                    );
                  }

                  // Si c'est un quiz H5P, utiliser H5PQuiz
                  if (readerResource.type === 'quiz') {
                    return (
                      <H5PQuiz
                        url={src}
                        title={readerResource.titre || 'Quiz'}
                        resourceId={readerResource.id?.toString()}
                        showStats={true}
                      />
                    );
                  }

                  // Si c'est un PowerPoint/ODP, utiliser Office Online Viewer
                  const isPowerPoint = /\.(pptx?|odp)$/i.test((readerResource.file_name || src || '')); 
                  if (isPowerPoint) {
                    const officeUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(src)}`;
                    return (
                      <iframe
                        src={officeUrl}
                        title={readerResource.titre || 'Présentation'}
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    );
                  }

                  // Si c'est une image, l'afficher en plein écran avec zoom
                  const looksLikeImage = isImageUrl(src, readerResource.file_name ?? undefined);
                  if (looksLikeImage) {
                    return (
                      <div className="w-full h-full bg-black flex items-center justify-center">
                        <img
                          src={src}
                          alt={readerResource.titre || 'Image'}
                          className="max-w-none select-none"
                          style={{
                            transform: `scale(${imageZoom})`,
                            transition: 'transform 200ms ease',
                            // Ensure the image fits initially
                            maxHeight: '100%',
                            maxWidth: imageZoom === 1 ? '100%' : undefined,
                            objectFit: imageZoom === 1 ? 'contain' : undefined,
                          }}
                          onClick={() => {
                            // Toggle zoom on tap for mobile convenience
                            setImageZoom((z) => (z === 1 ? 2 : 1));
                          }}
                        />
                      </div>
                    );
                  }

                  // Si c'est un PDF, utiliser PdfViewer (pdfjs) pour contourner X-Frame-Options
                  const isPdf = (readerResource.file_name || src || '').toLowerCase().includes('.pdf');
                  if ((readerResource.type === 'file' || readerResource.type === 'interpretation') && isPdf) {
                    return <PdfViewer url={src} style={{ height: '100%', width: '100%' }} />;
                  }


                  // Prefer Vimeo/YouTube iframe when possible, otherwise prefer native <video> for mp4 URLs
                  const vimeoId = extractVimeoId(src);
                  const ytId = extractYouTubeId(src);
                  if (vimeoId) {
                    return (
                      <iframe
                        src={`https://player.vimeo.com/video/${vimeoId}`}
                        title={readerResource.titre || 'Vimeo'}
                        className="w-full h-full border-0"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                      />
                    );
                  }
                  if (ytId) {
                    return (
                      <iframe
                        src={`https://www.youtube.com/embed/${ytId}`}
                        title={readerResource.titre || 'YouTube'}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    );
                  }

                  // Force native video player for direct video links (Mega, Drive, etc.) to avoid new tab opening
                  const isDirect = isDirectVideoLink(src);
                  const isVideoFull = isDirect || (readerResource.type === 'video') || /(\.mp4|video\/mp4)$/i.test(src);
                  if (isVideoFull) {
                    return (
                      <div className="w-full h-full bg-black flex items-center justify-center">
                        <video
                          controls
                          playsInline
                          className="w-full h-full object-contain"
                          src={src}
                          crossOrigin="anonymous"
                          onError={(e) => {
                            console.error('Video playback error', e, src);
                            toast.error('Lecture vidéo impossible dans l’encart — ouverture dans un nouvel onglet.');
                            window.open(src, '_blank', 'noopener');
                          }}
                        >
                          Votre navigateur ne supporte pas la balise vidéo. <a href={src} target="_blank" rel="noreferrer">Ouvrir la ressource</a>
                        </video>
                      </div>
                    );
                  }

                  return (
                    <iframe
                      src={src}
                      title={readerResource.titre || 'Ressource'}
                      className="w-full h-full border-0"
                      sandbox="allow-forms allow-same-origin allow-scripts allow-popups"
                      onError={() => {
                        toast.error('Impossible d’afficher la ressource dans l’iframe — ouverture dans un nouvel onglet.');
                        window.open(src, '_blank', 'noopener');
                      }}
                    />
                  );
                })()}
              </div>
            </div>
          ) : (
            <div className={`${isMobile ? 'mt-4' : 'mt-6'}`}>
              <Card className="w-full">
                <CardHeader className={`${isMobile ? 'p-3' : 'p-6'}`}>
                  <div className={`flex ${isMobile ? 'flex-col gap-2' : 'items-center justify-between'} w-full`}>
                    <CardTitle className={`${isMobile ? 'text-sm' : 'text-lg'}`}>
                      {readerResource.titre || 'Lecture'}
                    </CardTitle>
                    <div className={`flex items-center gap-2 ${isMobile ? 'w-full' : ''}`}>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`${isMobile ? 'flex-1' : ''}`}
                        onClick={() => setIsReaderFullscreen(true)}
                      >
                        Plein écran
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`${isMobile ? 'flex-1' : ''}`}
                        onClick={closeReader}
                      >
                        Fermer
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className={`${isMobile ? 'p-3' : 'p-6'}`}>
                  {(() => {
                      const src = readerResolvedUrl || readerBlobUrl || resolveResourceUrl(readerResource);
                      if (!src) return <div className="p-8 text-center text-muted-foreground">Aucune ressource URL disponible</div>;
                      
                      // Si c'est un service qui nécessite un iframe spécial (Mega, Drive, etc.)
                      const isCourseInline = readerResource.type === 'text' || readerResource.type === 'cours';
                      const looksLikeHtmlInline = src.toLowerCase().includes('.html') || 
                                                  src.toLowerCase().includes('.htm') ||
                                                  src.startsWith('blob:');
                      const shouldUseCourseReaderInline = isCourseInline && (looksLikeHtmlInline || readerBlobUrl);
                      
                      if (shouldUseCourseReaderInline) {
                        return (
                          <div style={{ height: isMobile ? '60vh' : '70vh' }} className="w-full">
                            <CourseReader 
                              url={src} 
                              title={readerResource.titre || 'Cours'} 
                              isMobile={isMobile}
                            />
                          </div>
                        );
                      }

                      // Si c'est un quiz H5P
                      if (readerResource.type === 'quiz') {
                        return (
                          <div style={{ height: isMobile ? '60vh' : '70vh' }} className="w-full">
                            <H5PQuiz
                              url={src}
                              title={readerResource.titre || 'Quiz'}
                              resourceId={readerResource.id?.toString()}
                              showStats={true}
                            />
                          </div>
                        );
                      }

                      // PowerPoint/ODP (inline) via Office Online Viewer
                      const isPowerPointInline = /\.(pptx?|odp)$/i.test((readerResource.file_name || src || ''));
                      if (isPowerPointInline) {
                        const officeUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(src)}`;
                        return (
                          <div style={{ height: isMobile ? '60vh' : '70vh' }} className="w-full">
                            <iframe
                              src={officeUrl}
                              title={readerResource.titre || 'Présentation'}
                              className="w-full h-full border-0"
                              allowFullScreen
                            />
                          </div>
                        );
                      }

                      if (needsSpecialIframe(src)) {
                        const embedUrl = getMegaEmbedUrl(src);
                        return (
                          <div style={{ height: isMobile ? '50vh' : '70vh' }} className="w-full">
                            <iframe
                              src={embedUrl}
                              title={readerResource.titre || 'Vidéo'}
                              className="w-full h-full border-0"
                              allow="autoplay; fullscreen; picture-in-picture"
                              allowFullScreen
                              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
                              onError={() => {
                                console.error('Iframe blocked, trying fallback');
                              }}
                            />
                          </div>
                        );
                      }
                      
                      const looksLikeImageInline = isImageUrl(src, readerResource.file_name ?? undefined);
                      if (looksLikeImageInline) {
                        return (
                          <div style={{ height: isMobile ? '60vh' : '70vh' }} className="w-full bg-black flex items-center justify-center">
                            <img
                              src={src}
                              alt={readerResource.titre || 'Image'}
                              className="max-w-none select-none"
                              style={{
                                transform: `scale(${imageZoom})`,
                                transition: 'transform 200ms ease',
                                maxHeight: '100%',
                                maxWidth: imageZoom === 1 ? '100%' : undefined,
                                objectFit: imageZoom === 1 ? 'contain' : undefined,
                              }}
                              onClick={() => setImageZoom((z) => (z === 1 ? 2 : 1))}
                            />
                          </div>
                        );
                      }

                      const isPdf = (readerResource.file_name || src || '').toLowerCase().includes('.pdf');
                      if ((readerResource.type === 'file' || readerResource.type === 'interpretation') && isPdf) {
                        return (
                          <div style={{ height: isMobile ? '50vh' : '70vh' }} className="w-full">
                            <PdfViewer url={src} style={{ height: '100%' }} />
                          </div>
                        );
                      }


                      // Prefer Vimeo/YouTube iframe when possible, otherwise native <video>
                      const vimeoIdInline = extractVimeoId(src);
                      const ytIdInline = extractYouTubeId(src);
                      if (vimeoIdInline) {
                        return (
                          <div style={{ height: isMobile ? '50vh' : '70vh' }} className="w-full">
                            <iframe
                              src={`https://player.vimeo.com/video/${vimeoIdInline}`}
                              title={readerResource.titre || 'Vimeo'}
                              className="w-full h-full border-0"
                              allow="autoplay; fullscreen; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        );
                      }
                      if (ytIdInline) {
                        return (
                          <div style={{ height: isMobile ? '50vh' : '70vh' }} className="w-full">
                            <iframe
                              src={`https://www.youtube.com/embed/${ytIdInline}`}
                              title={readerResource.titre || 'YouTube'}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        );
                      }

                      // Force native video player for direct video links (Mega, Drive, etc.) to avoid new tab opening
                      const isDirectInline = isDirectVideoLink(src);
                      const isVideoInline = isDirectInline || (readerResource.type === 'video') || /(\.mp4|video\/mp4)$/i.test(src);
                      if (isVideoInline) {
                        return (
                          <div style={{ height: '70vh' }} className="w-full bg-black flex items-center justify-center">
                            <video
                              controls
                              playsInline
                              className="w-full h-full object-contain"
                              src={src}
                              crossOrigin="anonymous"
                              onError={(e) => {
                                console.error('Video playback error', e, src);
                                toast.error('Lecture vidéo impossible dans l’encart — ouverture dans un nouvel onglet.');
                                window.open(src, '_blank', 'noopener');
                              }}
                            >
                              Votre navigateur ne supporte pas la balise vidéo. <a href={src} target="_blank" rel="noreferrer">Ouvrir la ressource</a>
                            </video>
                          </div>
                        );
                      }

                      return (
                        <div style={{ height: '70vh' }} className="w-full">
                          <iframe
                            src={src}
                            title={readerResource.titre || 'Ressource'}
                            className="w-full h-full border"
                            sandbox="allow-forms allow-same-origin allow-scripts allow-popups"
                            onError={() => {
                              toast.error('Impossible d’afficher la ressource dans l’iframe — ouverture dans un nouvel onglet.');
                              window.open(src, '_blank', 'noopener');
                            }}
                          />
                        </div>
                      );
                  })()}
                </CardContent>
              </Card>
            </div>
          )
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className={`${embedded ? '' : 'min-h-screen'} bg-background flex items-center justify-center`}>
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Vue sélection des matières
  if (!selectedSubject) {
    return (
      <div className={`${embedded ? '' : 'min-h-screen'} bg-background ${isMobile ? 'px-3 py-4' : 'p-6 pt-12'}`}>
        {!embedded && !isMobile && (
          <div className="mb-6">
            <BackButton className="text-sm" onClick={() => window.history.back()} />
          </div>
        )}

        <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'} max-w-6xl mx-auto`}>
          {senegalSubjects.map((subject) => (
            <button
              key={subject.id}
              onClick={() => handleOpenSubject(subject)}
              className={`${
                isMobile 
                  ? 'rounded-2xl py-3 px-4 bg-gradient-to-br from-cyan-400 to-teal-500' 
                  : 'rounded-2xl p-6 bg-white border-2 border-gray-100 hover:border-primary/30'
              } shadow-md hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50 w-full`}
            >
              <div className={`flex ${isMobile ? 'flex-col' : 'flex-row'} items-center ${isMobile ? 'gap-2' : 'gap-4 justify-between'}`}>
                <div className={`flex ${isMobile ? 'flex-col' : 'flex-row'} items-center gap-3 ${isMobile ? 'flex-1' : ''}`}>
                  <div className={`${isMobile ? 'w-12 h-12 bg-white/20' : 'w-14 h-14 bg-primary/10'} rounded-2xl flex items-center justify-center flex-shrink-0`}>
                    {React.cloneElement(subject.icon as React.ReactElement, {
                      className: isMobile ? 'h-6 w-6 text-white' : 'h-7 w-7 text-primary'
                    })}
                  </div>
                  <div className={`min-w-0 ${isMobile ? 'text-center' : 'text-left flex-1'}`}>
                    <h3 className={`${isMobile ? 'text-base font-bold text-white' : 'text-lg font-bold text-gray-900'} leading-tight`}>
                      {subject.name}
                    </h3>
                    {!isMobile && (
                      <p className="text-sm text-gray-600 mt-1">{subject.description}</p>
                    )}
                  </div>
                </div>
                {!isMobile && (
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-all duration-300">
                      <ChevronRight className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Vue chapitres d'une matière: afficher la liste des chapitres et permettre de cliquer pour charger les ressources
  if (selectedSubject && !selectedChapter) {
    return (
      <div className={`${embedded ? '' : 'min-h-screen'} ${isMobile ? 'bg-white -mt-16' : 'bg-background p-6'}`}>
        {/* Header mobile avec bouton retour et titre */}
        {isMobile && (
          <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
            <div className="flex items-center px-4 py-3">
              <button
                onClick={() => setSelectedSubject(null)}
                className="w-10 h-10 rounded-full border-2 border-gray-800 flex items-center justify-center hover:bg-gray-100 transition-colors -ml-2"
                aria-label="Retour"
              >
                <ChevronLeft className="h-5 w-5 text-gray-800 stroke-[2.5]" />
              </button>
              <h1 className="flex-1 text-center text-lg font-semibold text-gray-900 pr-8">
                {selectedSubject.name}
              </h1>
            </div>
          </div>
        )}

        {/* Bouton retour desktop - en dehors de la card blanche */}
        {!isMobile && (
          <div className="mb-6 max-w-6xl mx-auto">
            <button
              onClick={() => setSelectedSubject(null)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Retour aux catégories</span>
            </button>
          </div>
        )}

        {/* Card blanche contenant tout le contenu */}
        <div className={`bg-white ${isMobile ? 'min-h-screen' : 'rounded-3xl shadow-lg'} ${isMobile ? 'px-4 pt-4' : 'p-4'} max-w-6xl mx-auto`}>
          {/* Titre et description */}
          {!isMobile && (
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold mb-3">{selectedSubject.name}</h2>
              <p className="text-base text-muted-foreground">Sélectionnez un chapitre pour voir les ressources associées</p>
            </div>
          )}

          {/* Sous-titre mobile */}
          {isMobile && (
            <div className="mb-5 pt-4 text-center">
              <p className="text-sm text-muted-foreground">Sélectionnez un chapitre</p>
            </div>
          )}

          {/* Grille des chapitres */}
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-4 px-2' : 'grid-cols-2 gap-5'}`}>
          {
            // Build a typed list of chapters to show: either from DB (strings) or from the subject's static chapters
            (() => {
              type ChapterItem = { id: string; title: string; modules?: unknown[]; subtitle?: string };
              const chaptersToShow: ChapterItem[] = chaptersFromDb.length > 0
                ? // When chapters come from Supabase we set the subtitle so it can be shown
                  chaptersFromDb.map(item => ({ id: item.chapter, title: item.chapter, subtitle: item.resourceTitle }))
                : (selectedSubject.chapters || []).map(c => {
                    const ch = c as unknown as { id: string | number; title: string; modules?: unknown[] };
                    return { id: String(ch.id), title: ch.title, modules: ch.modules };
                  });

              return chaptersToShow.map((chapter: ChapterItem) => (
                <button
                  key={chapter.id || chapter.title}
                  onClick={() => {
                    const chapterTitle = chapter.title as string;
                    loadSupabaseResources().then(() => {
                      setSelectedChapter({ id: chapterTitle, title: chapterTitle, modules: [] } as Chapter);
                    });
                  }}
                  className={`group cursor-pointer ${
                    isMobile 
                      ? 'rounded-2xl py-4 px-5 bg-gradient-to-br from-cyan-400 to-teal-500' 
                      : 'rounded-2xl p-6 bg-white border-2 border-gray-100 hover:border-primary/30'
                  } shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] w-full text-left focus:outline-none focus:ring-2 focus:ring-primary/50`}
                >
                  <div className={`flex ${isMobile ? 'flex-col' : 'flex-row'} items-center ${isMobile ? 'gap-2 text-center' : 'justify-between gap-3'}`}>
                    {isMobile && (
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      {isMobile ? (
                        <h3 className="leading-relaxed text-white text-left"> 
                          <span className="font-bold text-[15px] block">
                            {chapter.title.split(':')[0]}:
                          </span>
                          {chapter.title.includes(':') && (
                            <span className="font-normal text-[13px] block mt-1">
                              {chapter.title.split(':').slice(1).join(':').trim()}
                            </span>
                          )}
                        </h3>
                      ) : (
                        <h3 className="text-xl font-bold leading-tight mb-2 text-gray-900">
                          {chapter.title}
                        </h3>
                      )}
                      <p className={`${
                        isMobile 
                          ? 'text-[11px] text-white/80 mt-0.5' 
                          : 'text-sm text-gray-600'
                      }`}>
                        {chapter.subtitle ? chapter.subtitle : `${chapter.modules?.length ?? 0} modules`}
                      </p>
                    </div>
                    {!isMobile && (
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                          <svg 
                            className="w-5 h-5 text-primary group-hover:text-white transition-colors duration-300" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                </button>
              ));
            })()
          }
          </div>
        </div>
      </div>
    );
  }

  // Lorsque selectedChapter est défini mais PAS selectedModule, n'afficher que le bouton de retour et les ressources
  if (selectedChapter && !selectedModule) {
    // Filtrer les ressources du chapitre selon le niveau de l'utilisateur ET la catégorie
    const chapterResources = supabaseResources.filter((r) => {
      const resourceChapter = (r.chapter_title || '').trim();
      const selectedChapterTitle = (selectedChapter.title || '').trim();
      if (resourceChapter !== selectedChapterTitle) return false;
      if (r.category !== selectedCategory) return false;
      if (!r.level && !userLevel) return true;
      if (!r.level || !userLevel) return false;
      const normalizeLevel = (level: string) => level.toLowerCase().replace(/è/g, 'e').replace(/é/g, 'e').replace(/à/g, 'a').replace(/ç/g, 'c').trim();
      return normalizeLevel(r.level) === normalizeLevel(userLevel || '');
    });

    if (chapterResources.length === 0) {
      return (
        <div className={`${embedded ? '' : 'min-h-screen'} bg-background ${isMobile ? 'px-2 py-3' : 'p-6'}`}>
          <div className={`${isMobile ? 'mb-4' : 'mb-6'}`}>
            <div className="flex items-center gap-4 mb-4">{/* Back handled by page header */}</div>
          </div>

          <div className="max-w-5xl mx-auto">
            <Card className="rounded-2xl bg-white p-6 relative shadow-sm">
              <div className="pt-6">
                <h2 className={`${isMobile ? 'text-lg font-bold' : 'text-2xl font-bold'}`}>{selectedChapter.title}</h2>
                <p className="text-muted-foreground mt-3">Contenu bientôt disponible</p>
              </div>
            </Card>
          </div>
        </div>
      );
    }

    return (
      <div className={`${embedded ? '' : 'min-h-screen'} ${isMobile ? 'bg-white -mt-16' : 'bg-background px-6 py-6'}`}>
        {/* Header mobile avec bouton retour et titre */}
        {isMobile && (
          <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
            <div className="flex items-center px-4 py-3">
              <button
                onClick={() => {
                  if (selectedResourceType) {
                    // When viewing the resources list, go back to the type selector
                    setSelectedResourceType(null);
                  } else {
                    // When on the type selector, go back to the chapters list
                    setSelectedChapter(null);
                  }
                }}
                className="w-10 h-10 rounded-full border-2 border-gray-800 flex items-center justify-center hover:bg-gray-100 transition-colors -ml-2"
                aria-label="Retour"
              >
                <ChevronLeft className="h-5 w-5 text-gray-800 stroke-[2.5]" />
              </button>
              <h1 className="flex-1 text-center text-base font-semibold text-gray-900 pr-8 line-clamp-1">
                {selectedChapter.title}
              </h1>
            </div>
          </div>
        )}

        {/* Bouton Retour desktop - en dehors de la card */}
        {!isMobile && (
          <div className="mb-6 max-w-5xl mx-auto">
            <button
              onClick={() => {
                if (selectedResourceType) {
                  // From resources list -> back to types grid
                  setSelectedResourceType(null);
                } else {
                  // From types grid -> back to chapters list
                  setSelectedChapter(null);
                }
              }}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Retour</span>
            </button>
          </div>
        )}

        <div className={isMobile ? 'w-full' : 'max-w-5xl mx-auto'}>
          <Card className={`${isMobile ? 'rounded-none border-0 shadow-none mt-3' : 'rounded-2xl shadow-sm'} bg-white ${isMobile ? 'p-3' : 'p-6'}`}>
            <div>
              {!selectedResourceType ? (
              <>
                {!isMobile && (
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">{selectedChapter.title}</h2>
                    <p className="text-base text-gray-600 mt-2">
                      {selectedSubject?.name} • Choisissez un type de ressource
                    </p>
                  </div>
                )}
                <div className={`grid ${isMobile ? 'grid-cols-1 gap-4 pt-4' : 'grid-cols-3 lg:grid-cols-5 gap-5'}`}>
                  {['text','interpretation','video','exercise','quiz'].map((t) => {
                    const colorSchemes = {
                      text: { bg: 'bg-green-50', hover: 'hover:bg-green-100', icon: 'text-green-600', border: 'border-green-200', mobileBg: 'from-green-400 to-emerald-500' },
                      interpretation: { bg: 'bg-blue-50', hover: 'hover:bg-blue-100', icon: 'text-blue-600', border: 'border-blue-200', mobileBg: 'from-blue-400 to-cyan-500' },
                      video: { bg: 'bg-red-50', hover: 'hover:bg-red-100', icon: 'text-red-600', border: 'border-red-200', mobileBg: 'from-red-400 to-rose-500' },
                      exercise: { bg: 'bg-orange-50', hover: 'hover:bg-orange-100', icon: 'text-orange-600', border: 'border-orange-200', mobileBg: 'from-orange-400 to-amber-500' },
                      quiz: { bg: 'bg-purple-50', hover: 'hover:bg-purple-100', icon: 'text-purple-600', border: 'border-purple-200', mobileBg: 'from-purple-400 to-violet-500' }
                    };
                    const colors = colorSchemes[t as keyof typeof colorSchemes];
                    
                    return (
                      <button
                        key={t}
                        onClick={() => {
                          setIsReaderOpen(false);
                          setReaderResource(null);
                          setIsReaderFullscreen(false);
                          const effectiveType = t === 'interpretation' ? 'file' : t;
                          setSelectedResourceType(effectiveType);
                          loadSupabaseResources();
                        }}
                        className={`group relative ${
                          isMobile 
                            ? `rounded-2xl py-4 bg-gradient-to-br ${colors.mobileBg}` 
                            : `${colors.bg} ${colors.hover} border-2 ${colors.border} rounded-2xl p-6`
                        } transition-all duration-300 hover:scale-[1.02] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/40`}
                      >
                        <div className={`flex flex-col items-center text-center ${isMobile ? 'gap-2' : 'gap-3'}`}>
                          <div className={`${
                            isMobile 
                              ? 'w-12 h-12 bg-white/20 rounded-xl' 
                              : 'w-16 h-16 bg-white rounded-2xl shadow-md'
                          } flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                            {t === 'interpretation' && <File className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8'} ${isMobile ? 'text-white' : colors.icon}`} />}
                            {t === 'video' && <Video className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8'} ${isMobile ? 'text-white' : colors.icon}`} />}
                            {t === 'text' && <FileText className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8'} ${isMobile ? 'text-white' : colors.icon}`} />}
                            {t === 'exercise' && <CheckSquare className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8'} ${isMobile ? 'text-white' : colors.icon}`} />}
                            {t === 'quiz' && <Brain className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8'} ${isMobile ? 'text-white' : colors.icon}`} />}
                          </div>
                          <div>
                            <div className={`font-bold ${
                              isMobile 
                                ? 'text-sm text-white' 
                                : 'text-base text-gray-900'
                            } uppercase tracking-wide mb-1`}>
                              {getModuleTypeLabel(t)}
                            </div>
                            {!isMobile && (
                              <div className="text-sm text-gray-600">
                                Voir les {getModuleTypeLabel(t).toLowerCase()}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                {!isMobile && (
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold">{selectedChapter.title}</h2>
                    <p className="text-sm text-muted-foreground mt-1">{selectedSubject?.name}{selectedResourceType ? ` • ${getModuleTypeLabel(selectedResourceType)}` : ''}</p>
                  </div>
                )}
                <SupabaseResourcesView subject={selectedSubject as Subject} showHeader={false} showBackToSubjects={false} resourceType={selectedResourceType} onBackToTypes={() => setSelectedResourceType(null)} selectedChapter={selectedChapter} />
              </>
            )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Vue contenu d'un module
  if (selectedModule && selectedChapter) {
    const isCompleted = completedModules.has(selectedModule.id);
    const isFavorite = favorites.includes(selectedModule.id);

    return (
      <div className={`${embedded ? '' : 'min-h-screen'} bg-background ${isMobile ? 'px-2 py-3' : 'p-6'}`}>
        <div className={`${isMobile ? 'mb-4' : 'mb-6'}`}>
            <div className={`flex items-center gap-4 ${isMobile ? 'mb-3' : 'mb-4'}`}>
            {/* Back handled by page header */}
          </div>
          <div className={`flex ${isMobile ? 'flex-col gap-3' : 'items-center justify-between'}`}>
            <div>
              <div className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground mb-1`}>
                {selectedSubject.name} • {selectedChapter.title}
              </div>
              <h1 className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold flex items-center gap-3`}>
                {getModuleIcon(selectedModule.type)}
                {getModuleTypeLabel(selectedModule.type)}
              </h1>
            </div>
            <div className={`flex ${isMobile ? 'flex-col w-full gap-2' : 'items-center gap-2'}`}>
              <Button
                variant="outline"
                size="sm"
                className={`${isMobile ? 'w-full' : ''}`}
                onClick={() => toggleFavorite(selectedModule.id)}
              >
                <Star className={`h-4 w-4 ${isFavorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                {isFavorite ? 'Favori' : 'Ajouter aux favoris'}
              </Button>
              {!isCompleted && (
                <Button 
                  className={`${isMobile ? 'w-full' : ''}`}
                  onClick={() => markModuleComplete(selectedModule.id)}
                >
                  <Target className="h-4 w-4 mr-2" />
                  Marquer comme terminé
                </Button>
              )}
            </div>
          </div>
        </div>

        <Card>
          <CardContent className={`${isMobile ? 'p-4' : 'p-8'}`}>
            <div className="text-center py-12">
              <div className={`p-4 bg-primary/10 rounded-full ${isMobile ? 'w-12 h-12' : 'w-16 h-16'} mx-auto mb-4 flex items-center justify-center`}>
                {getModuleIcon(selectedModule.type)}
              </div>
              <h3 className={`${isMobile ? 'text-lg' : 'text-xl'} font-semibold mb-2`}>
                Contenu {getModuleTypeLabel(selectedModule.type)}
              </h3>
              <p className={`${isMobile ? 'text-sm' : 'text-base'} text-muted-foreground mb-6`}>
                Le contenu détaillé pour ce module sera bientôt disponible.
                En attendant, vous pouvez explorer les autres modules du chapitre.
              </p>
              <div className={`flex ${isMobile ? 'flex-col gap-3' : 'items-center justify-center gap-4'}`}>
                {!isCompleted && (
                  <Button 
                    className={`${isMobile ? 'w-full' : ''}`}
                    onClick={() => markModuleComplete(selectedModule.id)}
                  >
                    Marquer comme terminé
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}