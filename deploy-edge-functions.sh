# Script de déploiement pour les Edge Functions Supabase

# Prérequis: Installer le CLI Supabase
# npm install -g supabase

# 1. Login Supabase
echo "🔐 Connexion à Supabase..."
supabase login

# 2. Lier le projet local au projet Supabase
echo "🔗 Liaison du projet..."
# supabase link --project-ref YOUR_PROJECT_REF

# 3. Déployer la fonction Edge
echo "🚀 Déploiement de l'Edge Function generate-illustration..."
supabase functions deploy generate-illustration

# 4. Configurer les variables d'environnement
echo "⚙️ Configuration des variables d'environnement..."
echo "Ajoutez les variables suivantes dans votre dashboard Supabase :"
echo "- NAPKIN_API_KEY=your_napkin_ai_api_key"
echo "- SUPABASE_URL=your_supabase_url"
echo "- SUPABASE_SERVICE_ROLE_KEY=your_service_role_key"

echo "✅ Déploiement terminé !"
echo "L'Edge Function est disponible à : https://YOUR_PROJECT_REF.supabase.co/functions/v1/generate-illustration"
