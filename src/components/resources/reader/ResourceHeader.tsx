
import React from "react";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, Award, Building } from "lucide-react";

interface ResourceHeaderProps {
  title: string;
  type?: string;
  difficulty?: string;
  duration?: string;
  platform?: string;
  isMobile?: boolean;
}

export function ResourceHeader({
  title,
  type,
  difficulty,
  duration,
  platform,
  isMobile
}: ResourceHeaderProps) {
  const getTypeIcon = () => {
    if (type?.toLowerCase().includes('vidéo') || type?.toLowerCase().includes('video')) {
      return <FileText className="h-4 w-4" />;
    }
    return <FileText className="h-4 w-4" />;
  };

  return (
    <div className="space-y-2">
      <h2 className={`${isMobile ? 'text-lg' : 'text-xl'} font-semibold leading-none tracking-tight`}>
        {title}
      </h2>
      
      <div className={`flex flex-wrap gap-2 ${isMobile ? 'text-xs' : 'text-sm'}`}>
        {type && (
          <Badge variant="outline" className="flex items-center gap-1">
            {getTypeIcon()}
            <span>{type}</span>
          </Badge>
        )}
        
        {duration && (
          <Badge variant="outline" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{duration} min</span>
          </Badge>
        )}
        
        {difficulty && (
          <Badge 
            variant="outline"
            className={
              difficulty.toLowerCase().includes('débutant') 
                ? 'bg-green-50 text-green-700 border-green-200' 
                : difficulty.toLowerCase().includes('intermédiaire')
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-purple-50 text-purple-700 border-purple-200'
            }
          >
            <Award className="h-3 w-3 mr-1" />
            <span>{difficulty}</span>
          </Badge>
        )}
        
        {platform && (
          <Badge variant="secondary" className="flex items-center gap-1">
            <Building className="h-3 w-3" />
            <span>{platform}</span>
          </Badge>
        )}
      </div>
    </div>
  );
}
