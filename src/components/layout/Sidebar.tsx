
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/useAuth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Play, CheckSquare } from "lucide-react";

export function Sidebar({ onSelect }: { onSelect?: (panel: 'learn' | 'practice') => void }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const routes: { title: string; href: string; icon?: React.ReactNode }[] = [];

  // sidebar no longer provides sign-out action


  return (
  <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-50 bg-background border-r">
      <div className="flex-1 flex flex-col min-h-0 pt-0 relative">
        <div className="flex items-center h-16 flex-shrink-0 px-4 bg-gradient-pastel">
          <div className="flex items-center gap-2 text-zinc-950">
            <div className="rounded-full bg-white p-1 shadow-sm">
              <img
                src="/lovable-uploads/janglab-logo.png"
                alt="JàngLab Logo"
                className="h-8 w-8 object-contain"
              />
            </div>
            <h1 className="text-xl font-semibold text-right">JàngLab</h1>
          </div>
        </div>
        
  <div className="flex-1 flex flex-col overflow-y-auto">
          
          {/* Action Buttons Section removed */}
          
          <ScrollArea className="flex-1">
            <nav className="flex-1 px-4 pb-4">
              <div className="px-4 mt-4 space-y-3">
                <Button onClick={() => onSelect ? onSelect('learn') : navigate('/educational-resources')} className="w-full bg-teal-400 hover:bg-teal-500 text-white flex items-center justify-center gap-2">
                  <Play className="h-4 w-4" />
                  Apprendre
                </Button>

                <Button onClick={() => onSelect ? onSelect('practice') : navigate('/practice')} className="w-full bg-teal-400 hover:bg-teal-500 text-white flex items-center justify-center gap-2">
                  <CheckSquare className="h-4 w-4" />
                  Pratiquer
                </Button>
              </div>
            </nav>
          </ScrollArea>
          
          {/* Profile card in bottom-left of the sidebar (avatar + name + status) */}
          <div className="absolute left-4 bottom-4">
            <button
              aria-label="Ouvrir les paramètres"
              onClick={() => navigate('/settings')}
              className="flex items-center gap-3 bg-white/90 px-3 py-2 rounded-full shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              <Avatar className="h-9 w-9">
                <AvatarImage src={user?.user_metadata?.avatar_url || ''} />
                <AvatarFallback className="text-sm">{(user?.user_metadata?.first_name || user?.email || '?').toString().charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>

              <div className="text-left leading-tight">
                <div className="text-sm font-medium text-zinc-900">
                  {user?.user_metadata?.first_name ? `${user.user_metadata.first_name}${user.user_metadata?.last_name ? ' ' + user.user_metadata.last_name : ''}` : (user?.email || 'Utilisateur')}
                </div>
                <div className="text-xs text-muted-foreground">Gratuit</div>
              </div>
            </button>
          </div>

          {/* actions removed from sidebar per request */}
        </div>
      </div>
    </div>
  );
}
