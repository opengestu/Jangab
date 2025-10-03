
import React from 'react';
import { useAuth } from './useAuth';
import { Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AuthLoading } from './AuthLoading';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiresAssessment?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiresAssessment = false 
}) => {
  const { user, loading } = useAuth();

  const { data: assessmentCompleted, isLoading: assessmentLoading } = useQuery({
    queryKey: ['assessment-status', user?.id],
    queryFn: async () => {
      if (!user) return false;
      
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: assessment, error } = await (supabase as any)
        .from('learning_style_assessments')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error checking assessment status:', error);
        return false;
      }

      return !!assessment;
    },
    enabled: !!user && requiresAssessment,
  });

  if (loading || (requiresAssessment && assessmentLoading)) {
    return <AuthLoading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiresAssessment && !assessmentCompleted) {
    return <Navigate to="/learning-style-diagnostic" replace />;
  }

  return <>{children}</>;
};
