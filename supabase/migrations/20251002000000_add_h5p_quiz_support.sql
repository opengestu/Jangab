-- Migration pour supporter les quiz H5P avec suivi des résultats
-- Date: 2025-10-02
-- Description: Ajoute le support complet pour les quiz interactifs Lumi (H5P)

-- =====================================================
-- 1. CRÉATION DU BUCKET STORAGE POUR LES QUIZ H5P
-- =====================================================

-- Note: Cette commande doit être exécutée via l'interface Supabase Storage
-- ou via la console SQL si vous avez les permissions appropriées

-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES (
--   'h5p-quiz',
--   'h5p-quiz',
--   true,
--   52428800, -- 50MB max par fichier
--   ARRAY['text/html', 'application/zip', 'application/json']
-- );

-- =====================================================
-- 2. CRÉATION DE LA TABLE QUIZ_RESULTS
-- =====================================================

CREATE TABLE IF NOT EXISTS quiz_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES ressources_educatives_3eme(id) ON DELETE CASCADE,
  
  -- Scores
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  percentage DECIMAL(5,2) GENERATED ALWAYS AS (
    CASE 
      WHEN max_score > 0 THEN (score::DECIMAL / max_score::DECIMAL) * 100
      ELSE 0
    END
  ) STORED,
  
  -- Informations temporelles
  time_spent INTEGER, -- Temps en secondes
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Données détaillées
  answers JSONB, -- Réponses complètes au format H5P xAPI
  
  -- Métadonnées
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Contraintes
  CONSTRAINT valid_score CHECK (score >= 0 AND score <= max_score),
  CONSTRAINT valid_time CHECK (time_spent >= 0),
  CONSTRAINT valid_max_score CHECK (max_score > 0)
);

-- =====================================================
-- 3. INDEX POUR PERFORMANCE
-- =====================================================

-- Index pour recherches par utilisateur
CREATE INDEX IF NOT EXISTS idx_quiz_results_user_id 
ON quiz_results(user_id);

-- Index pour recherches par ressource
CREATE INDEX IF NOT EXISTS idx_quiz_results_resource_id 
ON quiz_results(resource_id);

-- Index pour recherches par date
CREATE INDEX IF NOT EXISTS idx_quiz_results_completed_at 
ON quiz_results(completed_at DESC);

-- Index composite pour statistiques utilisateur
CREATE INDEX IF NOT EXISTS idx_quiz_results_user_resource 
ON quiz_results(user_id, resource_id, completed_at DESC);

-- Index pour les meilleurs scores
CREATE INDEX IF NOT EXISTS idx_quiz_results_percentage 
ON quiz_results(resource_id, percentage DESC);

-- =====================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Activer RLS
ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;

-- Policy: Les utilisateurs peuvent voir leurs propres résultats
CREATE POLICY "Users can view own quiz results"
ON quiz_results
FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Les utilisateurs peuvent insérer leurs propres résultats
CREATE POLICY "Users can insert own quiz results"
ON quiz_results
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Les admins peuvent tout voir
CREATE POLICY "Admins can view all quiz results"
ON quiz_results
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Policy: Les admins peuvent supprimer
CREATE POLICY "Admins can delete quiz results"
ON quiz_results
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- =====================================================
-- 5. POLICIES POUR LE STORAGE H5P
-- =====================================================

-- Policy: Lecture publique des quiz
CREATE POLICY "Public can read h5p quiz files"
ON storage.objects
FOR SELECT
USING (bucket_id = 'h5p-quiz');

-- Policy: Upload réservé aux admins
CREATE POLICY "Admins can upload h5p quiz files"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'h5p-quiz' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Policy: Suppression réservée aux admins
CREATE POLICY "Admins can delete h5p quiz files"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'h5p-quiz' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- =====================================================
-- 6. VUES UTILES POUR LES STATISTIQUES
-- =====================================================

-- Vue: Statistiques globales par quiz
CREATE OR REPLACE VIEW quiz_statistics AS
SELECT 
  r.id as resource_id,
  r.titre as quiz_title,
  COUNT(qr.id) as total_attempts,
  COUNT(DISTINCT qr.user_id) as unique_users,
  ROUND(AVG(qr.percentage)::numeric, 2) as average_score,
  MAX(qr.percentage) as best_score,
  MIN(qr.percentage) as worst_score,
  ROUND(AVG(qr.time_spent)::numeric, 0) as avg_time_seconds,
  COUNT(CASE WHEN qr.percentage >= 80 THEN 1 END) as excellent_count,
  COUNT(CASE WHEN qr.percentage >= 60 AND qr.percentage < 80 THEN 1 END) as good_count,
  COUNT(CASE WHEN qr.percentage >= 40 AND qr.percentage < 60 THEN 1 END) as average_count,
  COUNT(CASE WHEN qr.percentage < 40 THEN 1 END) as poor_count
FROM ressources_educatives_3eme r
LEFT JOIN quiz_results qr ON r.id = qr.resource_id
WHERE r.type = 'quiz'
GROUP BY r.id, r.titre;

-- Vue: Meilleures performances par utilisateur
CREATE OR REPLACE VIEW user_best_quiz_scores AS
SELECT DISTINCT ON (user_id, resource_id)
  qr.user_id,
  qr.resource_id,
  r.titre as quiz_title,
  qr.percentage as best_score,
  qr.completed_at as achieved_at,
  qr.time_spent
FROM quiz_results qr
JOIN ressources_educatives_3eme r ON r.id = qr.resource_id
ORDER BY user_id, resource_id, percentage DESC, completed_at DESC;

-- Vue: Progression de l'utilisateur
CREATE OR REPLACE VIEW user_quiz_progress AS
SELECT 
  qr.user_id,
  qr.resource_id,
  r.titre as quiz_title,
  COUNT(qr.id) as attempt_count,
  ROUND(AVG(qr.percentage)::numeric, 2) as average_score,
  MAX(qr.percentage) as best_score,
  MIN(qr.percentage) as first_score,
  (MAX(qr.percentage) - MIN(qr.percentage)) as improvement,
  MAX(qr.completed_at) as last_attempt
FROM quiz_results qr
JOIN ressources_educatives_3eme r ON r.id = qr.resource_id
GROUP BY qr.user_id, qr.resource_id, r.titre;

-- =====================================================
-- 7. FONCTIONS UTILES
-- =====================================================

-- Fonction: Obtenir le classement d'un quiz
CREATE OR REPLACE FUNCTION get_quiz_leaderboard(
  p_resource_id UUID,
  p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  rank BIGINT,
  user_id UUID,
  username TEXT,
  best_score DECIMAL,
  attempt_count BIGINT,
  last_attempt TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  WITH best_scores AS (
    SELECT DISTINCT ON (qr.user_id)
      qr.user_id,
      qr.percentage,
      COUNT(*) OVER (PARTITION BY qr.user_id) as attempts,
      qr.completed_at
    FROM quiz_results qr
    WHERE qr.resource_id = p_resource_id
    ORDER BY qr.user_id, qr.percentage DESC, qr.completed_at ASC
  )
  SELECT 
    ROW_NUMBER() OVER (ORDER BY bs.percentage DESC, bs.completed_at ASC) as rank,
    bs.user_id,
    COALESCE(p.nom_complet, 'Utilisateur') as username,
    bs.percentage,
    bs.attempts,
    bs.completed_at
  FROM best_scores bs
  LEFT JOIN profiles p ON p.id = bs.user_id
  ORDER BY bs.percentage DESC, bs.completed_at ASC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction: Calculer les statistiques d'un utilisateur
CREATE OR REPLACE FUNCTION get_user_quiz_stats(p_user_id UUID)
RETURNS TABLE (
  total_quizzes_attempted INTEGER,
  total_attempts INTEGER,
  average_score DECIMAL,
  best_score DECIMAL,
  quizzes_mastered INTEGER,
  total_time_spent INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(DISTINCT resource_id)::INTEGER as total_quizzes_attempted,
    COUNT(*)::INTEGER as total_attempts,
    ROUND(AVG(percentage)::numeric, 2) as average_score,
    MAX(percentage) as best_score,
    COUNT(DISTINCT CASE WHEN percentage >= 80 THEN resource_id END)::INTEGER as quizzes_mastered,
    SUM(time_spent)::INTEGER as total_time_spent
  FROM quiz_results
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 8. TRIGGERS POUR LA MISE À JOUR DES STATS UTILISATEUR
-- =====================================================

-- Fonction trigger: Mettre à jour les stats après quiz
CREATE OR REPLACE FUNCTION update_user_stats_after_quiz()
RETURNS TRIGGER AS $$
BEGIN
  -- Mettre à jour la table user_stats si elle existe
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_stats') THEN
    INSERT INTO user_stats (user_id, quizzes_completed, total_quiz_score, updated_at)
    VALUES (NEW.user_id, 1, NEW.percentage, NOW())
    ON CONFLICT (user_id) DO UPDATE SET
      quizzes_completed = user_stats.quizzes_completed + 1,
      total_quiz_score = (user_stats.total_quiz_score * user_stats.quizzes_completed + NEW.percentage) / (user_stats.quizzes_completed + 1),
      updated_at = NOW();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Créer le trigger
DROP TRIGGER IF EXISTS trigger_update_stats_after_quiz ON quiz_results;
CREATE TRIGGER trigger_update_stats_after_quiz
  AFTER INSERT ON quiz_results
  FOR EACH ROW
  EXECUTE FUNCTION update_user_stats_after_quiz();

-- =====================================================
-- 9. DONNÉES DE TEST (OPTIONNEL)
-- =====================================================

-- Décommentez pour insérer des données de test

/*
-- Exemple de quiz test
INSERT INTO ressources_educatives_3eme (titre, description, type, url, chapitre_id, ordre, duree)
VALUES (
  'Quiz : Les Équations du Premier Degré',
  'Testez vos connaissances sur la résolution d\'équations linéaires avec ce quiz interactif H5P',
  'quiz',
  'https://votre-storage.supabase.co/storage/v1/object/public/h5p-quiz/equations-test.html',
  1,
  10,
  '15 min'
);

-- Exemple de résultat test
INSERT INTO quiz_results (user_id, resource_id, score, max_score, time_spent, answers)
VALUES (
  auth.uid(),
  (SELECT id FROM ressources_educatives_3eme WHERE type = 'quiz' LIMIT 1),
  8,
  10,
  420,
  '{"questions": [{"id": 1, "correct": true}]}'::jsonb
);
*/

-- =====================================================
-- 10. COMMENTAIRES SUR LES TABLES
-- =====================================================

COMMENT ON TABLE quiz_results IS 'Stocke les résultats des quiz H5P passés par les utilisateurs';
COMMENT ON COLUMN quiz_results.score IS 'Score obtenu par l''utilisateur';
COMMENT ON COLUMN quiz_results.max_score IS 'Score maximum possible';
COMMENT ON COLUMN quiz_results.percentage IS 'Pourcentage calculé automatiquement (score/max_score * 100)';
COMMENT ON COLUMN quiz_results.time_spent IS 'Temps passé sur le quiz en secondes';
COMMENT ON COLUMN quiz_results.answers IS 'Données complètes au format H5P xAPI (JSON)';

-- =====================================================
-- FIN DE LA MIGRATION
-- =====================================================

-- Vérification finale
DO $$
BEGIN
  RAISE NOTICE 'Migration quiz H5P terminée avec succès !';
  RAISE NOTICE 'Table quiz_results créée: %', (SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'quiz_results');
  RAISE NOTICE 'Vues créées: quiz_statistics, user_best_quiz_scores, user_quiz_progress';
  RAISE NOTICE 'Fonctions créées: get_quiz_leaderboard, get_user_quiz_stats';
END $$;
