import React, { useEffect, useState } from "react";
import { ResourceLoadingState } from "./reader/ResourceLoadingState";
import { VideoResourceContent } from "./reader/VideoResourceContent";
import { TextResourceContent } from "./reader/TextResourceContent";
import { QuizDisplay } from "./reader/QuizDisplay";
import { extractYoutubeVideoId, isYouTubeUrl, isVideoResource, isValidYoutubeId } from "@/utils/youtube";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Award, ExternalLink, BookOpen, Video, FileText, Brain, CheckSquare, FlaskConical, Lightbulb, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";

interface ResourceContentProps {
  resource: any;
  loading: boolean;
  videoError: boolean;
  resourceContent: string;
  retryCount: number;
  isMobile: boolean;
  onExternalOpen: () => void;
  onRetryVideo: () => void;
  onVideoError: () => void;
}

export function ResourceContent({
  resource,
  loading,
  videoError,
  resourceContent,
  retryCount,
  isMobile,
  onExternalOpen,
  onRetryVideo,
  onVideoError
}: ResourceContentProps) {
  const [cachedVideoId, setCachedVideoId] = useState<string | null>(null);
  
  useEffect(() => {
    // Reset cached video ID when resource changes
    if (!resource) {
      setCachedVideoId(null);
      return;
    }

    // Prioritize the direct videoId property if it exists
    if (resource.videoId && isValidYoutubeId(resource.videoId)) {
      console.log("Using direct videoId:", resource.videoId);
      setCachedVideoId(resource.videoId);
      return;
    }
    
    // Try to extract from embedUrl if available
    if (resource.embedUrl && isYouTubeUrl(resource.embedUrl)) {
      const extractedId = extractYoutubeVideoId(resource.embedUrl);
      if (extractedId && isValidYoutubeId(extractedId)) {
        console.log("Extracted videoId from embedUrl:", extractedId);
        setCachedVideoId(extractedId);
        return;
      }
    }
    
    // Try to extract from regular url as a last resort
    if (resource.url && isYouTubeUrl(resource.url)) {
      const extractedId = extractYoutubeVideoId(resource.url);
      if (extractedId && isValidYoutubeId(extractedId)) {
        console.log("Extracted videoId from url:", extractedId);
        setCachedVideoId(extractedId);
        return;
      }
    }
    
    setCachedVideoId(null);
  }, [resource]);

  // Function to get appropriate icon for resource type
  const getResourceIcon = (type: string) => {
    const lowerType = type?.toLowerCase() || "";
    if (lowerType.includes("vidéo") || lowerType.includes("video")) {
      return <Video className="h-6 w-6 text-blue-600" />;
    } else if (lowerType.includes("exercice")) {
      return <Brain className="h-6 w-6 text-green-600" />;
    } else if (lowerType.includes("quiz")) {
      return <CheckSquare className="h-6 w-6 text-orange-600" />;
    } else if (lowerType.includes("tp") || lowerType === "travaux pratiques") {
      return <FlaskConical className="h-6 w-6 text-purple-600" />;
    } else if (lowerType.includes("cours")) {
      return <GraduationCap className="h-6 w-6 text-indigo-600" />;
    } else if (lowerType.includes("fiche")) {
      return <Lightbulb className="h-6 w-6 text-yellow-600" />;
    } else {
      return <FileText className="h-6 w-6 text-gray-600" />;
    }
  };

  // Function to get difficulty color
  const getDifficultyColor = (difficulty: string = "") => {
    const level = difficulty?.toLowerCase() || "";
    if (level.includes("avancé")) {
      return "bg-red-100 text-red-800 border-red-200";
    } else if (level.includes("intermédiaire")) {
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
    return "bg-green-100 text-green-800 border-green-200";
  };

  // Function to get type color
  const getTypeColor = (type: string) => {
    const lowerType = type?.toLowerCase() || "";
    if (lowerType.includes("vidéo") || lowerType.includes("video")) {
      return "bg-blue-100 text-blue-800 border-blue-200";
    } else if (lowerType.includes("exercice")) {
      return "bg-green-100 text-green-800 border-green-200";
    } else if (lowerType.includes("quiz")) {
      return "bg-orange-100 text-orange-800 border-orange-200";
    } else if (lowerType.includes("tp")) {
      return "bg-purple-100 text-purple-800 border-purple-200";
    } else if (lowerType.includes("cours")) {
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
    } else if (lowerType.includes("fiche")) {
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
    return "bg-gray-100 text-gray-800 border-gray-200";
  };
  
  if (!resource) return <p>Aucune ressource sélectionnée</p>;
  
  if (loading) {
    return <ResourceLoadingState />;
  }

  console.log("Type de ressource:", resource.type);
  console.log("Est-ce une vidéo?", isVideoResource(resource, cachedVideoId));

  // Determine if this is a video resource
  if (isVideoResource(resource, cachedVideoId)) {
    return (
      <VideoResourceContent
        resource={resource}
        videoId={cachedVideoId}
        resourceContent={resourceContent}
        retryCount={retryCount}
        onVideoError={onVideoError}
        onRetryVideo={onRetryVideo}
        onExternalOpen={onExternalOpen}
      />
    );
  }

  // Check if this is a quiz resource
  if (resource.type?.toLowerCase().includes("quiz")) {
    // Generate sample quiz questions based on the resource content
    const sampleQuestions = [
      {
        id: "q1",
        question: "La première loi de Newton est souvent appelée :",
        type: "multiple-choice" as const,
        options: [
          "Loi de la gravitation",
          "Loi de l'inertie", 
          "Loi de l'accélération"
        ],
        correctAnswer: "b",
        explanation: "La première loi de Newton est la loi de l'inertie."
      },
      {
        id: "q2",
        question: "Selon la deuxième loi de Newton, si la masse d'un objet double, quelle est l'effet sur l'accélération si la force reste constante ?",
        type: "multiple-choice" as const,
        options: [
          "L'accélération double",
          "L'accélération reste la même",
          "L'accélération est réduite de moitié"
        ],
        correctAnswer: "c",
        explanation: "Si la masse double, l'accélération est réduite de moitié."
      },
      {
        id: "q3",
        question: "Donnez un exemple de la troisième loi de Newton dans la vie quotidienne :",
        type: "text" as const,
        explanation: "Lorsque vous marchez, vos pieds exercent une force sur le sol, et le sol exerce une force égale et opposée qui vous propulse vers l'avant."
      }
    ];

    return (
      <QuizDisplay
        title={resource.title || "Quiz Éducatif"}
        questions={sampleQuestions}
        onComplete={(score, total) => {
          console.log(`Quiz terminé: ${score}/${total}`);
        }}
      />
    );
  }
  
  // Modern card layout with improved visual design
  return (
    <div className="space-y-6">
      {/* Resource Header Card - Enhanced */}
      <Card className="border-l-4 border-l-primary shadow-lg">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1">
              <div className="p-3 bg-primary/10 rounded-lg">
                {getResourceIcon(resource.type)}
              </div>
              <div className="flex-1 space-y-3">
                <CardTitle className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {resource.title}
                </CardTitle>
                {resource.description && (
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    {resource.description}
                  </p>
                )}
                
                {/* Enhanced badges section */}
                <div className="flex flex-wrap gap-2">
                  <Badge 
                    variant="outline" 
                    className={`font-medium ${getTypeColor(resource.type)}`}
                  >
                    {resource.type || "Ressource"}
                  </Badge>
                  
                  {resource.duration && (
                    <Badge variant="outline" className="bg-slate-100 text-slate-800 border-slate-200">
                      <Clock className="h-3 w-3 mr-1" />
                      {resource.duration} min
                    </Badge>
                  )}
                  
                  {resource.difficulty && (
                    <Badge 
                      variant="outline" 
                      className={`font-medium ${getDifficultyColor(resource.difficulty)}`}
                    >
                      <Award className="h-3 w-3 mr-1" />
                      {resource.difficulty}
                    </Badge>
                  )}
                  
                  {resource.platform && (
                    <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                      {resource.platform}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Resource Content Card - Enhanced */}
      <Card className="shadow-md">
        <CardContent className="pt-6">
          <div className="prose dark:prose-invert max-w-none prose-headings:text-gray-900 dark:prose-headings:text-gray-100 prose-p:text-gray-700 dark:prose-p:text-gray-300">
            {resourceContent ? (
              <ReactMarkdown className="leading-relaxed">{resourceContent}</ReactMarkdown>
            ) : resource.content ? (
              <ReactMarkdown className="leading-relaxed">{resource.content}</ReactMarkdown>
            ) : (
              <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-lg">
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-2 font-medium">
                  Contenu disponible via le lien externe
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  Cliquez sur "Ouvrir le lien externe" pour accéder au contenu complet
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Enhanced External Link Action */}
      {resource.url && (
        <div className="flex justify-center">
          <Button 
            onClick={onExternalOpen} 
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-200"
            size={isMobile ? "sm" : "default"}
          >
            <ExternalLink className="h-4 w-4" />
            Ouvrir le lien externe
          </Button>
        </div>
      )}
    </div>
  );
}
