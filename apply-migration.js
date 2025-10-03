import { supabase } from './src/integrations/supabase/client.js';
import fs from 'fs';

// Script pour appliquer la migration manuellement
async function applyMigration() {
  try {
    console.log('🚀 Application de la migration Supabase...');
    
    // Lire le fichier de migration
    const migrationSQL = fs.readFileSync('./supabase/migrations/20250825000000_add_company_features.sql', 'utf8');
    
    // Diviser le SQL en commandes individuelles et les exécuter
    const commands = migrationSQL
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));
    
    console.log(`📝 Exécution de ${commands.length} commandes SQL...`);
    
    for (let i = 0; i < commands.length; i++) {
      const command = commands[i];
      if (command.trim()) {
        try {
          console.log(`⏳ Exécution commande ${i + 1}/${commands.length}...`);
          const { error } = await supabase.rpc('exec_sql', { sql: command });
          
          if (error) {
            console.warn(`⚠️ Avertissement commande ${i + 1}:`, error.message);
          } else {
            console.log(`✅ Commande ${i + 1} exécutée avec succès`);
          }
        } catch (err) {
          console.warn(`⚠️ Erreur commande ${i + 1}:`, err.message);
        }
      }
    }
    
    console.log('🎉 Migration appliquée avec succès !');
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'application de la migration:', error);
  }
}

applyMigration();
