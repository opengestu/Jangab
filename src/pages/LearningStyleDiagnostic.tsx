
import React, { useState } from 'react';
import { LearningStyleAssessment } from '@/components/assessment/LearningStyleAssessment';
import { LearningStyleResults } from '@/components/assessment/LearningStyleResults';
import { useLearningStyleAssessment } from '@/hooks/useLearningStyleAssessment';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/auth/useAuth';

export default function LearningStyleDiagnostic() {
  const { existingAssessment, isLoading, calculateResults } = useLearningStyleAssessment();
  const [showAssessment, setShowAssessment] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Détection du rôle utilisateur (par défaut "apprenant")
  const role = user?.user_metadata?.role || user?.role || 'apprenant';

  // Fonctions d'affichage conditionnel
  const isStudent = role === 'apprenant' || role === 'student' || role === 'eleve';
  const isTeacher = role === 'enseignant' || role === 'formateur' || role === 'teacher';
  const isCompany = role === 'entreprise' || role === 'partenaire' || role === 'company' || role === 'partner';

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Diagnostic spécifique pour enseignant/formateur
  if (isTeacher) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto p-4">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <Brain className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Diagnostic pédagogique</CardTitle>
              <CardDescription className="text-base">
                Ce diagnostic est destiné aux enseignants et formateurs pour mieux comprendre leur style d'enseignement et d'accompagnement.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <h4 className="font-medium text-yellow-900 mb-2">🧑‍🏫 Pour les formateurs/enseignants</h4>
                <p className="text-sm text-yellow-800">
                  Ce module vous aidera à identifier vos préférences pédagogiques et à adapter vos pratiques pour accompagner au mieux vos apprenants.
                </p>
              </div>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm text-center text-muted-foreground">
                  ⏱️ Durée estimée : 5 minutes<br />
                  📋 8 questions spécifiques
                </p>
              </div>
              <Button className="w-full" size="lg" disabled>
                Diagnostic enseignant à venir
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Diagnostic spécifique pour entreprise/partenaire
  if (isCompany) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto p-4">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <Brain className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Diagnostic entreprise/partenaire</CardTitle>
              <CardDescription className="text-base">
                Ce diagnostic est destiné aux entreprises et partenaires pour mieux cibler leurs besoins en recrutement et en accompagnement.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-medium text-green-900 mb-2">🏢 Pour les entreprises/partenaires</h4>
                <p className="text-sm text-green-800">
                  Ce module vous aidera à définir vos attentes et à optimiser vos collaborations avec les apprenants et formateurs.
                </p>
              </div>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm text-center text-muted-foreground">
                  ⏱️ Durée estimée : 3 minutes<br />
                  📋 5 questions ciblées
                </p>
              </div>
              <Button className="w-full" size="lg" disabled>
                Diagnostic entreprise à venir
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const handleAssessmentComplete = () => {
    setAssessmentCompleted(true);
    setShowResults(true);
  };

  const handleContinueToDashboard = () => {
    navigate('/dashboard');
  };

  if (showResults || existingAssessment) {
    const results = existingAssessment || calculateResults();
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {existingAssessment && (
            <div className="mb-6">
              <Link to="/dashboard">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Retour au tableau de bord
                </Button>
              </Link>
            </div>
          )}
          <LearningStyleResults 
            results={results} 
            onRetake={() => {
              setShowResults(false);
              setShowAssessment(true);
              setAssessmentCompleted(false);
            }}
          />
          {assessmentCompleted && !existingAssessment && (
            <div className="mt-6 text-center">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-green-600 mb-2">
                    Diagnostic terminé avec succès !
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Votre profil d'apprentissage a été sauvegardé. Vous pouvez maintenant accéder au tableau de bord pour commencer à utiliser l'application.
                  </p>
                  <Button 
                    onClick={handleContinueToDashboard}
                    size="lg"
                    className="flex items-center gap-2"
                  >
                    Continuer vers le tableau de bord
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showAssessment) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <LearningStyleAssessment 
          onComplete={handleAssessmentComplete} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto p-4">
        {existingAssessment && (
          <div className="mb-6">
            <Link to="/dashboard">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Retour au tableau de bord
              </Button>
            </Link>
          </div>
        )}
        
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Brain className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl">
              {existingAssessment ? 
                "Refaire le diagnostic de votre style d'apprentissage" : 
                "Diagnostic de votre style d'apprentissage"
              }
            </CardTitle>
            <CardDescription className="text-base">
              {existingAssessment ? 
                "Mettez à jour votre profil d'apprentissage pour une expérience encore plus personnalisée" :
                "Avant de commencer, découvrons comment vous apprenez le mieux pour personnaliser votre expérience sur JàngLab"
              }
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {!existingAssessment && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-900 mb-2">📚 Étape obligatoire</h4>
                <p className="text-sm text-blue-800">
                  Ce diagnostic est nécessaire pour personnaliser votre expérience d'apprentissage et vous proposer des contenus adaptés à votre profil.
                </p>
              </div>
            )}

            <div className="space-y-4">
              <h3 className="font-semibold">Pourquoi faire ce diagnostic ?</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span>Identifiez votre style d'apprentissage dominant (visuel, auditif, kinesthésique, lecture/écriture)</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span>Recevez du contenu personnalisé adapté à votre profil</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span>Optimisez votre méthode d'étude pour de meilleurs résultats</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span>Obtenez des conseils pratiques pour améliorer votre apprentissage</span>
                </li>
              </ul>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm text-center text-muted-foreground">
                ⏱️ Durée estimée : 5-7 minutes<br />
                📋 12 questions simples
              </p>
            </div>

            <Button 
              onClick={() => setShowAssessment(true)}
              className="w-full"
              size="lg"
            >
              {existingAssessment ? "Refaire le diagnostic" : "Commencer le diagnostic"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
