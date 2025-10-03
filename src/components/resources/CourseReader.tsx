import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronRight, Download, Eye } from 'lucide-react';

interface Section {
  id: string;
  title: string;
  level: number;
  content?: string;
}

interface CourseReaderProps {
  url: string;
  title?: string;
  isMobile?: boolean;
}

const CourseReader: React.FC<CourseReaderProps> = ({ url, title, isMobile = false }) => {
  const [sections, setSections] = useState<Section[]>([]);
  const [activeSection, setActiveSection] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showSommaire, setShowSommaire] = useState(!isMobile); // Sur mobile, masqué par défaut
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const loadContent = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(url);
      const html = await response.text();
      
      // Parser le HTML pour extraire les sections
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      // 1) Nettoyage: retirer tous les styles/links/scripts externes pour éviter les conflits
      doc.querySelectorAll('style, link[rel="stylesheet"], script').forEach(el => el.remove());
      doc
        .querySelectorAll(
          'h1,h2,h3,h4,h5,h6,p,ul,ol,li,table,thead,tbody,tr,th,td,blockquote,img,figure,figcaption,div,span,section,article'
        )
        .forEach(el => {
          el.removeAttribute('style');
          el.removeAttribute('class'); // Retirer aussi les classes qui pourraient appliquer des styles
        });
      
      // Extraire les sections depuis les headers (h1, h2, h3, etc.)
      const headers = doc.querySelectorAll('h1, h2, h3, h4');
      const extractedSections: Section[] = [];
      
      headers.forEach((header, index) => {
        const level = parseInt(header.tagName.substring(1));
        const id = `section-${index}`;
        header.setAttribute('id', id);
        
        extractedSections.push({
          id,
          title: header.textContent || '',
          level,
        });
      });
      
      // 2) Créer un document HTML complet avec nos styles intégrés
      const styledHtml = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.8;
      color: #333;
      font-size: 16px;
      padding: 2rem;
      background: white;
    }

    /* Titres - Style JangLab Turquoise */
    h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #20B2AA;
      margin-top: 2rem;
      margin-bottom: 1.5rem;
      border: none;
    }
    
    h2 {
      font-size: 1.8rem;
      font-weight: 700;
      color: #333;
      margin-top: 1.5rem;
      margin-bottom: 1rem;
      border-left: 6px solid #20B2AA;
      padding-left: 0.8rem;
    }
    
    h3 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #48D1CC;
      margin-top: 1rem;
      margin-bottom: 0.75rem;
    }

    h4 {
      font-size: 1.3rem;
      font-weight: 600;
      color: #20B2AA;
      margin-top: 0.8rem;
      margin-bottom: 0.5rem;
    }
    
    /* Paragraphes et texte */
    p {
      margin-bottom: 1rem;
      line-height: 1.8;
    }
    
    strong, b {
      font-weight: 600;
      color: #333;
    }
    
    em, i {
      font-style: italic;
      color: #4b5563;
    }

    /* Listes */
    ul, ol {
      margin: 0.8rem 0;
      padding-left: 2rem;
    }
    
    li {
      margin-bottom: 0.4rem;
      font-size: 1rem;
    }

    /* Liens */
    a {
      color: #20B2AA;
      text-decoration: underline;
      text-decoration-color: #20B2AA;
      text-decoration-thickness: 1.5px;
      transition: all 0.2s;
      font-weight: 500;
    }
    
    a:hover {
      color: #48D1CC;
      text-decoration-thickness: 2px;
    }

    /* Images */
    img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 1rem auto;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1rem 0;
    }
    
    th, td {
      border: 1px solid #e5e7eb;
      padding: 0.75rem;
      text-align: left;
    }
    
    th {
      background-color: #f9fafb;
      font-weight: 600;
    }

    /* Blockquote */
    blockquote {
      border-left: 4px solid #20B2AA;
      padding-left: 1rem;
      margin: 1rem 0;
      color: #6b7280;
      font-style: italic;
    }

    /* Code */
    code {
      background-color: #f3f4f6;
      padding: 0.125rem 0.375rem;
      border-radius: 0.25rem;
      font-family: 'Courier New', monospace;
      font-size: 0.875em;
    }
    
    pre {
      background-color: #1f2937;
      color: #f9fafb;
      padding: 1rem;
      border-radius: 0.5rem;
      overflow-x: auto;
      margin: 1rem 0;
    }

    /* Responsive */
    @media (max-width: 768px) {
      body {
        font-size: 14px;
        padding: 1rem;
      }

      h1 { font-size: 1.8rem; }
      h2 { font-size: 1.6rem; }
      h3 { font-size: 1.4rem; }
      h4 { font-size: 1.2rem; }
    }
  </style>
  <script>
    // Script pour communiquer la section active au parent
    window.addEventListener('DOMContentLoaded', function() {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            // Envoyer un message au parent avec la section active
            window.parent.postMessage({
              type: 'SECTION_ACTIVE',
              sectionId: entry.target.id
            }, '*');
          }
        });
      }, {
        threshold: [0, 0.5, 1],
        rootMargin: '-100px 0px -50% 0px'
      });

      // Observer tous les titres
      document.querySelectorAll('h1[id], h2[id], h3[id], h4[id]').forEach(header => {
        observer.observe(header);
      });
    });
  </script>
</head>
<body>
  ${doc.body.innerHTML}
</body>
</html>`;
      
      setSections(extractedSections);
      setContent(styledHtml);
      if (extractedSections.length > 0) {
        setActiveSection(extractedSections[0].id);
      }
    } catch (error) {
      console.error('Erreur lors du chargement du cours:', error);
      setContent('<div class="p-8 text-center text-red-600">Erreur lors du chargement du contenu</div>');
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  // Écouter les messages de l'iframe pour détecter la section active
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Vérifier que le message vient de notre iframe
      if (event.data && event.data.type === 'SECTION_ACTIVE') {
        const sectionId = event.data.sectionId;
        if (sectionId && sectionId !== activeSection) {
          setActiveSection(sectionId);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [activeSection]);

  // Ajouter les listeners de clic sur les images après le rendu du contenu
  useEffect(() => {
    const handleImageClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG' && target.classList.contains('course-image')) {
        const img = target as HTMLImageElement;
        setZoomedImage(img.src);
      }
    };

    // Ajouter la classe aux images et les listeners
    const images = document.querySelectorAll('.course-content img');
    images.forEach((img) => {
      img.classList.add('course-image', 'cursor-pointer');
      img.addEventListener('click', handleImageClick as EventListener);
    });

    return () => {
      images.forEach((img) => {
        img.removeEventListener('click', handleImageClick as EventListener);
      });
    };
  }, [content]);

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    
    // Scroller dans l'iframe
    const iframe = document.querySelector('iframe[title="Contenu du cours"]') as HTMLIFrameElement;
    if (iframe && iframe.contentWindow) {
      try {
        const element = iframe.contentWindow.document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } catch (err) {
        console.warn('Cannot scroll to section:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <>
      {/* Modal de zoom d'image */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 z-[100] flex items-center justify-center p-4"
          onClick={() => setZoomedImage(null)}
        >
          <div className="relative max-w-7xl max-h-full">
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute -top-12 right-0 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
              aria-label="Fermer"
            >
              ×
            </button>
            <img
              src={zoomedImage}
              alt="Image agrandie"
              className="max-w-full max-h-[90vh] object-contain cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            />
            <p className="text-white text-center mt-4 text-sm">
              Cliquez en dehors de l'image pour fermer
            </p>
          </div>
        </div>
      )}

      <div className="flex h-full w-full bg-gray-50">
        {/* Backdrop sombre sur mobile quand le sommaire est ouvert */}
        {isMobile && showSommaire && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 transition-opacity"
            onClick={() => setShowSommaire(false)}
          />
        )}

        {/* Sommaire - sidebar gauche */}
        {showSommaire && (
        <div className={`${
          isMobile ? 'fixed inset-0 z-50 bg-white' : 'w-80 flex-shrink-0'
        } bg-white border-r border-gray-200 flex flex-col shadow-sm`}>
          {/* Header du sommaire */}
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#20B2AA]">Sommaire</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSommaire(false)}
                className="h-8 w-8 p-0 hover:bg-gray-200"
              >
                ✕
              </Button>
            </div>
          </div>

          {/* Liste des sections */}
          <div className="flex-1 overflow-y-auto p-4">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => {
                  scrollToSection(section.id);
                  if (isMobile) setShowSommaire(false);
                }}
                className={`w-full text-left py-2 px-3 rounded-lg mb-1 transition-colors ${
                  activeSection === section.id
                    ? 'bg-[#E0F6F5] text-[#20B2AA] border-l-4 border-[#20B2AA] font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                style={{
                  paddingLeft: `${(section.level - 1) * 12 + 12}px`,
                  fontSize: section.level === 1 ? '0.9rem' : '0.85rem',
                }}
              >
                <div className="flex items-center gap-2">
                  {section.level > 1 && (
                    <ChevronRight className="h-3 w-3 flex-shrink-0" />
                  )}
                  <span className="line-clamp-2">{section.title}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Zone de contenu avec scroll */}
        <div className="flex-1 overflow-y-auto bg-[#f5f5f5]">
          {/* Boutons flottants - NON STICKY, défile avec le contenu */}
          <div className="bg-white/95 backdrop-blur-sm border-b border-gray-200 p-3 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              {!showSommaire && (
                <Button
                  variant="outline"
                  size={isMobile ? "default" : "sm"}
                  onClick={() => setShowSommaire(true)}
                  className={`${isMobile ? 'text-sm px-4 py-2' : 'text-xs'} bg-[#20B2AA] hover:bg-[#1a9087] text-white border-[#20B2AA] hover:border-[#1a9087]`}
                >
                  {isMobile ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  ) : (
                    <>📋 Sommaire</>
                  )}
                </Button>
              )}
            </div>
          </div>

          <div className={`max-w-5xl mx-auto ${isMobile ? 'p-2' : 'p-6'}`}>
            <div className={`bg-white rounded-lg shadow-sm ${isMobile ? 'p-4' : 'p-8'}`}>
              <iframe
                srcDoc={content}
                title="Contenu du cours"
                className="w-full border-0"
                style={{ minHeight: isMobile ? '85vh' : '70vh', height: 'auto' }}
                sandbox="allow-same-origin allow-scripts"
                onLoad={(e) => {
                  // Ajuster la hauteur de l'iframe au contenu
                  const iframe = e.target as HTMLIFrameElement;
                  if (iframe.contentWindow) {
                    try {
                      const height = iframe.contentWindow.document.body.scrollHeight;
                      iframe.style.height = `${height + 20}px`;
                    } catch (err) {
                      console.warn('Cannot adjust iframe height:', err);
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Bouton scroll to top */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 w-12 h-12 bg-gray-600 hover:bg-gray-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-300 opacity-80 hover:opacity-100"
        >
          ↑
        </button>
      </div>

      <style>{`
        /* Note: Les styles de contenu sont maintenant intégrés directement dans l'iframe via srcDoc */
      `}</style>
      </div>
    </>
  );
};

export default CourseReader;
