/* eslint-disable @typescript-eslint/no-explicit-any */
// Gestionnaire de profils pour les tables séparées
import { supabase } from '@/integrations/supabase/client';

export class ProfileManager {
  
  // Créer un profil étudiant
  static async createStudentProfile(data: any) {
    console.log('📚 ProfileManager.createStudentProfile appelé avec:', data);
    
    try {
      const { data: result, error } = await (supabase as any)
        .from('student_profiles')
        .insert([{
          ...data,
          updated_at: new Date().toISOString()
        }])
        .select();
      
      if (error) {
        console.error('❌ Erreur lors de l\'insertion student_profiles:', error);
        throw error;
      }
      
      console.log('✅ Profil étudiant créé avec succès:', result);
      return { success: true, data: result };
    } catch (err) {
      console.error('❌ Exception dans createStudentProfile:', err);
      throw err;
    }
  }

  // Créer un profil enseignant
  static async createTeacherProfile(data: any) {
    console.log('👨‍🏫 ProfileManager.createTeacherProfile appelé avec:', data);
    
    try {
      const { data: result, error } = await (supabase as any)
        .from('teacher_profiles')
        .insert([{
          ...data,
          updated_at: new Date().toISOString()
        }])
        .select();
      
      if (error) {
        console.error('❌ Erreur lors de l\'insertion teacher_profiles:', error);
        throw error;
      }
      
      console.log('✅ Profil enseignant créé avec succès:', result);
      return { success: true, data: result };
    } catch (err) {
      console.error('❌ Exception dans createTeacherProfile:', err);
      throw err;
    }
  }

  // Méthode de débogage pour company_profiles
  static async debugCompanyProfiles() {
    console.log('🔍 Débogage des company_profiles...');
    
    try {
      // Tester la connexion à la table
      const { data, error, count } = await (supabase as any)
        .from('company_profiles')
        .select('*', { count: 'exact' })
        .limit(1);
      
      console.log('✅ Table company_profiles accessible:', { 
        data, 
        error, 
        count: count ?? 'non compté' 
      });
      
      return { accessible: !error, error, count };
    } catch (err) {
      console.error('❌ Erreur lors de l\'accès à company_profiles:', err);
      return { accessible: false, error: err };
    }
  }

  // Créer un profil entreprise
  static async createCompanyProfile(data: any) {
    console.log('🏢 ProfileManager.createCompanyProfile appelé avec:', data);
    
    try {
      // Vérifier d'abord les permissions avec un simple SELECT
      console.log('🔍 Test d\'accès à company_profiles...');
      const { data: testData, error: testError } = await (supabase as any)
        .from('company_profiles')
        .select('id')
        .limit(1);
      
      console.log('🔍 Résultat test accès:', { testData, testError });
      
      if (testError) {
        console.error('❌ Erreur d\'accès à company_profiles:', testError);
      }
      
      // Tentative d'insertion avec logs détaillés
      console.log('📝 Tentative d\'insertion dans company_profiles...');
      const { data: result, error } = await (supabase as any)
        .from('company_profiles')
        .insert([{
          ...data,
          updated_at: new Date().toISOString()
        }])
        .select();
      
      if (error) {
        console.error('❌ Erreur détaillée lors de l\'insertion company_profiles:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        throw error;
      }
      
      console.log('✅ Profil entreprise créé avec succès:', result);
      return { success: true, data: result };
    } catch (err) {
      console.error('❌ Exception dans createCompanyProfile:', err);
      throw err;
    }
  }

  // Récupérer un profil
  static async getProfile(userId: string, userType: 'student' | 'teacher' | 'company') {
    const tableName = `${userType}_profiles`;
    
    const { data, error } = await (supabase as any)
      .from(tableName)
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  // Mettre à jour un profil
  static async updateProfile(userId: string, userType: 'student' | 'teacher' | 'company', updates: any) {
    const tableName = `${userType}_profiles`;
    try {
      // Ne pas tenter de mettre à jour la clé primaire ou user_id
      const sanitized = { ...updates };
      if ('id' in sanitized) delete sanitized.id;
      if ('user_id' in sanitized) delete sanitized.user_id;

      const payload = {
        ...sanitized,
        updated_at: new Date().toISOString()
      };

      console.log(`🔁 ProfileManager.updateProfile -> table=${tableName} userId=${userId} payload=`, payload);

      const { data, error } = await (supabase as any)
        .from(tableName)
        .update(payload)
        .eq('id', userId)
        .select();

      if (error) {
        console.error('❌ Erreur lors de updateProfile:', error);
        throw error;
      }

      return { success: true, data };
    } catch (err) {
      console.error('❌ Exception dans updateProfile:', err);
      throw err;
    }
  }
}
