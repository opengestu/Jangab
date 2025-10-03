
import React from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/useAuth";

interface BackButtonProps {
  to?: string;
  className?: string;
  onClick?: () => void;
  label?: string;
}

export function BackButton({ to, className, onClick, label }: BackButtonProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const handleClick = () => {
    // Allow caller to intercept
    if (typeof onClick === 'function') {
      try {
        onClick();
      } catch (err) {
        console.error('Error in BackButton onClick handler', err);
      }
    }
    console.log("Back button clicked, navigating to:", to);
    if (to) {
      navigate(to);
    } else {
      // Si aucune destination spécifique, aller au tableau de bord
      navigate(user ? '/dashboard' : '/');
    }
  };
  
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn("group gap-1 pl-0 hover:bg-transparent", className)}
      onClick={handleClick}
    >
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
      <span>{label ?? 'Retour'}</span>
    </Button>
  );
}
