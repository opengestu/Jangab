import { useNavigate } from "react-router-dom";
import { useAuth } from "@/components/auth/useAuth";
import { LogOut, X, Play, Settings as SettingsIcon, CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
interface MobileSidebarProps {
  onLinkClick?: () => void;
}
export function MobileSidebar({
  onLinkClick,
  onSelect
}: MobileSidebarProps & { onSelect?: (panel: 'learn' | 'practice') => void }) {
  const navigate = useNavigate();
  const {
    user,
    signOut
  } = useAuth();
  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/login");
      if (onLinkClick) onLinkClick();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
  console.error("Sign out failed:", message);
    }
  };
  const handleLinkClick = (path: string) => {
    navigate(path);
    if (onLinkClick) onLinkClick();
  };
  const getInitials = () => {
    if (!user) return "??";
    const firstName = user.user_metadata?.first_name || "";
    const lastName = user.user_metadata?.last_name || "";
    if (!firstName && !lastName) return "?";
    return `${firstName.charAt(0).toUpperCase()}${lastName.charAt(0).toUpperCase()}`;
  };
  const userFullName = () => {
    if (!user) return "Utilisateur";
    const firstName = user.user_metadata?.first_name || "";
    const lastName = user.user_metadata?.last_name || "";
    return `${firstName} ${lastName}`.trim() || user.email || "Utilisateur";
  };
  return <div className="flex flex-col h-full bg-white">
      <div className="p-3 border-b flex justify-between items-center">
        <div className="flex items-center gap-2">
          <img src="/lovable-uploads/janglab-logo.png" alt="JàngLab Logo" className="h-7 w-7" />
          <h2 className="font-bold text-lg text-[#113254]">JàngLab</h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onLinkClick} className="text-gray-500">
          <X className="h-5 w-5" />
        </Button>
      </div>
      
  <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          <li>
              <Button onClick={() => { if (onSelect) onSelect('learn'); else handleLinkClick('/educational-resources'); }} className="w-full bg-teal-400 hover:bg-teal-500 text-white flex items-center justify-center gap-2">
                <Play className="h-5 w-5" />
                Apprendre
              </Button>
          </li>
        </ul>
        <div className="px-4 mt-4">
          <Button onClick={() => { if (onSelect) onSelect('practice'); else handleLinkClick('/practice'); }} className="w-full bg-teal-400 hover:bg-teal-500 text-white flex items-center justify-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Pratiquer
          </Button>
        </div>
      </nav>

      <div className="p-4 border-t mt-auto">
        <Button variant="destructive" onClick={handleSignOut} className="w-full justify-start gap-2">
          <LogOut className="mr-1 h-5 w-5" />
          Se déconnecter
        </Button>
      </div>
    </div>;
}