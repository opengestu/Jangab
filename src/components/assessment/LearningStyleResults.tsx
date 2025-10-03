import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
// import { NotificationButton } from '@/components/notifications/NotificationButton';
import { useAuth } from '@/components/auth/useAuth';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Eye, Ear, Hand, FileText, Brain, RotateCcw } from 'lucide-react';

interface LearningStyleResultsProps {
  results: {
    visual_score: number;
    auditory_score: number;
    kinesthetic_score: number;
    reading_writing_score: number;
    dominant_style: string;
  };
  onRetake?: () => void;
}

export const LearningStyleResults = ({ results, onRetake }: LearningStyleResultsProps) => {
  const { user } = useAuth();
  const totalScore = results.visual_score + results.auditory_score + 
                    results.kinesthetic_score + results.reading_writing_score;

  const styles = [
    {
      key: 'visual',
      name: 'Visuel',
      score: results.visual_score,
      percentage: (results.visual_score / totalScore) * 100,
      icon: Eye,
      color: 'bg-blue-500',
      description: 'Vous apprenez mieux avec des images, diagrammes et supports visuels',
      tips: [
        'Utilisez des cartes mentales colorées',
        'Regardez des vidéos éducatives',
        'Créez des schémas et diagrammes',
        'Utilisez des surligneurs de couleurs différentes'
      ]
    },
    {
      key: 'auditory',
      name: 'Auditif',
      score: results.auditory_score,
      percentage: (results.auditory_score / totalScore) * 100,
      icon: Ear,
      color: 'bg-green-500',
      description: 'Vous apprenez mieux en écoutant et en parlant',
      tips: [
        'Lisez vos cours à voix haute',
        'Participez aux discussions de groupe',
        'Écoutez des podcasts éducatifs',
        'Enregistrez-vous en récitant vos leçons'
      ]
    },
    {
      key: 'kinesthetic',
      name: 'Kinesthésique',
      score: results.kinesthetic_score,
      percentage: (results.kinesthetic_score / totalScore) * 100,
      icon: Hand,
      color: 'bg-orange-500',
      description: 'Vous apprenez mieux en manipulant et en pratiquant',
      tips: [
        'Faites des exercices pratiques',
        'Utilisez des objets pour illustrer',
        'Prenez des pauses actives',
        'Écrivez en marchant ou debout'
      ]
    },
    {
      key: 'reading_writing',
      name: 'Lecture/Écriture',
      score: results.reading_writing_score,
      percentage: (results.reading_writing_score / totalScore) * 100,
      icon: FileText,
      color: 'bg-purple-500',
      description: 'Vous apprenez mieux en lisant et en écrivant',
      tips: [
        'Prenez des notes détaillées',
        'Faites des résumés écrits',
        'Lisez beaucoup de textes',
        'Créez des listes et glossaires'
      ]
    }
  ];

  const dominantStyleData = styles.find(style => style.key === results.dominant_style);
  const sortedStyles = styles.sort((a, b) => b.score - a.score);
  const DominantIcon = dominantStyleData?.icon;

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Résultat principal */}
      <Card>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-primary/10">
              <Brain className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">Votre profil d'apprentissage</CardTitle>
          <CardDescription>
            Voici les résultats de votre diagnostic personnalisé
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Style dominant */}
          {dominantStyleData && (
            <>
              {/* NotificationButton supprimé pour la page diagnostic */}
              {/* Dominant style card: show Badge with NotificationButton to its right */}
              <div className="p-6 rounded-lg bg-muted/50">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="default" className="text-sm px-4 py-2">
                    Style dominant
                  </Badge>
                  {/* NotificationButton supprimé pour la page diagnostic */}
                </div>
                <div className="flex flex-col items-center md:flex-row md:items-center md:justify-between md:gap-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-primary/10">
                      {DominantIcon && <DominantIcon className="h-6 w-6 text-primary" />}
                    </div>
                    <div className="text-center md:text-left">
                      <h3 className="text-xl font-semibold mb-1">{dominantStyleData.name}</h3>
                      <p className="text-muted-foreground text-sm">{dominantStyleData.description}</p>
                    </div>
                  </div>

                  <div className="mt-4 md:mt-0 text-2xl font-bold text-primary">
                    {Math.round(dominantStyleData.percentage)}%
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Répartition détaillée */}
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Répartition de vos styles d'apprentissage</h4>
            {sortedStyles.map((style) => {
              const IconComponent = style.icon;
              return (
                <div key={style.key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IconComponent className="h-4 w-4" />
                      <span className="font-medium">{style.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {Math.round(style.percentage)}%
                    </span>
                  </div>
                  <Progress value={style.percentage} className="h-2" />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Conseils personnalisés */}
      {dominantStyleData && (
        <Card>
          <CardHeader>
            <CardTitle>Conseils pour optimiser votre apprentissage</CardTitle>
            <CardDescription>
              Basés sur votre profil {dominantStyleData.name.toLowerCase()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {dominantStyleData.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-sm">{tip}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-center">
        <Button variant="outline" onClick={onRetake} className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4" />
          Refaire le diagnostic
        </Button>
      </div>
    </div>
  );
};
