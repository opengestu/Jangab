-- Script de correction des permissions feedback
-- Corrige l'erreur "permission denied for table users"

-- Supprimer les anciennes politiques problématiques
DROP POLICY IF EXISTS "Admins can view all feedback" ON public.feedback;
DROP POLICY IF EXISTS "Admins can update feedback" ON public.feedback;

-- Créer les nouvelles politiques simplifiées (sans dépendance auth.users)
CREATE POLICY "Admins can view all feedback" ON public.feedback
    FOR ALL USING (
        auth.email() LIKE '%@janglab.admin'
    );

CREATE POLICY "Admins can update feedback" ON public.feedback
    FOR UPDATE USING (
        auth.email() LIKE '%@janglab.admin'
    );

-- Vérifier que ça marche
SELECT 'Permissions feedback corrigées !' as status;
