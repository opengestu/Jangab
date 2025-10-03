
import { CardDescription, CardTitle } from "@/components/ui/card";
import { PriorityBadge } from "./PriorityBadge";
import { Subject } from "@/types/subject";

interface SubjectHeaderProps {
  subject: Subject;
}

export function SubjectHeader({ subject }: SubjectHeaderProps) {
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  return (
    <>
      <div>
        <CardTitle className="text-lg line-clamp-1">{subject.name}</CardTitle>
        <CardDescription className="text-xs sm:text-sm text-muted-foreground/80">
          Dernière étude: {formatDate(subject.lastStudied)}
        </CardDescription>
      </div>
      <div className="flex flex-wrap mt-2 gap-2">
        <PriorityBadge priority={subject.priority} />
      </div>
    </>
  );
}
