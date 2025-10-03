import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useIsMobile } from "@/hooks/use-mobile";
import { BackButton } from "@/components/ui/back-button";
import { Target, Clock, Bell, Calendar, TrendingUp, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function StudyGoals() {
  const isMobile = useIsMobile();
  const toast = useToast();
  
  // Objectifs de temps
  const [dailyGoal, setDailyGoal] = useState(2);
  const [weeklyGoal, setWeeklyGoal] = useState(14);
  const [monthlyGoal, setMonthlyGoal] = useState(60);
  
  // Préférences de notifications
  const [morningNotifications, setMorningNotifications] = useState(true);
  const [afternoonNotifications, setAfternoonNotifications] = useState(true);
  const [eveningNotifications, setEveningNotifications] = useState(false);
  const [weekendNotifications, setWeekendNotifications] = useState(false);
  
  // Heures de notifications
  const [morningTime, setMorningTime] = useState("08:00");
  const [afternoonTime, setAfternoonTime] = useState("14:00");
  const [eveningTime, setEveningTime] = useState("20:00");
  
  // Fréquence des rappels
  const [reminderFrequency, setReminderFrequency] = useState("daily");
  
  // Progression actuelle (données simulées)
  const [currentProgress] = useState({
    today: 1.5,
    thisWeek: 8,
    thisMonth: 25
  });

  // Calculer les pourcentages de progression
  const dailyProgress = Math.min((currentProgress.today / dailyGoal) * 100, 100);
  const weeklyProgress = Math.min((currentProgress.thisWeek / weeklyGoal) * 100, 100);
  const monthlyProgress = Math.min((currentProgress.thisMonth / monthlyGoal) * 100, 100);

  const handleSaveGoals = () => {
    // Ici on sauvegarderait les objectifs dans la base de données
    toast({
      title: "Objectifs sauvegardés",
      description: "Vos objectifs d'étude ont été mis à jour avec succès.",
    });
  };

  const handleSaveNotifications = () => {
    // Ici on sauvegarderait les préférences de notifications
    toast({
      title: "Notifications configurées",
      description: "Vos préférences de notification ont été sauvegardées.",
    });
  };

  return (
    <div className={`container mx-auto py-4 sm:py-6 px-4 md:px-6 lg:px-8 ${isMobile ? 'pb-20' : ''}`}>
      <div className="mb-4">
        <BackButton to="/dashboard" className="mb-4" />
      </div>
      
      <div className="mb-6 sm:mb-8">
        <h1 className={`${isMobile ? 'text-xl sm:text-2xl' : 'text-3xl'} font-semibold mb-1 sm:mb-2`}>
          Objectifs d'étude
        </h1>
        <p className={`${isMobile ? 'text-xs sm:text-sm' : 'text-base'} text-muted-foreground`}>
          Définissez vos objectifs de temps d'étude et configurez vos notifications
        </p>
      </div>

      <div className="space-y-6">
        {/* Objectifs de temps d'étude */}
        <Card>
          <CardHeader className={`${isMobile ? 'p-3' : 'p-4'}`}>
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-500" />
              <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'}`}>
                Objectifs de temps d'étude
              </CardTitle>
            </div>
            <CardDescription className={`${isMobile ? 'text-xs' : 'text-sm'}`}>
              Définissez combien d'heures vous voulez étudier par jour, semaine et mois
            </CardDescription>
          </CardHeader>
          <CardContent className={`${isMobile ? 'p-3 pt-0' : 'p-4 pt-0'}`}>
            <div className="space-y-6">
              {/* Objectif quotidien */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="daily-goal">Objectif quotidien (heures)</Label>
                  <span className="text-sm font-medium">{dailyGoal}h</span>
                </div>
                <Input
                  id="daily-goal"
                  type="number"
                  min="0.5"
                  max="12"
                  step="0.5"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Number(e.target.value))}
                />
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Progression aujourd'hui</span>
                    <span>{currentProgress.today}h / {dailyGoal}h</span>
                  </div>
                  <Progress value={dailyProgress} className="h-2" />
                </div>
              </div>

              {/* Objectif hebdomadaire */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="weekly-goal">Objectif hebdomadaire (heures)</Label>
                  <span className="text-sm font-medium">{weeklyGoal}h</span>
                </div>
                <Input
                  id="weekly-goal"
                  type="number"
                  min="1"
                  max="70"
                  value={weeklyGoal}
                  onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                />
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Progression cette semaine</span>
                    <span>{currentProgress.thisWeek}h / {weeklyGoal}h</span>
                  </div>
                  <Progress value={weeklyProgress} className="h-2" />
                </div>
              </div>

              {/* Objectif mensuel */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="monthly-goal">Objectif mensuel (heures)</Label>
                  <span className="text-sm font-medium">{monthlyGoal}h</span>
                </div>
                <Input
                  id="monthly-goal"
                  type="number"
                  min="1"
                  max="300"
                  value={monthlyGoal}
                  onChange={(e) => setMonthlyGoal(Number(e.target.value))}
                />
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Progression ce mois</span>
                    <span>{currentProgress.thisMonth}h / {monthlyGoal}h</span>
                  </div>
                  <Progress value={monthlyProgress} className="h-2" />
                </div>
              </div>

              <Button onClick={handleSaveGoals} className="w-full">
                <Save className="h-4 w-4 mr-2" />
                Sauvegarder les objectifs
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Configuration des notifications */}
        <Card>
          <CardHeader className={`${isMobile ? 'p-3' : 'p-4'}`}>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-green-500" />
              <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'}`}>
                Notifications de rappel
              </CardTitle>
            </div>
            <CardDescription className={`${isMobile ? 'text-xs' : 'text-sm'}`}>
              Configurez quand vous voulez recevoir des rappels pour étudier
            </CardDescription>
          </CardHeader>
          <CardContent className={`${isMobile ? 'p-3 pt-0' : 'p-4 pt-0'}`}>
            <div className="space-y-6">
              {/* Fréquence des rappels */}
              <div className="space-y-2">
                <Label>Fréquence des rappels</Label>
                <Select value={reminderFrequency} onValueChange={setReminderFrequency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Quotidien</SelectItem>
                    <SelectItem value="weekly">Hebdomadaire</SelectItem>
                    <SelectItem value="custom">Personnalisé</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Notifications matin */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Rappels du matin</Label>
                  <p className="text-sm text-muted-foreground">
                    Notifications pour commencer la journée d'étude
                  </p>
                </div>
                <Switch 
                  checked={morningNotifications} 
                  onCheckedChange={setMorningNotifications}
                />
              </div>
              
              {morningNotifications && (
                <div className="ml-4 space-y-2">
                  <Label htmlFor="morning-time">Heure du matin</Label>
                  <Input
                    id="morning-time"
                    type="time"
                    value={morningTime}
                    onChange={(e) => setMorningTime(e.target.value)}
                  />
                </div>
              )}

              {/* Notifications après-midi */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Rappels de l'après-midi</Label>
                  <p className="text-sm text-muted-foreground">
                    Notifications pour maintenir le rythme d'étude
                  </p>
                </div>
                <Switch 
                  checked={afternoonNotifications} 
                  onCheckedChange={setAfternoonNotifications}
                />
              </div>
              
              {afternoonNotifications && (
                <div className="ml-4 space-y-2">
                  <Label htmlFor="afternoon-time">Heure de l'après-midi</Label>
                  <Input
                    id="afternoon-time"
                    type="time"
                    value={afternoonTime}
                    onChange={(e) => setAfternoonTime(e.target.value)}
                  />
                </div>
              )}

              {/* Notifications soir */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Rappels du soir</Label>
                  <p className="text-sm text-muted-foreground">
                    Notifications pour terminer la journée d'étude
                  </p>
                </div>
                <Switch 
                  checked={eveningNotifications} 
                  onCheckedChange={setEveningNotifications}
                />
              </div>
              
              {eveningNotifications && (
                <div className="ml-4 space-y-2">
                  <Label htmlFor="evening-time">Heure du soir</Label>
                  <Input
                    id="evening-time"
                    type="time"
                    value={eveningTime}
                    onChange={(e) => setEveningTime(e.target.value)}
                  />
                </div>
              )}

              {/* Notifications weekend */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Rappels le weekend</Label>
                  <p className="text-sm text-muted-foreground">
                    Recevoir des notifications les samedis et dimanches
                  </p>
                </div>
                <Switch 
                  checked={weekendNotifications} 
                  onCheckedChange={setWeekendNotifications}
                />
              </div>

              <Button onClick={handleSaveNotifications} className="w-full">
                <Bell className="h-4 w-4 mr-2" />
                Sauvegarder les notifications
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Résumé des objectifs */}
        <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-3'}`}>
          <Card>
            <CardContent className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-500" />
                <div>
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                    Aujourd'hui
                  </p>
                  <p className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold`}>
                    {Math.round(dailyProgress)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-green-500" />
                <div>
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                    Cette semaine
                  </p>
                  <p className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold`}>
                    {Math.round(weeklyProgress)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-500" />
                <div>
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                    Ce mois
                  </p>
                  <p className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold`}>
                    {Math.round(monthlyProgress)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
