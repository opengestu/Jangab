
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useLearningStyleAssessment, questions } from '@/hooks/useLearningStyleAssessment';
import { Brain, ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface LearningStyleAssessmentProps {
  onComplete?: () => void;
}

export const LearningStyleAssessment = ({ onComplete }: LearningStyleAssessmentProps) => {
  const {
    currentQuestion,
    answers,
    isSubmitting,
    handleAnswer,
    nextQuestion,
    previousQuestion,
    submitAssessment
  } = useLearningStyleAssessment();

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestion === questions.length - 1;
  const hasAnswer = answers[currentQ.id] !== undefined;
  const allQuestionsAnswered = questions.every(q => answers[q.id] !== undefined);

  const getQuestionOptions = (questionId: string) => {
    const optionsMap: Record<string, string[]> = {
      'q1': [
        'Voir des diagrammes et des images',
        'Écouter des explications détaillées',
        'Manipuler et essayer moi-même',
        'Lire les instructions étape par étape'
      ],
      'q2': [
        'Regarder des vidéos et des graphiques',
        'Discuter avec d\'autres ou écouter',
        'Faire des exercices pratiques',
        'Prendre des notes détaillées'
      ],
      'q3': [
        'Visualise l\'information dans ma tête',
        'Me répète l\'information à voix haute',
        'Associe l\'info à un geste ou mouvement',
        'Écris et relis plusieurs fois'
      ],
      'q4': [
        'Cherche des images et diagrammes',
        'Lis à voix haute',
        'Bouge ou marche en lisant',
        'Prends des notes en marge'
      ],
      'q5': [
        'Il y a des supports visuels',
        'Le professeur explique oralement',
        'On fait des travaux pratiques',
        'On prend beaucoup de notes'
      ],
      'q6': [
        'Des schémas et dessins',
        'Des mots et des discussions',
        'Des démonstrations pratiques',
        'Des listes et du texte écrit'
      ],
      'q7': [
        'Je regarde des démonstrations',
        'J\'écoute des explications',
        'J\'essaie immédiatement',
        'Je lis d\'abord la théorie'
      ],
      'q8': [
        'Je crée des cartes mentales',
        'Je me récite mes cours',
        'Je fais des fiches que je manipule',
        'Je recopie et résume mes notes'
      ],
      'q9': [
        'Regarder les œuvres d\'art',
        'Écouter les guides audio',
        'Toucher les objets autorisés',
        'Lire toutes les descriptions'
      ],
      'q10': [
        'Je dessine le problème',
        'J\'en parle avec quelqu\'un',
        'Je teste différentes solutions',
        'J\'écris toutes les étapes'
      ],
      'q11': [
        'Je regarde d\'abord les schémas',
        'Je demande de l\'aide oralement',
        'Je commence à assembler directement',
        'Je lis entièrement la notice'
      ],
      'q12': [
        'Je fais des mind maps colorées',
        'Je me parle ou discute avec d\'autres',
        'Je classe physiquement mes documents',
        'Je fais des listes détaillées'
      ]
    };
    return optionsMap[questionId] || [];
  };

  const handleRadioChange = (value: string) => {
    handleAnswer(currentQ.id, parseInt(value));
  };

  const handleNext = () => {
    if (isLastQuestion && allQuestionsAnswered) {
      submitAssessment();
      onComplete?.();
    } else {
      nextQuestion();
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-6 w-6 text-primary" />
            <CardTitle>Diagnostic de votre style d'apprentissage</CardTitle>
          </div>
          <CardDescription>
            Découvrez comment vous apprenez le mieux pour personnaliser votre expérience d'étude
          </CardDescription>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Question {currentQuestion + 1} sur {questions.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">{currentQ.question}</h3>
            
            <RadioGroup
              value={answers[currentQ.id]?.toString() || ''}
              onValueChange={handleRadioChange}
              className="space-y-3"
            >
              {getQuestionOptions(currentQ.id).map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label 
                    htmlFor={`option-${index}`} 
                    className="text-sm leading-relaxed cursor-pointer"
                  >
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={previousQuestion}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>

            <Button
              onClick={handleNext}
              disabled={!hasAnswer || isSubmitting}
              className="flex items-center gap-2"
            >
              {isLastQuestion ? (
                <>
                  <Check className="h-4 w-4" />
                  {isSubmitting ? 'Finalisation...' : 'Terminer'}
                </>
              ) : (
                <>
                  Suivant
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
