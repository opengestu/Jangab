-- Script pour créer un vrai utilisateur admin dans Supabase Auth
-- Exécuter ce script dans l'éditeur SQL de Supabase

-- 1. Vérifier les utilisateurs actuels
SELECT id, email, created_at, email_confirmed_at 
FROM auth.users 
ORDER BY created_at DESC;

-- 2. Insérer un utilisateur admin réel dans auth.users
-- ⚠️ Remplacez 'votre-mot-de-passe' par un mot de passe sécurisé
INSERT INTO auth.users (
    id,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    confirmation_token,
    raw_app_meta_data,
    raw_user_meta_data
) VALUES (
    gen_random_uuid(),
    'ndiayejib@janglab.admin',
    crypt('votre-mot-de-passe-securise', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '',
    '{"provider": "email", "providers": ["email"]}',
    '{"firstName": "Admin", "lastName": "JangLab"}'
) ON CONFLICT (email) DO NOTHING;

-- 3. Vérifier la création
SELECT id, email, email_confirmed_at, raw_user_meta_data
FROM auth.users 
WHERE email LIKE '%@janglab.admin';

-- 4. Créer les politiques RLS finales pour les vrais admins
DROP POLICY IF EXISTS "Temporary admin policy" ON public.ressources;

-- Politiques pour les vrais utilisateurs admin authentifiés
CREATE POLICY "Real admin can manage resources" ON public.ressources
    FOR ALL
    TO authenticated
    USING (
        auth.email() LIKE '%@janglab.admin'
        OR auth.email() = 'ndiayejib@gmail.com'
    )
    WITH CHECK (
        auth.email() LIKE '%@janglab.admin'
        OR auth.email() = 'ndiayejib@gmail.com'
    );

-- 5. Politique pour les utilisateurs normaux (lecture seule)
CREATE POLICY "Users can view resources" ON public.ressources
    FOR SELECT
    TO authenticated
    USING (true);

-- 6. Test final
SELECT 
    'Politiques RLS configurées pour:' as status,
    auth.email() as current_user,
    CASE 
        WHEN auth.email() LIKE '%@janglab.admin' THEN 'ADMIN ACCESS'
        WHEN auth.email() = 'ndiayejib@gmail.com' THEN 'SUPER ADMIN ACCESS'
        ELSE 'REGULAR USER'
    END as access_level;
