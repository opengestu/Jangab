
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useIsMobile } from "@/hooks/use-mobile";
import { BackButton } from "@/components/ui/back-button";
import { Calendar, Clock, BookOpen, TrendingUp, Filter } from "lucide-react";

export default function History() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState("all");

  // Mock data for demonstration
  const sessionHistory = [
    {
      id: 1,
      title: "Révision Mathématiques",
      subject: "Mathématiques",
      date: "2025-01-15",
      duration: "2h 30min",
      status: "completed",
      score: 85
    },
    {
      id: 2,
      title: "Étude Physique Quantique",
      subject: "Physique",
      date: "2025-01-14",
      duration: "1h 45min",
      status: "completed",
      score: 78
    },
    {
      id: 3,
      title: "Exercices Chimie",
      subject: "Chimie",
      date: "2025-01-13",
      duration: "3h 15min",
      status: "completed",
      score: 92
    },
    {
      id: 4,
      title: "Session incomplète",
      subject: "Biologie",
      date: "2025-01-12",
      duration: "30min",
      status: "incomplete",
      score: null
    }
  ];

  const filteredSessions = sessionHistory.filter(session => {
    if (activeTab === "all") return true;
    return session.status === activeTab;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Terminé</Badge>;
      case "incomplete":
        return <Badge className="bg-yellow-100 text-yellow-800">Incomplet</Badge>;
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const totalSessions = sessionHistory.length;
  const completedSessions = sessionHistory.filter(s => s.status === "completed").length;
  const averageScore = sessionHistory
    .filter(s => s.score !== null)
    .reduce((acc, s) => acc + s.score!, 0) / sessionHistory.filter(s => s.score !== null).length;

  return (
    <div className={`container mx-auto py-4 sm:py-6 px-4 md:px-6 lg:px-8 ${isMobile ? 'pb-20' : ''}`}>
      <div className="mb-4">
        <BackButton to="/dashboard" className="mb-4" />
      </div>
      
      <div className="mb-6 sm:mb-8">
        <h1 className={`${isMobile ? 'text-xl sm:text-2xl' : 'text-3xl'} font-semibold mb-1 sm:mb-2`}>
          Historique des sessions
        </h1>
        <p className={`${isMobile ? 'text-xs sm:text-sm' : 'text-base'} text-muted-foreground`}>
          Consultez vos sessions d'étude passées et vos progrès
        </p>
      </div>

      {/* Statistics Overview */}
      <div className={`grid gap-4 mb-6 ${isMobile ? 'grid-cols-1' : 'md:grid-cols-3'}`}>
        <Card>
          <CardContent className={`${isMobile ? 'p-3' : 'p-4'}`}>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-500" />
              <div>
                <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                  Sessions totales
                </p>
                <p className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold`}>
                  {totalSessions}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className={`${isMobile ? 'p-3' : 'p-4'}`}>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-green-500" />
              <div>
                <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                  Taux de completion
                </p>
                <p className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold`}>
                  {Math.round((completedSessions / totalSessions) * 100)}%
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
                  Score moyen
                </p>
                <p className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold`}>
                  {Math.round(averageScore)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Card className="mb-6">
        <CardContent className={`${isMobile ? 'p-3' : 'p-4'}`}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className={`mb-4 ${isMobile ? 'grid grid-cols-3 h-auto gap-1' : ''}`}>
              <TabsTrigger value="all" className={isMobile ? "py-1 text-xs" : ""}>
                Toutes
              </TabsTrigger>
              <TabsTrigger value="completed" className={isMobile ? "py-1 text-xs" : ""}>
                Terminées
              </TabsTrigger>
              <TabsTrigger value="incomplete" className={isMobile ? "py-1 text-xs" : ""}>
                Incomplètes
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* Sessions List */}
      <div className="space-y-4">
        {filteredSessions.map((session) => (
          <Card key={session.id} className="hover:shadow-md transition-shadow">
            <CardHeader className={`${isMobile ? 'p-3' : 'p-4'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className={`${isMobile ? 'text-sm' : 'text-base'}`}>
                    {session.title}
                  </CardTitle>
                  <CardDescription className={`${isMobile ? 'text-xs' : 'text-sm'}`}>
                    {session.subject}
                  </CardDescription>
                </div>
                {getStatusBadge(session.status)}
              </div>
            </CardHeader>
            <CardContent className={`${isMobile ? 'p-3 pt-0' : 'p-4 pt-0'}`}>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(session.date).toLocaleDateString('fr-FR')}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {session.duration}
                </div>
                {session.score && (
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-4 w-4" />
                    Score: {session.score}%
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSessions.length === 0 && (
        <div className="text-center py-8">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">
            Aucune session trouvée pour ce filtre.
          </p>
          <Button variant="outline" onClick={() => setActiveTab("all")}>
            Voir toutes les sessions
          </Button>
        </div>
      )}
    </div>
  );
}
