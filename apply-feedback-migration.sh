# Script pour appliquer la migration feedback
# Assurez-vous d'avoir Supabase CLI installé et d'être connecté à votre projet

echo "🚀 Application de la migration feedback..."

# Option 1: Via Supabase CLI (recommandé)
echo "Via Supabase CLI:"
echo "supabase db push"

# Option 2: Via SQL direct dans Supabase Dashboard
echo ""
echo "📋 Ou copiez-collez ce SQL dans Supabase Dashboard > SQL Editor:"
echo "----------------------------------------"
cat supabase/migrations/20250901000001_create_feedback_table.sql
echo "----------------------------------------"

echo ""
echo "✅ Après application de la migration:"
echo "1. La table 'feedback' sera créée"
echo "2. Les permissions seront configurées"
echo "3. Le widget feedback fonctionnera"
echo "4. Les feedbacks apparaîtront dans l'admin dashboard"

echo ""
echo "🔍 Pour vérifier que ça marche:"
echo "1. Testez le widget 'Donnez votre avis'"
echo "2. Vérifiez dans Admin Dashboard > Accueil"
echo "3. Ou regardez directement la table dans Supabase Dashboard"
