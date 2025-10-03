
import { Trophy } from "lucide-react";

interface DayProgressBarProps {
  day: {
    jour: string;
    heures: number;
    objectif: number;
  };
  isSelected: boolean;
  onClick: () => void;
}

export const DayProgressBar = ({ day, isSelected, onClick }: DayProgressBarProps) => {
  // Calculer la hauteur maximale pour l'affichage (utiliser un objectif minimum pour la visualisation)
  const maxObjectifForDisplay = Math.max(day.objectif || 0.5, 2.5);
  const maxHeuresForDisplay = Math.max(day.heures, maxObjectifForDisplay);
  
  return (
    <div 
      className="flex flex-col items-center cursor-pointer relative group"
      onClick={onClick}
    >
      <div className="absolute -top-10 w-full text-center">
        <div className={`text-xs font-medium px-2 py-1 bg-gray-50 border rounded-full shadow-sm inline-block transform transition-all ${isSelected ? 'scale-110 bg-primary/10 border-primary/20' : ''}`}>
          {day.heures}h / {day.objectif === 0 ? "repos" : `${day.objectif}h`}
        </div>
      </div>
      <div className="w-12 relative">
        {day.objectif > 0 ? (
          <>
            <div 
              className="absolute inset-0 bg-primary/10 rounded-t-md" 
              style={{ height: `${(day.objectif / maxObjectifForDisplay) * 100}px` }}
            />
            <div 
              className={`bg-primary w-full rounded-t-md transition-all duration-500 ${isSelected ? 'bg-primary' : 'bg-primary/80'}`}
              style={{ height: `${(day.heures / maxObjectifForDisplay) * 100}px` }}
            />
            {day.heures >= day.objectif && (
              <div className="absolute -top-3 right-0 transform translate-x-1/2">
                <Trophy className="h-4 w-4 text-amber-500" />
              </div>
            )}
          </>
        ) : (
          // Jour de repos - affichage spécial
          <div className="w-full h-16 bg-gray-200 rounded-md flex items-center justify-center">
            <span className="text-xs text-gray-500 font-medium">Repos</span>
          </div>
        )}
      </div>
      <div className={`mt-2 text-xs text-center ${isSelected ? 'font-bold' : ''}`}>
        <div className="text-muted-foreground">
          {day.objectif === 0 ? "Repos" : `${day.objectif}h`}
        </div>
        <div className={`${isSelected ? 'text-primary' : ''}`}>{day.jour}</div>
      </div>
    </div>
  );
};
