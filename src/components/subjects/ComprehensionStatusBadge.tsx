
import { BadgeCheck, AlertCircle, RotateCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type ComprehensionStatus = 'understood' | 'review' | 'notunderstood';

interface ComprehensionStatusBadgeProps {
  status: ComprehensionStatus;
  size?: 'sm' | 'md' | 'lg';
}

export function ComprehensionStatusBadge({ 
  status, 
  size = 'md' 
}: ComprehensionStatusBadgeProps) {
  const statusConfig = {
    understood: {
      label: "Compris",
      color: "bg-green-100 text-green-800 border-green-200",
      icon: BadgeCheck,
    },
    review: {
      label: "À revoir",
      color: "bg-amber-100 text-amber-800 border-amber-200",
      icon: RotateCw,
    },
    notunderstood: {
      label: "Pas compris",
      color: "bg-red-100 text-red-800 border-red-200",
      icon: AlertCircle,
    }
  };
  
  const config = statusConfig[status];
  
  // Tailwind classes based on size
  const sizeClasses = {
    sm: "text-xs py-0.5 px-2",
    md: "text-sm py-1 px-2.5",
    lg: "text-base py-1.5 px-3"
  };
  
  // Icon size based on badge size
  const iconSize = {
    sm: 12,
    md: 14,
    lg: 16
  };
  
  const Icon = config.icon;
  
  return (
    <Badge 
      variant="outline" 
      className={`font-medium ${config.color} ${sizeClasses[size]} flex items-center gap-1.5`}
    >
      <Icon size={iconSize[size]} className="shrink-0" />
      {config.label}
    </Badge>
  );
}
