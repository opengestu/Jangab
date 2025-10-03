-- Script pour insérer des données de test après la migration
-- ATTENTION: Exécuter SEULEMENT après avoir créé un utilisateur entreprise réel

-- 1. Créer un profil entreprise pour l'utilisateur connecté
-- Remplacez auth.uid() par votre vrai UUID d'utilisateur si nécessaire
UPDATE public.profiles 
SET 
  role = 'company',
  company_name = 'JàngLab Entreprise',
  company_sector = 'Éducation & Formation',
  company_description = 'Plateforme éducative innovante spécialisée dans l''apprentissage adaptatif et le recrutement de talents.',
  company_location = 'Dakar, Sénégal',
  company_contact_email = 'contact@janglab.com',
  is_verified_company = true,
  updated_at = now()
WHERE id = auth.uid();

-- 2. Insérer quelques offres de test pour l'utilisateur connecté
INSERT INTO public.company_offers (
  company_id,
  title,
  type,
  description,
  requirements,
  skills_required,
  status,
  deadline,
  location,
  duration
) VALUES 
(
  auth.uid(),
  'Stage Développement Web Frontend',
  'stage',
  'Stage de 3 mois dans notre équipe de développement pour créer des interfaces utilisateur modernes.',
  ARRAY['Étudiant en informatique', 'Niveau BAC+2 minimum'],
  ARRAY['React', 'TypeScript', 'CSS', 'Git'],
  'Active',
  '2025-12-31',
  'Dakar, Sénégal',
  '3 mois'
),
(
  auth.uid(),
  'Mission Pratique - Développement d''une App Mobile',
  'mission-pratique',
  'Projet réel de développement d''une application mobile pour nos clients.',
  ARRAY['Expérience en développement mobile', 'Capacité à travailler en équipe'],
  ARRAY['React Native', 'JavaScript', 'API REST', 'UI/UX'],
  'Active',
  '2025-11-30',
  'Remote possible',
  '2 mois'
),
(
  auth.uid(),
  'Formation Avancée en Intelligence Artificielle',
  'formation',
  'Formation intensive sur les techniques d''IA appliquées à l''éducation.',
  ARRAY['Bases en programmation', 'Mathématiques niveau universitaire'],
  ARRAY['Python', 'Machine Learning', 'TensorFlow', 'Data Science'],
  'Active',
  '2025-10-15',
  'Centre de formation JàngLab',
  '6 semaines'
);

-- 3. Insérer quelques collaborations de test
INSERT INTO public.company_collaborations (
  company_id,
  title,
  type,
  description,
  status,
  progress,
  participants_count,
  budget,
  start_date,
  end_date
) VALUES 
(
  auth.uid(),
  'Workshop développement mobile',
  'workshop',
  'Atelier pratique sur React Native pour nos équipes',
  'active',
  75,
  15,
  50000,
  '2025-08-01',
  '2025-08-30'
),
(
  auth.uid(),
  'Création de cours IA',
  'course-creation',
  'Co-création d''un cursus intelligence artificielle',
  'active',
  45,
  8,
  100000,
  '2025-07-15',
  '2025-12-15'
),
(
  auth.uid(),
  'Programme de mentorat',
  'mentoring',
  'Accompagnement personnalisé des étudiants',
  'completed',
  100,
  25,
  75000,
  '2025-06-01',
  '2025-07-31'
);

-- 4. Insérer quelques programmes de test
INSERT INTO public.company_programs (
  company_id,
  name,
  type,
  target_audience,
  objectives,
  budget,
  status,
  participants_enrolled,
  completion_rate,
  feedback_score
) VALUES 
(
  auth.uid(),
  'Programme Excellence Mobile',
  'sponsorship',
  'Étudiants en informatique BAC+3/4',
  ARRAY['Maîtriser React Native', 'Comprendre l''architecture mobile', 'Développer une app complète', 'Intégrer les bonnes pratiques'],
  150000,
  'active',
  25,
  68.00,
  4.7
),
(
  auth.uid(),
  'Formation IA Avancée',
  'co-creation',
  'Professionnels et étudiants niveau Master',
  ARRAY['Machine Learning approfondi', 'Deep Learning pratique', 'Projets d''entreprise réels', 'Éthique de l''IA'],
  200000,
  'active',
  18,
  42.00,
  4.9
),
(
  auth.uid(),
  'Bootcamp DevOps',
  'custom-training',
  'Développeurs junior à senior',
  ARRAY['CI/CD avec GitHub Actions', 'Docker et Kubernetes', 'Monitoring et observabilité', 'Sécurité DevSecOps'],
  120000,
  'completed',
  32,
  94.00,
  4.8
),
(
  auth.uid(),
  'Programme Cybersécurité',
  'sponsorship',
  'Étudiants en sécurité informatique',
  ARRAY['Ethical Hacking', 'Analyse de vulnérabilités', 'Réponse aux incidents', 'Compliance et régulations'],
  180000,
  'planning',
  0,
  0.00,
  NULL
);

-- Fin du script de données de test
-- Vérifiez que tout a été inséré correctement !
