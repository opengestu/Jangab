
import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, FileText, Brain, BookOpen, CheckSquare, FlaskConical, MapPin, Play } from "lucide-react";

interface ResourceCategoryFilterProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  categoryCounts: Record<string, number>;
}

export function ResourceCategoryFilter({ 
  activeCategory, 
  onCategoryChange, 
  categoryCounts 
}: ResourceCategoryFilterProps) {
  
  const categories = [
    { 
      id: "all", 
      label: "Toutes", 
      icon: BookOpen,
      count: Object.values(categoryCounts).reduce((sum, count) => sum + count, 0)
    },
    { 
      id: "video", 
      label: "Vidéos", 
      icon: Video,
      count: categoryCounts.video || 0
    },
    { 
      id: "article", 
      label: "Articles", 
      icon: FileText,
      count: categoryCounts.article || 0
    },
    { 
      id: "exercice", 
      label: "Exercices", 
      icon: Brain,
      count: categoryCounts.exercice || 0
    },
    { 
      id: "cours", 
      label: "Cours", 
      icon: BookOpen,
      count: categoryCounts.cours || 0
    },
    { 
      id: "quiz", 
      label: "Quiz", 
      icon: CheckSquare,
      count: categoryCounts.quiz || 0
    },
    { 
      id: "tp", 
      label: "TP", 
      icon: FlaskConical,
      count: categoryCounts.tp || 0
    }
  ];

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {categories.map((category) => {
        const Icon = category.icon;
        const isActive = activeCategory === category.id;
        
        return (
          <Button
            key={category.id}
            variant={isActive ? "default" : "outline"}
            size="sm"
            onClick={() => onCategoryChange(category.id)}
            className="flex items-center gap-2"
            disabled={category.count === 0 && category.id !== "all"}
          >
            <Icon className="h-4 w-4" />
            <span>{category.label}</span>
            <Badge 
              variant={isActive ? "secondary" : "outline"}
              className="ml-1 text-xs"
            >
              {category.count}
            </Badge>
          </Button>
        );
      })}
    </div>
  );
}
