import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Clock, Star, BookOpen } from "lucide-react";

interface ResourceCardProps {
  title: string;
  type: string;
  url?: string;
  content?: string;
  platform?: string;
  duration?: string;
  difficulty?: string;
  icon?: React.ReactNode;
  onView?: (title: string) => void;
}

export function ResourceCard({
  title,
  type,
  url,
  content,
  platform,
  duration,
  difficulty,
  icon,
  onView
}: ResourceCardProps) {
  const handleView = () => {
    if (onView) {
      onView(title);
    }
    if (url) {
      window.open(url, '_blank');
    }
  };

  return (
    <Card className="h-full hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          {icon || <BookOpen className="h-5 w-5 text-muted-foreground mt-0.5" />}
          <div className="flex-1 min-w-0">
            <CardTitle className="text-sm font-medium leading-tight line-clamp-2">
              {title}
            </CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">
                {type}
              </Badge>
              {platform && (
                <Badge variant="outline" className="text-xs">
                  {platform}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {content && (
          <p className="text-xs text-muted-foreground mb-3 line-clamp-3">
            {content}
          </p>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {duration && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {duration}
              </div>
            )}
            {difficulty && (
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3" />
                {difficulty}
              </div>
            )}
          </div>
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleView}
            className="text-xs h-7 px-2"
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            Voir
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}