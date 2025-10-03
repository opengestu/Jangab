<#
 .SYNOPSIS
	Déploie les Edge Functions Supabase depuis Windows PowerShell.

 .PREREQUIS
	- Node.js et npm
	- Supabase CLI: npm install -g supabase
	- Projet Supabase lié (supabase link)

 .UTILISATION
	- Exécuter dans PowerShell: ./deploy-edge-functions.ps1
#>

Write-Host "🔐 Connexion à Supabase..."
supabase login

Write-Host "🔗 Vérification du lien projet (exécutez manuellement si besoin: supabase link --project-ref <REF>)"

Write-Host "🚀 Déploiement de l'Edge Function generate-illustration..."
supabase functions deploy generate-illustration

# Déployez d'autres fonctions si nécessaire
# Write-Host "🚀 Déploiement de l'Edge Function generate-resources..."
# supabase functions deploy generate-resources

Write-Host "⚙️ Rappels variables d'environnement (à définir dans Supabase > Project Settings > Functions > Secrets)" -ForegroundColor Yellow
Write-Host "  - NAPKIN_API_KEY = votre_cle_api (ou 'demo-key' pour démo)"
Write-Host "  - SUPABASE_URL = https://<ref>.supabase.co"
Write-Host "  - SUPABASE_SERVICE_ROLE_KEY = clé service role (optionnelle, sinon insertion BD côté Edge désactivée)"

Write-Host "✅ Terminé."
