
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { BarChart, PieChart, LineChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Pie, Cell } from 'recharts';
import { Clock, BookOpen, CalendarCheck } from "lucide-react";

// Mock data for statistics
const weeklyStudyHours = [
  { day: 'Lun', hours: 4.5 },
  { day: 'Mar', hours: 3.0 },
  { day: 'Mer', hours: 5.5 },
  { day: 'Jeu', hours: 2.0 },
  { day: 'Ven', hours: 3.5 },
  { day: 'Sam', hours: 6.0 },
  { day: 'Dim', hours: 1.0 },
];

const subjectDistribution = [
  { name: 'Mathématiques', value: 35 },
  { name: 'Physique', value: 25 },
  { name: 'Histoire', value: 15 },
  { name: 'Anglais', value: 10 },
  { name: 'Chimie', value: 10 },
  { name: 'Informatique', value: 5 },
];

const monthlyProgress = [
  { month: 'Jan', progress: 55 },
  { month: 'Fév', progress: 65 },
  { month: 'Mar', progress: 60 },
  { month: 'Avr', progress: 75 },
  { month: 'Mai', progress: 70 },
  { month: 'Juin', progress: 80 },
  { month: 'Juil', progress: 78 },
  { month: 'Août', progress: 65 },
  { month: 'Sep', progress: 72 },
  { month: 'Oct', progress: 75 },
  { month: 'Nov', progress: 82 },
  { month: 'Déc', progress: 90 },
];

const statusDistribution = [
  { name: 'Compris', value: 50, color: '#22c55e' },
  { name: 'À revoir', value: 30, color: '#f59e0b' },
  { name: 'Non compris', value: 20, color: '#ef4444' },
];

export default function Statistics() {
  const [timeRange, setTimeRange] = useState("weekly");
  
  const totalStudyHours = weeklyStudyHours.reduce((sum, day) => sum + day.hours, 0);
  const averageDailyHours = totalStudyHours / 7;
  const mostProductiveDay = [...weeklyStudyHours].sort((a, b) => b.hours - a.hours)[0];

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Statistiques</h1>
          <p className="text-muted-foreground">Visualisez votre progression et vos habitudes d'étude</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Période" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Cette semaine</SelectItem>
              <SelectItem value="monthly">Ce mois</SelectItem>
              <SelectItem value="quarterly">Ce trimestre</SelectItem>
              <SelectItem value="yearly">Cette année</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            Exporter
          </Button>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total d'heures étudiées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-2xl font-bold">{totalStudyHours.toFixed(1)}h</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Moyenne: {averageDailyHours.toFixed(1)}h par jour
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Matières maîtrisées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <BookOpen className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-2xl font-bold">{statusDistribution[0].value}%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              De toutes vos matières
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Jour le plus productif</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <CalendarCheck className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-2xl font-bold">{mostProductiveDay.day}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {mostProductiveDay.hours.toFixed(1)}h d'étude
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Temps d'étude par jour</CardTitle>
            <CardDescription>Distribution de vos heures d'étude sur la semaine</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyStudyHours} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis label={{ value: 'Heures', angle: -90, position: 'insideLeft' }} />
                  <Tooltip formatter={(value) => [`${value} heures`, 'Temps d\'étude']} />
                  <Legend />
                  <Bar dataKey="hours" name="Heures d'étude" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Distribution par matière</CardTitle>
            <CardDescription>Pourcentage du temps consacré à chaque matière</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={subjectDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="hsl(var(--primary))"
                    dataKey="value"
                  >
                    {subjectDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(${220 + index * 30}, 70%, 50%)`} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'Pourcentage']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Progression mensuelle</CardTitle>
            <CardDescription>Évolution de votre progression globale</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyProgress} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[0, 100]} label={{ value: '%', angle: -90, position: 'insideLeft' }} />
                  <Tooltip formatter={(value) => [`${value}%`, 'Progression']} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="progress" 
                    name="Progression (%)" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    activeDot={{ r: 8 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Distribution par statut</CardTitle>
            <CardDescription>Répartition des matières selon leur statut</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'Pourcentage']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
