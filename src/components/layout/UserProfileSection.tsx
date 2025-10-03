
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/useAuth";
import { Link, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function UserProfileSection() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/login");
    } catch (error) {
      console.error("Erreur de déconnexion:", error);
    }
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

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b">
      <div className="flex items-center">
        <Avatar className="h-9 w-9">
          <AvatarImage src={user?.user_metadata?.avatar_url || ""} />
          <AvatarFallback>{getInitials()}</AvatarFallback>
        </Avatar>
        <div className="ml-2">
          <p className="text-sm font-medium">{userFullName()}</p>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
        </div>
      </div>
  {/* action icons removed per request */}
    </div>
  );
}
