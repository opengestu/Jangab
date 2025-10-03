
import { Progress } from "@/components/ui/progress";

interface SubjectProgressProps {
  progress: number;
}

export function SubjectProgressSection({ progress }: SubjectProgressProps) {
  return (
    <div className="mt-2">
      <div className="flex justify-between text-xs sm:text-sm mb-1">
        <span>Progression</span>
        <span>{progress}%</span>
      </div>
      <Progress value={progress} className="h-2" />
    </div>
  );
}
