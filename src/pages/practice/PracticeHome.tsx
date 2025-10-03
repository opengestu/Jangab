import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from '@/components/ui/badge';
import { FlaskConical, BookOpen, Briefcase } from 'lucide-react';

export default function PracticeHome() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const goToSimulations = () => {
    // Navigate to simulations page
    navigate('/simulations');
  };

  return (
    <div className={`relative min-h-screen bg-gradient-to-br from-teal-50 to-cyan-100 ${isMobile ? 'pt-0 pb-20' : 'pt-8 pb-12'}`}>
      {/* Header avec couleurs JàngLab (padding réduit) */}
      <div className="bg-teal-400 text-white py-2 mb-4">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-2">JàngLab - Pratiquer</h1>
        </div>
        
      </div>

  <div className="max-w-6xl mx-auto px-4">
        {/* Kits pratiques JangLab - carte promotionnelle */}
        <div className="mb-8">
          <Card className="bg-white rounded-2xl shadow-lg p-4">
            <div className="flex flex-col md:flex-row items-center md:items-stretch gap-4">
              <div className="flex-shrink-0 w-24 h-24 rounded-xl bg-gradient-to-br from-teal-200 to-cyan-100 flex items-center justify-center">
                <FlaskConical className="h-10 w-10 text-teal-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-1">Kits pratiques JàngLab</h3>
                <p className="text-muted-foreground mb-3">Des kits physiques et activités guidées pour expérimenter en classe et à la maison.</p>
                <Badge variant="outline" className="text-sm">Bientôt disponible</Badge>
              </div>
              <div className="w-full md:w-48">
                <Button disabled className="mt-3 md:mt-0 w-full opacity-80 cursor-not-allowed">Bientôt disponible</Button>
              </div>
            </div>
          </Card>
        </div>
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Choisis ton type de pratique</h2>
          <p className="text-gray-600 text-lg">
            Applique ce que tu as appris à travers des simulations, des exercices ou des projets réels.
          </p>
        </div>

        {/* Trois cartes principales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Simulations interactives */}
          <Card className="relative bg-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader className="text-center p-6">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FlaskConical className="h-8 w-8 text-teal-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Simulations interactives</h3>
              <p className="text-gray-600">
                Manipule des expériences virtuelles pour mieux comprendre la théorie.
              </p>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <Button onClick={goToSimulations} className="w-full bg-teal-400 hover:bg-teal-500 text-white">
                Commencer
              </Button>
            </CardContent>
          </Card>

          {/* Exercices pratiques */}
          <Card className="relative bg-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Exercices pratiques</h3>
              <p className="text-gray-600">
                Résous des problèmes et teste tes connaissances étape par étape.
              </p>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <Button className="w-full bg-green-400 hover:bg-green-500 text-white">
                Faire un exercice
              </Button>
            </CardContent>
          </Card>

          {/* Missions & Projets */}
          <Card className="relative bg-white shadow-lg">
            <CardHeader className="text-center p-6">
              <div className="w-16 h-16 bg-fuchsia-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="h-8 w-8 text-fuchsia-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Missions & Projets</h3>
              <p className="text-gray-600">
                Travaille sur des cas concrets proposés par nos partenaires.
              </p>
            </CardHeader>
            <CardContent className="p-6 pt-0">
                <div className="mb-3">
                <Badge variant="outline" className="text-sm">Bientôt disponible</Badge>
              </div>
              <Button disabled className="w-full opacity-80 cursor-not-allowed">Bientôt disponible</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
