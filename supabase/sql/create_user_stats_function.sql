-- Fonction pour récupérer les statistiques des utilisateurs depuis auth.users
-- Cette fonction permet d'accéder aux données d'authentification depuis l'application

CREATE OR REPLACE FUNCTION get_user_stats()
RETURNS JSON AS $$
DECLARE
  total_users_count INT;
  total_students_count INT;
  total_teachers_count INT;
  total_companies_count INT;
  result JSON;
BEGIN
  -- Compter le total des utilisateurs
  SELECT COUNT(*) INTO total_users_count FROM auth.users;
  
  -- Compter les étudiants (role = 'apprenant', 'student', 'eleve')
  SELECT COUNT(*) INTO total_students_count 
  FROM auth.users 
  WHERE (raw_user_meta_data->>'role') IN ('apprenant', 'student', 'eleve');
  
  -- Compter les enseignants (role = 'enseignant', 'teacher', 'formateur')
  SELECT COUNT(*) INTO total_teachers_count 
  FROM auth.users 
  WHERE (raw_user_meta_data->>'role') IN ('enseignant', 'teacher', 'formateur');
  
  -- Compter les entreprises (role = 'entreprise', 'company', 'partenaire')
  SELECT COUNT(*) INTO total_companies_count 
  FROM auth.users 
  WHERE (raw_user_meta_data->>'role') IN ('entreprise', 'company', 'partenaire');
  
  -- Construire le résultat JSON
  result := json_build_object(
    'total_users', total_users_count,
    'total_students', total_students_count,
    'total_teachers', total_teachers_count,
    'total_companies', total_companies_count
  );
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Donner les permissions appropriées
GRANT EXECUTE ON FUNCTION get_user_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_stats() TO service_role;
