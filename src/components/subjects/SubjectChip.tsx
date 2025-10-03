
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface SubjectChipProps {
  name: string;
  description: string;
  resources: number;
  className?: string;
}

export const SubjectChip = ({ name, description, resources, className }: SubjectChipProps) => {
  return (
    <div
      className={cn(
        "flex flex-col p-4 rounded-lg border bg-card text-card-foreground shadow-sm hover:bg-muted/50 transition-colors cursor-pointer h-full",
        className
      )}
    >
      <h3 className="text-base font-medium mb-1">{name}</h3>
      <p className="text-sm text-muted-foreground mb-2 flex-grow">{description}</p>
      <div className="flex items-center text-xs text-muted-foreground mt-auto">
        <BookOpen className="h-3.5 w-3.5 mr-1.5" />
        <span>{resources} ressources</span>
      </div>
    </div>
  );
};
