
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth/useAuth";
import { toast } from "sonner";

export interface LearningStyleQuestion {
  id: string;
  question: string;
  style: 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing';
}

export interface AssessmentResult {
  visual_score: number;
  auditory_score: number;
  kinesthetic_score: number;
  reading_writing_score: number;
  dominant_style: string;
}

export const useLearningStyleAssessment = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Fetch existing assessment
  const { data: existingAssessment, isLoading } = useQuery({
    queryKey: ['learning-style-assessment', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('learning_style_assessments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Save assessment mutation
  const saveAssessmentMutation = useMutation({
    mutationFn: async (result: AssessmentResult) => {
      if (!user) throw new Error("User not authenticated");

      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('learning_style_assessments')
        .insert({
          user_id: user.id,
          ...result,
          assessment_data: { answers }
        });

      if (error) throw error;

      // Update profile  
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: profileError } = await (supabase as any)
        .from('profiles')
        .update({
          learning_style: result.dominant_style,
          assessment_completed: true
        })
        .eq('id', user.id);

      if (profileError) throw profileError;
    },
    onSuccess: () => {
      // Invalider les caches pertinents
      queryClient.invalidateQueries({ queryKey: ['learning-style-assessment'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success("Diagnostic terminé ! Votre profil d'apprentissage a été sauvegardé.");
    },
    onError: (error) => {
      console.error('Error saving assessment:', error);
      toast.error("Erreur lors de la sauvegarde du diagnostic");
    },
  });

  const calculateResults = (): AssessmentResult => {
    const scores = {
      visual: 0,
      auditory: 0,
      kinesthetic: 0,
      reading_writing: 0
    };

    questions.forEach((question) => {
      const answer = answers[question.id] || 0;
      scores[question.style] += answer;
    });

    const dominantStyle = Object.entries(scores).reduce((a, b) => 
      scores[a[0] as keyof typeof scores] > scores[b[0] as keyof typeof scores] ? a : b
    )[0];

    return {
      visual_score: scores.visual,
      auditory_score: scores.auditory,
      kinesthetic_score: scores.kinesthetic,
      reading_writing_score: scores.reading_writing,
      dominant_style: dominantStyle
    };
  };

  const handleAnswer = (questionId: string, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const submitAssessment = () => {
    const results = calculateResults();
    saveAssessmentMutation.mutate(results);
  };

  const resetAssessment = () => {
    setCurrentQuestion(0);
    setAnswers({});
  };

  return {
    currentQuestion,
    questions,
    answers,
    existingAssessment,
    isLoading,
    isSubmitting: saveAssessmentMutation.isPending,
    handleAnswer,
    nextQuestion,
    previousQuestion,
    submitAssessment,
    calculateResults,
    resetAssessment
  };
};

// Questions du diagnostic VARK (Visual, Auditory, Reading/Writing, Kinesthetic)
export const questions: LearningStyleQuestion[] = [
  {
    id: 'q1',
    question: 'Pour comprendre de nouvelles instructions, je préfère :',
    style: 'visual'
  },
  {
    id: 'q2',
    question: 'Quand j\'étudie, j\'aime :',
    style: 'auditory'
  },
  {
    id: 'q3',
    question: 'Pour mémoriser une information, je :',
    style: 'kinesthetic'
  },
  {
    id: 'q4',
    question: 'Quand je lis un texte, je :',
    style: 'reading_writing'
  },
  {
    id: 'q5',
    question: 'En cours, je retiens mieux quand :',
    style: 'visual'
  },
  {
    id: 'q6',
    question: 'Pour expliquer quelque chose, j\'utilise plutôt :',
    style: 'auditory'
  },
  {
    id: 'q7',
    question: 'Quand j\'apprends quelque chose de nouveau :',
    style: 'kinesthetic'
  },
  {
    id: 'q8',
    question: 'Pour réviser mes cours :',
    style: 'reading_writing'
  },
  {
    id: 'q9',
    question: 'Dans un musée, je préfère :',
    style: 'visual'
  },
  {
    id: 'q10',
    question: 'Pour résoudre un problème :',
    style: 'auditory'
  },
  {
    id: 'q11',
    question: 'Quand j\'assemble un meuble :',
    style: 'kinesthetic'
  },
  {
    id: 'q12',
    question: 'Pour organiser mes idées :',
    style: 'reading_writing'
  }
];
