/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabase } from '@/integrations/supabase/client';

export type Activity = { 
  id: string; 
  type: 'validation' | 'signup' | 'issue' | 'course'; 
  message: string; 
  time?: string | null; 
  user?: string | null; 
};

export type ValidationItem = { 
  id: string; 
  title: string; 
  teacher_id?: string | null; 
  created_at?: string | null; 
  status?: string | null; 
};

export type AdminStats = {
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalCompanies: number;
  totalCourses: number;
  pendingValidations: number;
  activeUsers: number;
};

// Version simple et fonctionnelle pour corriger le problème des ressources
export async function fetchAdminStats(): Promise<AdminStats> {
  try {
    console.log('📊 === RÉCUPÉRATION STATS ADMIN ===');
    
    // 1️⃣ Appel RPC get_user_stats
    const { data: userStats, error: rpcError } = await (supabase as any).rpc('get_user_stats');
    console.log('📊 RPC userStats:', userStats, 'Error:', rpcError);
    
    if (!rpcError && userStats && Array.isArray(userStats) && userStats.length > 0) {
      const stats = userStats[0]; // Prendre le premier élément du tableau
      console.log('📊 Stats extraites:', stats);
      
      const result = {
        totalUsers: stats.total_users || 1,
        totalStudents: stats.students || 0,
        totalTeachers: stats.teachers || 0,
        totalCompanies: stats.companies || 0,
        totalCourses: stats.total_resources || 0, // ← ICI est la clé !
        pendingValidations: 0,
        activeUsers: stats.total_users || 1
      };
      
      console.log('✅ RÉSULTAT FINAL:', result);
      return result;
    }
    
    // Fallback si RPC échoue
    console.log('⚠️ RPC failed, utilisation fallback...');
    return await fetchStatsFromProfiles();
    
  } catch (err) {
    console.error('❌ Erreur fetchAdminStats:', err);
    return await fetchStatsFromProfiles();
  }
}

// Fonction de fallback simplifiée
async function fetchStatsFromProfiles(): Promise<AdminStats> {
  try {
    console.log('📊 Fallback: récupération depuis les tables...');
    
    // Compter directement depuis la table ressources
    const { count: resourcesCount } = await (supabase as any)
      .from('ressources')
      .select('*', { count: 'exact', head: true });
    
    console.log('📚 Ressources comptées directement:', resourcesCount);
    
    return {
      totalUsers: 1,
      totalStudents: 1,
      totalTeachers: 0,
      totalCompanies: 0,
      totalCourses: resourcesCount || 0,
      pendingValidations: 0,
      activeUsers: 1
    };
  } catch (err) {
    console.error('❌ Erreur fallback:', err);
    return {
      totalUsers: 1,
      totalStudents: 1,
      totalTeachers: 0,
      totalCompanies: 0,
      totalCourses: 0,
      pendingValidations: 0,
      activeUsers: 1
    };
  }
}

// Fonction pour récupérer les activités récentes
export async function fetchRecentActivities(limit = 10): Promise<Activity[]> {
  try {
    console.log('📊 Récupération activités récentes...');
    
    // Simuler quelques activités basées sur les utilisateurs récents
    const { data: recentUsers } = await (supabase as any)
      .from('auth.users')
      .select('id, email, created_at')
      .order('created_at', { ascending: false })
      .limit(limit);
    
    const activities: Activity[] = (recentUsers || []).map((user: any, index: number) => ({
      id: `activity_${index}`,
      type: 'signup' as const,
      message: `Nouvel utilisateur inscrit: ${user.email}`,
      time: user.created_at,
      user: user.email
    }));
    
    return activities;
  } catch (err) {
    console.error('❌ Erreur fetchRecentActivities:', err);
    return [];
  }
}

// Fonction pour récupérer les validations en attente
export async function fetchPendingValidations(limit = 10): Promise<ValidationItem[]> {
  try {
    console.log('📊 Récupération validations en attente...');
    
    // Pour l'instant, retourner un tableau vide car nous n'avons pas de système de validation
    return [];
  } catch (err) {
    console.error('❌ Erreur fetchPendingValidations:', err);
    return [];
  }
}

// Fonction de debug pour identifier les tables
export async function identifyResourceTables(): Promise<void> {
  console.log('🔍 === IDENTIFICATION DES TABLES DE RESSOURCES ===');
  
  const possibleTables = [
    'ressources', 'resources', 'chapters', 'cours', 'courses',
    'educational_content', 'materials', 'lessons', 'content',
    'course_content', 'learning_resources', 'educational_resources'
  ];

  for (const tableName of possibleTables) {
    try {
      console.log(`🔍 Test de la table: ${tableName}`);
      
      const { count, error, data } = await (supabase as any)
        .from(tableName)
        .select('*', { count: 'exact' })
        .limit(1);
        
      if (error) {
        console.log(`❌ ${tableName}: ${error.message}`);
      } else {
        console.log(`✅ ${tableName}: ${count} enregistrements trouvés`);
        
        if (count && count > 0 && data && data.length > 0) {
          console.log(`📄 Échantillon de ${tableName}:`, data[0]);
          
          // Si c'est la table ressources avec vos données
          if (data[0].titre && data[0].subject) {
            console.log(`🎯 TROUVÉ! Table ${tableName} contient vos ressources avec titre et subject`);
          }
        }
      }
    } catch (err) {
      console.log(`💥 ${tableName}: Table non accessible`);
    }
  }
  
  console.log('🔍 === FIN IDENTIFICATION ===');
}

// Fonction de debug utilisateur
export async function debugUserData(): Promise<void> {
  try {
    console.log('=== DEBUG USER DATA ===');
    
    // Test RPC
    const { data: userStats, error: rpcError } = await (supabase as any).rpc('get_user_stats');
    console.log('RPC get_user_stats:', userStats, 'Error:', rpcError);
    
    // Test direct table ressources
    const { count: resourcesCount, data: resourcesSample } = await (supabase as any)
      .from('ressources')
      .select('*', { count: 'exact' })
      .limit(3);
    
    console.log('Table ressources - Count:', resourcesCount);
    console.log('Table ressources - Sample:', resourcesSample);
    
    console.log('=== END DEBUG ===');
  } catch (err) {
    console.error('Debug error:', err);
  }
}
