import React, { useState, useEffect, useLayoutEffect } from "react";
import { createPortal } from 'react-dom';
import { useIsMobile } from "@/hooks/use-mobile";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { MobileSidebar } from "./MobileSidebar";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationButton } from "@/components/notifications/NotificationButton";
import { useAuth } from '@/components/auth/useAuth';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

// Component: DynamicContentPadding
// Measures the total height of fixed elements at the top of the page (header, mobile header)
// and applies an equivalent padding-top to its children so content isn't hidden under fixed headers.
function DynamicContentPadding({ children }: { children: React.ReactNode }) {
  const [topPadding, setTopPadding] = useState(0);
  const isMobile = useIsMobile();
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const compute = () => {
      const fixedEls = Array.from(document.querySelectorAll<HTMLElement>('*')).filter(el => {
        const style = window.getComputedStyle(el);
        return (style.position === 'fixed' || style.position === 'sticky') && el.getBoundingClientRect().bottom > 0 && el.getBoundingClientRect().top <= 0;
      });

      const total = fixedEls.reduce((acc, el) => Math.max(acc, Math.ceil(el.getBoundingClientRect().bottom)), 0);
      const MIN_PADDING_DESKTOP = 64; // px
      const MIN_PADDING_MOBILE = 140; // px
      const MIN_PADDING = isMobile ? MIN_PADDING_MOBILE : MIN_PADDING_DESKTOP;
      setTopPadding(Math.max(MIN_PADDING, total + 8));
    };

    compute();
    const ro = new ResizeObserver(() => compute());
    ro.observe(document.documentElement);
    window.addEventListener('resize', compute);

    const mo = new MutationObserver(() => compute());
    mo.observe(document.body, { attributes: true, childList: true, subtree: true });

    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, [isMobile]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (el) el.style.paddingTop = `${topPadding}px`;
    return () => {
      if (el) el.style.paddingTop = '';
    };
  }, [topPadding]);

  return (
    <div ref={wrapperRef} className="px-4">
      {children}
    </div>
  );
}

export function MainLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const isPracticePanel = React.useMemo(() => {
    const params = new URLSearchParams(location.search);
    const panelParam = params.get('panel');
    const pathname = location.pathname.toLowerCase();
    return panelParam === 'practice' || pathname.includes('/practice') || pathname.includes('/pratique');
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error("Erreur capturée dans MainLayout:", event.error);
      setHasError(true);
      setErrorMessage(event.error?.message || "Une erreur est survenue");
      event.preventDefault();
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  const handleReturnHome = () => {
    try {
      setHasError(false);
      setErrorMessage("");
      navigate('/');
    } catch (error) {
      console.error("Erreur lors de la navigation vers l'accueil:", error);
      window.location.href = '/';
    }
  };

  if (hasError) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center p-4">
          <h2 className="text-xl font-semibold mb-2">Une erreur est survenue</h2>
          <p className="mb-4">Veuillez rafraîchir la page ou revenir à l'accueil</p>
          {errorMessage && <div className="bg-red-50 p-3 rounded-md mb-4 text-sm text-red-800">{errorMessage}</div>}
          <button onClick={handleReturnHome} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md">Retour à l'accueil</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar - hidden on mobile */}
      {!isMobile && (
        <div className="hidden md:block fixed left-0 h-full z-20">
          <Sidebar />
        </div>
      )}

      {/* Mobile Header - Always visible on mobile screens */}
      {isMobile && (
  <header className="fixed top-0 left-0 right-0 z-[90] border-b border-gray-200 px-4 py-2 flex items-center justify-between h-12 appbar-pastel">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" size="icon" onClick={() => setIsMobileSidebarOpen(true)} className="p-3 hover:bg-gray-100 border border-gray-200" aria-label="Ouvrir le menu">
              <Menu className="h-6 w-6 text-gray-700" />
            </Button>

            {/* Logo and title placed to the left on mobile */}
            <img src="/lovable-uploads/janglab-logo.png" alt="JàngLab Logo" className="h-9 w-9" />
            <h2 className="font-bold text-xl text-[#113254] ml-3 truncate max-w-[140px]">JàngLab</h2>
          </div>

          {/* Mobile bell rendered into document.body to avoid being clipped by any parent stacking context */}
          {isMobile && typeof document !== 'undefined' && createPortal(
            <div className="md:hidden mobile-notif-portal">
              <NotificationButton disableMobilePortal={true} />
            </div>,
            document.body
          )}

          {/* Avatar (settings) on the right */}
          <div className="flex items-center gap-2">
            <button aria-label="Ouvrir les paramètres" onClick={() => navigate('/settings')} className="rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
              <Avatar className="h-9 w-9 cursor-pointer">
                <AvatarImage src={user?.user_metadata?.avatar_url || ""} />
                <AvatarFallback>{(user?.user_metadata?.first_name || user?.email || "?").toString().charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </button>
          </div>
        </header>
      )}

      {/* Desktop Header - show notifications in the header (desktop-wide) */}
      {!isMobile && (
  <header className="fixed top-0 left-0 right-0 z-[60] bg-background border-b border-transparent hidden md:block appbar-opaque">
          <div className="container mx-auto px-3 sm:px-4 h-12 flex items-center justify-end md:pl-64">
            <div className="flex items-center gap-3 pr-4">
              <NotificationButton className="p-3" disableMobilePortal={true} />
              <button aria-label="Ouvrir les paramètres" onClick={() => navigate('/settings')} className="rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                <Avatar className="h-11 w-11 cursor-pointer bg-white border border-gray-200">
                  <AvatarImage src={user?.user_metadata?.avatar_url || ""} className="object-cover" />
                  <AvatarFallback className="text-sm text-[#113254]">{(user?.user_metadata?.first_name || user?.email || "?").toString().charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Mobile Sidebar Overlay */}
      {isMobile && isMobileSidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setIsMobileSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-80 bg-white z-50 transform transition-transform duration-300 shadow-xl">
            <MobileSidebar onLinkClick={() => setIsMobileSidebarOpen(false)} />
          </div>
        </>
      )}

      <main className={`flex-1 ${!isMobile ? "md:ml-64" : ""}`}>
        <DynamicContentPadding>
          <Outlet />
        </DynamicContentPadding>
      </main>

      {/* Mobile Bottom Navigation */}
      {isMobile && <BottomNav />}
    </div>
  );
}
