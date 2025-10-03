
import { Play, CheckSquare } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/components/auth/useAuth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export function BottomNav() {
  const navigate = useNavigate();
  const { search, pathname } = useLocation();
  const { user } = useAuth();

  const params = new URLSearchParams(search);
  const panel = params.get('panel');

  const isActive = (key: 'learn' | 'practice' | 'settings') => {
    if (key === 'settings') return pathname === '/settings';
    return panel === key;
  };

  const btnClass = (active: boolean) => `flex flex-col items-center justify-center h-full w-full py-0 ${active ? 'text-teal-600' : 'text-muted-foreground'} hover:text-teal-700`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/60 backdrop-blur-sm border-t md:hidden">
    <div className="grid grid-cols-3 h-12">
        <button aria-label="Apprendre" onClick={() => navigate('/dashboard?panel=learn', { replace: true })} className={btnClass(isActive('learn'))}>
      <Play className="h-4 w-4 mx-auto" />
      <span className="text-[10px] block mt-0.5">Apprendre</span>
        </button>

        <button aria-label="Pratiquer" onClick={() => navigate('/dashboard?panel=practice', { replace: true })} className={btnClass(isActive('practice'))}>
          <CheckSquare className="h-4 w-4 mx-auto" />
          <span className="text-[10px] block mt-0.5">Pratiquer</span>
        </button>

        <button aria-label="Mon compte" onClick={() => navigate('/settings', { replace: true })} className={btnClass(isActive('settings'))}>
          <div className="mx-auto">
            <Avatar className="h-5 w-5">
              <AvatarImage src={user?.user_metadata?.avatar_url || ""} />
              <AvatarFallback>{(user?.user_metadata?.first_name || user?.email || "?").toString().charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
          </div>
          <span className="text-[10px] block mt-0.5">Mon compte</span>
        </button>
      </div>
    </nav>
  );
}
