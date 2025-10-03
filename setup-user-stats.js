const { createClient } = require('@supabase/supabase-js');

// Configuration Supabase (remplacez par vos vraies valeurs)
const supabaseUrl = 'https://your-project-ref.supabase.co';
const supabaseServiceKey = 'your-service-role-key';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const createUserStatsFunction = `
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
`;

async function setupUserStatsFunction() {
  try {
    console.log('Création de la fonction get_user_stats...');
    
    const { error } = await supabase.rpc('sql', {
      query: createUserStatsFunction
    });
    
    if (error) {
      console.error('Erreur lors de la création de la fonction:', error);
      return;
    }
    
    console.log('✅ Fonction get_user_stats créée avec succès!');
    
    // Test de la fonction
    console.log('Test de la fonction...');
    const { data, error: testError } = await supabase.rpc('get_user_stats');
    
    if (testError) {
      console.error('Erreur lors du test:', testError);
    } else {
      console.log('✅ Test réussi! Résultats:', data);
    }
    
  } catch (err) {
    console.error('Erreur:', err);
  }
}

// Exemple d'exécution (à adapter selon votre configuration)
console.log('Pour utiliser ce script:');
console.log('1. Remplacez supabaseUrl et supabaseServiceKey par vos vraies valeurs');
console.log('2. Exécutez: node setup-user-stats.js');
console.log('');
console.log('Ou copiez directement le SQL dans l\'éditeur SQL de Supabase Dashboard');

module.exports = { createUserStatsFunction };
