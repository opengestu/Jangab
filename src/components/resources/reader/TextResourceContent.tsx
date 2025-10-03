
import React from "react";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface TextResourceContentProps {
  resourceContent: string;
  resourceUrl?: string;
  isMobile: boolean;
  onExternalOpen: () => void;
}

export function TextResourceContent({
  resourceContent,
  resourceUrl,
  isMobile,
  onExternalOpen
}: TextResourceContentProps) {
  return (
    <div className="prose dark:prose-invert max-w-none text-sm sm:text-base">
      <ReactMarkdown>{resourceContent}</ReactMarkdown>
      
      {resourceUrl && (
        <div className="mt-4">
          <Button 
            onClick={onExternalOpen} 
            className="flex items-center gap-2"
            size={isMobile ? "sm" : "default"}
          >
            <ExternalLink className="h-4 w-4" />
            Voir la ressource complète
          </Button>
        </div>
      )}
    </div>
  );
}
