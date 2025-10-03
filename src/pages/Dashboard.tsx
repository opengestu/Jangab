import { useState, useEffect } from "react";
import { DashboardDesktopHeader } from "@/components/dashboard/DashboardDesktopHeader";
import { Sidebar } from "@/components/layout/Sidebar";
import { QuickNavigation } from "@/components/dashboard/QuickNavigation";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLearningStyleAssessment } from "@/hooks/useLearningStyleAssessment";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Download, Brain } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import AdminDashboard from "./AdminDashboard";

import { useAuth } from "@/components/auth/useAuth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { senegalHighSchoolSubjects } from "@/data/defaultSubjects";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { UpdateNotifier } from "@/components/pwa/UpdateNotifier";
import { InstallPWA } from "@/components/pwa/InstallPWA";
import FeedbackButton from '@/components/ui/FeedbackButton';
import { MobileSidebar } from "@/components/layout/MobileSidebar";
import EducationalResources from "@/pages/EducationalResources";
import PracticeHome from '@/pages/practice/PracticeHome';
import TeacherDashboard from '@/pages/TeacherDashboard';
// NotificationButton moved to the global header (MainLayout)
import { BottomNav } from "@/components/layout/BottomNav";
import { NotificationButton } from "@/components/notifications/NotificationButton";

const Dashboard = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { user } = useAuth();
  // Récupérer le profil depuis les metadata Supabase
  const profile = user?.user_metadata?.profile;
  const email = user?.email;
  const { existingAssessment } = useLearningStyleAssessment();
  const queryClient = useQueryClient();
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<'learn' | 'practice' | 'teacher'>('learn');
  const [showMainDashboard, setShowMainDashboard] = useState(true);
  const location = useLocation();
  const { search, pathname } = location;

  // Redirection automatique selon le profil ou l'email
  useEffect(() => {
    if (!user) return;
    // Admin unique
    if (email === "ndiayejib@gmail.com") {
      navigate("/admin-dashboard", { replace: true });
      return;
    }
    if (profile === "teacher") {
      navigate("/teacher-dashboard", { replace: true });
      return;
    }
    if (profile === "company") {
      navigate("/company-dashboard", { replace: true });
      return;
    }
    // Élève : dashboard classique
    const hasVisitedBefore = localStorage.getItem('has-visited-dashboard');
    if (!hasVisitedBefore) {
      setIsFirstVisit(true);
      localStorage.setItem('has-visited-dashboard', 'true');
      setTimeout(() => {
        toast("Bienvenue sur JàngLab !", {
          description: "Installez notre application pour une meilleure expérience et un accès hors-ligne.",
          duration: 8000,
          action: {
            label: "Télécharger",
            onClick: () => {
              document.querySelector('[data-testid="pwa-install-button"]')?.dispatchEvent(new MouseEvent('click', {
                bubbles: true
              }));
            }
          }
        });
      }, 2000);
    }
    // ...supabase subscription logic...
  }, [user, queryClient, profile, email, navigate]);

  // Sync with URL query param ?panel=learn|practice (useful for mobile bottom nav)
  useEffect(() => {
    const params = new URLSearchParams(search);
    const panel = params.get('panel');
    if (panel === 'practice' || panel === 'learn') {
      setActivePanel(panel as 'learn' | 'practice');
    }
  }, [search]);


  const LearnPanel = () => (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow p-8 text-center">
        {/* Title removed - show only the EducationalResources cards below */}
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button onClick={() => navigate('/educational-resources')} className="bg-primary text-white px-6 py-3">
            Apprendre
          </Button>
          <Button 
            variant="outline" 
            onClick={() => navigate('/learning-style-diagnostic')} 
            className="px-6 py-3 flex items-center gap-2"
          >
            <Brain className="h-4 w-4" />
            {existingAssessment ? 'Refaire le diagnostic' : 'Diagnostic d\'apprentissage'}
          </Button>
        </div>
      </div>
    </div>
  );


  // PracticePanel now renders the new PracticeHome hub
  const PracticePanel = () => (
    <div className="px-2">
      <PracticeHome />
    </div>
  );

  // TeacherPanel renders the new TeacherDashboard
  const TeacherPanel = () => (
    <div className="px-2">
      <TeacherDashboard />
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-gradient-pastel overflow-x-hidden">
      {/* Header mobile uniquement (montré seulement si on est au root du panneau principal) */}
      {isMobile && showMainDashboard && (
        <header className="fixed top-0 left-0 right-0 z-50 bg-[#e6faf3] backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-3 py-1 h-10">
          <div className="flex items-center gap-2 min-w-0">
            <img src="/lovable-uploads/janglab-logo.png" alt="JàngLab Logo" className="h-7 w-7" />
            <h2 className="font-bold text-lg text-[#113254] ml-2 truncate max-w-[120px]">JàngLab</h2>
          </div>
          <div className="flex items-center gap-2">
            <NotificationButton disableMobilePortal={true} />
          </div>
        </header>
      )}

      {/* Header desktop uniquement (montré seulement si on est au root du panneau principal) */}
      {!isMobile && showMainDashboard && (
        <header className="fixed top-0 left-0 right-0 z-50 bg-[#e6faf3] backdrop-blur-md border-b border-gray-200 flex items-center justify-end px-4 py-2 h-12 md:pl-64">
          <div className="flex items-center gap-2">
            {/* Badge style dominant visible en haut à droite seulement sur Apprendre */}
            {activePanel === 'learn' && (
              <Badge variant="outline" className="px-3 py-1 text-sm">
                {existingAssessment
                  ? `Style dominant : ${(() => {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const style = (existingAssessment as any).dominant_style;
                      if (style === "visual") return "Visuel";
                      if (style === "auditory") return "Auditif";
                      if (style === "kinesthetic") return "Kinesthésique";
                      return "Lecture/Écriture";
                    })()}`
                  : "Style dominant : Non évalué"}
              </Badge>
            )}
            <NotificationButton disableMobilePortal={true} className="p-2" />
          </div>
        </header>
      )}

  {/* Desktop Sidebar - Only visible on desktop and only when the main dashboard should be shown */}
  {!isMobile && showMainDashboard && <Sidebar onSelect={(panel) => setActivePanel(panel)} />}

  {/* Desktop header content is rendered in MainLayout (includes notifications and avatar) */}
  {/* Header mobile supprimé ici, il est désormais géré globalement par MainLayout */}

      {/* Mobile Sidebar Overlay */}
      {isMobile && isMobileSidebarOpen && <>
          {/* Background overlay */}
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => {
        console.log("Overlay cliqué - fermeture du sidebar");
        setIsMobileSidebarOpen(false);
      }} />
          {/* Sidebar panel */}
          <div className="fixed inset-y-0 left-0 w-80 bg-white z-50 transform transition-transform duration-300 shadow-xl">
            <MobileSidebar onLinkClick={() => {
          console.log("Lien cliqué - fermeture du sidebar");
          setIsMobileSidebarOpen(false);
        }} onSelect={(panel) => {
              setActivePanel(panel);
              setIsMobileSidebarOpen(false);
            }} />
          </div>
        </>}

  <div className={`container mx-auto px-2 sm:px-4 py-4 dashboard-content ${!isMobile && showMainDashboard ? 'md:pl-64' : ''} ${!isMobile ? 'pt-0' : 'pt-6'}`}>
    {!isMobile && <DashboardDesktopHeader />}


  <div className={isMobile ? '-mt-2 pb-20' : ''}>
      <div className="flex flex-col sm:flex-row sm:justify-between mb-4 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Bouton de téléchargement supprimé */}
        </div>
        <div className="hidden" />
      </div>

      {/* Welcome banner removed as requested */}

      {/* Main content panels — rendered in-place based on activePanel state */}
      {activePanel === 'learn' && (
        <>
          <div className="flex flex-col items-center mb-2" />
          <EducationalResources
            embedded={true}
            onAtRootChange={(isAtRoot) => {
              setShowMainDashboard(isAtRoot);
              // If user drills into a subject, ensure mobile sidebar overlay is closed
              if (!isAtRoot && isMobile && isMobileSidebarOpen) {
                setIsMobileSidebarOpen(false);
              }
            }}
          />
          {/* Bouton Feedback pour le panel Apprendre - seulement sur la page dashboard principale */}
          {pathname === '/dashboard' && !search.includes('subject=') && !search.includes('chapter=') && showMainDashboard && (
            <div className={`fixed ${isMobile ? 'bottom-12 right-4' : 'bottom-8 right-8'} z-[9999]`}>
              <FeedbackButton />
            </div>
          )}
        </>
      )}
      {activePanel === 'practice' && (
        <>
          <PracticePanel />
          {/* Bouton Feedback pour le panel Pratiquer - seulement sur la page dashboard principale */}
          {pathname === '/dashboard' && !search.includes('subject=') && !search.includes('chapter=') && showMainDashboard && (
            <div className={`fixed ${isMobile ? 'bottom-12 right-4' : 'bottom-8 right-8'} z-[9999]`}>
              <FeedbackButton />
            </div>
          )}
        </>
      )}
      {activePanel === 'teacher' && <TeacherPanel />}
    </div>
  </div>
      
      {/* Composants PWA */}
  <InstallPWA />
  <UpdateNotifier />
  {isMobile && showMainDashboard && <BottomNav />}

    </div>
  );
}
export default Dashboard;
