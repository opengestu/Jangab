# Script PowerShell pour vérifier la structure des chapitres dans Supabase
# Usage: .\verify-chapters.ps1

Write-Host "🔍 Vérification de la structure des chapitres dans Supabase" -ForegroundColor Green

# Vous devez remplacer ces valeurs par vos vraies credentials Supabase
$SUPABASE_URL = "YOUR_SUPABASE_URL"
$SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY"

# Fonction pour exécuter une requête Supabase via API REST
function Invoke-SupabaseQuery {
    param(
        [string]$Query,
        [string]$Description
    )
    
    Write-Host "`n📊 $Description" -ForegroundColor Yellow
    
    try {
        $headers = @{
            "apikey" = $SUPABASE_ANON_KEY
            "Authorization" = "Bearer $SUPABASE_ANON_KEY"
            "Content-Type" = "application/json"
        }
        
        $response = Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/rpc/execute_sql" -Headers $headers -Method Post -Body (@{
            sql = $Query
        } | ConvertTo-Json)
        
        $response | ConvertTo-Json -Depth 10 | Write-Host
        
    } catch {
        Write-Host "❌ Erreur: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Requêtes à exécuter
Write-Host "Exécution des requêtes de vérification..." -ForegroundColor Cyan

# 1. Chapitres par catégorie et niveau
$query1 = @"
SELECT 
    chapter_title as chapitre,
    category as categorie,
    level as niveau,
    COUNT(*) as nombre_ressources
FROM ressources 
WHERE chapter_title IS NOT NULL 
GROUP BY chapter_title, category, level
ORDER BY category, level, chapter_title;
"@

Invoke-SupabaseQuery -Query $query1 -Description "Chapitres groupés par catégorie et niveau"

# 2. Doublons de chapitres
$query2 = @"
SELECT 
    chapter_title as chapitre,
    COUNT(DISTINCT category) as nb_categories,
    COUNT(DISTINCT level) as nb_niveaux,
    STRING_AGG(DISTINCT category, ', ') as categories,
    STRING_AGG(DISTINCT level, ', ') as niveaux
FROM ressources 
WHERE chapter_title IS NOT NULL
GROUP BY chapter_title
HAVING COUNT(DISTINCT category) > 1 OR COUNT(DISTINCT level) > 1;
"@

Invoke-SupabaseQuery -Query $query2 -Description "Chapitres avec noms identiques dans différentes catégories/niveaux"

# 3. Données manquantes
$query3 = @"
SELECT 
    'Sans catégorie' as type,
    COUNT(*) as nombre
FROM ressources 
WHERE chapter_title IS NOT NULL AND category IS NULL
UNION ALL
SELECT 
    'Sans niveau' as type,
    COUNT(*) as nombre
FROM ressources 
WHERE chapter_title IS NOT NULL AND level IS NULL;
"@

Invoke-SupabaseQuery -Query $query3 -Description "Ressources avec données manquantes"

Write-Host "`n✅ Vérification terminée!" -ForegroundColor Green
Write-Host "💡 Pour plus de détails, exécutez le script SQL complet dans votre interface Supabase" -ForegroundColor Blue