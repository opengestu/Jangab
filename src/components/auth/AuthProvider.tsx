import React, { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { User } from './types';
import { AuthLoading } from './AuthLoading';
import { AuthError } from './AuthError';
import { signOut, setupAuthListener, checkSession } from './authUtils';
import { publicRoutes, accessibleToAllRoutes } from './AuthRoutes';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);
  const [assessmentCompleted, setAssessmentCompleted] = useState<boolean | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const checkAssessmentStatus = async (userId: string) => {
    try {
      // Utilisation temporaire de 'any' pour contourner les types obsolètes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('learning_style_assessments')
        .select('id')
        .eq('user_id', userId)
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Error checking assessment status:', error);
        return false;
      }

      return !!data;
    } catch (err) {
      console.error('Error in checkAssessmentStatus:', err);
      return false;
    }
  };

  useEffect(() => {
    const loadSession = async () => {
      try {
        // Vérifier d'abord s'il y a une session admin factice
        const adminSession = localStorage.getItem('admin-session');
        if (adminSession) {
          const adminUser = JSON.parse(adminSession);
          setUser(adminUser);
          setAssessmentCompleted(true); // L'admin n'a pas besoin d'assessment
          setLoading(false);
          setInitialLoad(false);
          return;
        }

        const session = await checkSession();
        if (session?.user) {
          setUser(session.user);
          const hasAssessment = await checkAssessmentStatus(session.user.id);
          setAssessmentCompleted(hasAssessment);
        }
      } catch (sessionError: unknown) {
        console.error("Session check failed:", sessionError instanceof Error ? sessionError.message : "Unknown error");
      } finally {
        setLoading(false);
        setInitialLoad(false);
      }
    };

    loadSession();
  }, []);

  useEffect(() => {
    const unsubscribe = setupAuthListener(
      async (event, session) => {
        const prevUser = user?.id;
        const currentUser = session?.user?.id;
        
        if (event === 'SIGNED_IN' && !initialLoad && (!prevUser || prevUser !== currentUser)) {
          setUser(session?.user || null);
          if (session?.user) {
            const hasAssessment = await checkAssessmentStatus(session.user.id);
            setAssessmentCompleted(hasAssessment);
          }
          toast.success('Connexion réussie !');
        } else if (event === 'SIGNED_IN') {
          setUser(session?.user || null);
          if (session?.user) {
            const hasAssessment = await checkAssessmentStatus(session.user.id);
            setAssessmentCompleted(hasAssessment);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setAssessmentCompleted(null);
          toast.success('Déconnexion réussie.');
        } else if (event === 'TOKEN_REFRESHED') {
          setUser(session?.user || null);
        } else if (event === 'USER_UPDATED') {
          setUser(session?.user || null);
          toast.success('Profil mis à jour !');
        }
      },
      (authError: Error) => {
        setError(authError.message);
        toast.error(`Erreur d'authentification: ${authError.message}`);
        setLoading(false);
      }
    );

    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [user, initialLoad]);

  useEffect(() => {
    if (!loading && !initialLoad) {
      const currentPath = location.pathname;
      const isPublicRoute = publicRoutes.includes(currentPath);
      const isAccessibleToAll = accessibleToAllRoutes.includes(currentPath);
      const isDiagnosticRoute = currentPath === '/learning-style-diagnostic';
      
      if (!user) {
        if (!isPublicRoute && !isAccessibleToAll) {
          navigate('/login', { replace: true });
        }
        return;
      }

      // Détecter le rôle utilisateur
      const role = user.user_metadata?.role || user.role || 'apprenant';
      const isStudent = role === 'apprenant' || role === 'student' || role === 'eleve';

      if (assessmentCompleted === null) {
        return;
      }

      // Seuls les élèves sont forcés de compléter le diagnostic
      if (isStudent && !assessmentCompleted) {
        if (!isDiagnosticRoute && !isPublicRoute) {
          console.log('Redirecting to diagnostic - user has not completed assessment');
          navigate('/learning-style-diagnostic', { replace: true });
          return;
        }
      }

      if (assessmentCompleted && isDiagnosticRoute) {
        navigate('/dashboard', { replace: true });
        return;
      }

      if (isStudent && currentPath === '/dashboard' && !assessmentCompleted) {
        console.log('Blocking dashboard access - assessment not completed');
        navigate('/learning-style-diagnostic', { replace: true });
        toast.error('Veuillez compléter le diagnostic avant d\'accéder au tableau de bord.');
        return;
      }
    }
  }, [user, loading, assessmentCompleted, location.pathname, navigate, initialLoad]);

  const handleSignOut = async () => {
    try {
      // Vérifier s'il s'agit d'une session admin
      const adminSession = localStorage.getItem('admin-session');
      if (adminSession) {
        localStorage.removeItem('admin-session');
        setUser(null);
        setAssessmentCompleted(null);
        navigate('/login');
        toast.success('Déconnexion réussie.');
        return;
      }

      // Pour les utilisateurs normaux, le toast sera géré par l'event listener SIGNED_OUT
      await signOut();
      setUser(null);
      setAssessmentCompleted(null);
      navigate('/login');
    } catch (signOutError: unknown) {
      const errorMessage = signOutError instanceof Error ? signOutError.message : "Erreur inconnue";
      setError(errorMessage);
      toast.error(`Erreur lors de la déconnexion: ${errorMessage}`);
    }
  };

  const contextValue = {
    user,
    loading,
    error,
    signOut: handleSignOut,
  };

  if (loading) {
    return <AuthLoading />;
  }

  if (error) {
    return <AuthError error={new Error(error)} />;
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
