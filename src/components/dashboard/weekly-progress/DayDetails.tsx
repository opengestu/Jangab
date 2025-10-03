
import { Badge } from "@/components/ui/badge";
import { getFullDayName } from "@/utils/dateFormatters";

interface DayDetailsProps {
  day: {
    jour: string;
    heures: number;
    objectif: number;
  };
}

export const DayDetails = ({ day }: DayDetailsProps) => {
  const progressPercentage = day.objectif > 0 ? Math.round((day.heures / day.objectif) * 100) : 0;
  
  return (
    <div className="mt-4 p-3 bg-primary/5 rounded-xl">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-medium">{getFullDayName(day.jour)}</h4>
        <Badge 
          variant={day.heures >= day.objectif ? "default" : "outline"} 
          className={day.heures >= day.objectif ? "bg-green-500 text-white" : ""}
        >
          {day.objectif === 0 ? "Jour de repos" : 
           day.heures >= day.objectif ? "Objectif atteint" : "En cours"}
        </Badge>
      </div>
      <div className="text-sm text-muted-foreground">
        <p>Étude réalisée: <span className="font-medium text-foreground">{day.heures}h</span></p>
        <p>Objectif: <span className="font-medium text-foreground">
          {day.objectif === 0 ? "Aucun" : `${day.objectif}h`}
        </span></p>
        {day.objectif > 0 && (
          <p>Progression: <span className="font-medium text-foreground">{progressPercentage}%</span></p>
        )}
      </div>
    </div>
  );
};
