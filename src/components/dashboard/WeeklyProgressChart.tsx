
import React, { useState } from "react";
import { BarChart2, Trophy } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { DayDetails } from "./weekly-progress/DayDetails";
import { DayProgressBar } from "./weekly-progress/DayProgressBar";
import { useWeeklyProgress } from "@/hooks/useWeeklyProgress";
import { Skeleton } from "@/components/ui/skeleton";

export function WeeklyProgressChart() {
  const weeklyProgress = useWeeklyProgress();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const totalHours = weeklyProgress.reduce((sum, day) => sum + day.heures, 0);
  const totalObjectif = weeklyProgress.reduce((sum, day) => sum + day.objectif, 0);
  const progressPercentage = totalObjectif > 0 ? Math.round((totalHours / totalObjectif) * 100) : 0;
  
  const handleDayClick = (jour: string) => {
    setSelectedDay(selectedDay === jour ? null : jour);
  };

  if (weeklyProgress.length === 0) {
    return (
      <Card className="lg:col-span-2 rounded-3xl border-0 shadow-sm bg-white overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            <div className="flex items-center">
              <BarChart2 className="mr-2 h-5 w-5" />
              Progression hebdomadaire
            </div>
          </CardTitle>
          <CardDescription>
            Chargement de vos données...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-2">
            <Skeleton className="h-[200px] rounded-md" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="lg:col-span-2 rounded-3xl border-0 shadow-sm bg-white overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center">
            <BarChart2 className="mr-2 h-5 w-5" />
            Progression hebdomadaire
          </div>
          <div className="flex items-center text-base">
            <Trophy className="mr-2 h-4 w-4 text-amber-500" />
            <span>{progressPercentage}%</span>
          </div>
        </CardTitle>
        <CardDescription>
          Suivi de vos heures d'études par jour
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="flex h-[250px] items-end gap-2 justify-between px-2 overflow-visible">
          {weeklyProgress.map((day) => (
            <DayProgressBar
              key={day.jour}
              day={day}
              isSelected={selectedDay === day.jour}
              onClick={() => handleDayClick(day.jour)}
            />
          ))}
        </div>
        
        {selectedDay && (
          <DayDetails day={weeklyProgress.find(d => d.jour === selectedDay)!} />
        )}
        
        {!selectedDay && (
          <div className="mt-6 flex justify-end">
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full px-5 py-1 text-primary border-primary hover:bg-primary/10"
              asChild
            >
              <Link to="/statistics">
                Voir plus de statistiques
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
