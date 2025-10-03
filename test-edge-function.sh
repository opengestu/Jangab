#!/bin/bash

# Script de test pour l'Edge Function generate-illustration

echo "🧪 Test de l'Edge Function generate-illustration"
echo "============================================="

# Vérifier si Supabase CLI est installé
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI non installé"
    echo "Installation : npm install -g supabase"
    exit 1
fi

# Démarrer l'émulateur local
echo "🚀 Démarrage de l'émulateur Supabase..."
supabase functions serve --env-file .env.local &
SERVER_PID=$!

# Attendre que le serveur démarre
sleep 5

# Test 1: Ping de base
echo ""
echo "📋 Test 1: Ping de base"
curl -X POST http://localhost:54321/functions/v1/generate-illustration \
  -H "Content-Type: application/json" \
  -d '{"ping":true}' | jq

# Test 2: Génération simple
echo ""
echo "📋 Test 2: Génération simple"
curl -X POST http://localhost:54321/functions/v1/generate-illustration \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Les volcans sont des ouvertures dans la croûte terrestre par lesquelles la lave, les gaz et les cendres peuvent s\\échapper du magma situé dans le manteau terrestre.",
    "title": "Les Volcans",
    "subject": "Géologie",
    "level": "Collège"
  }' | jq

# Test 3: Contenu trop court (doit être ignoré)
echo ""
echo "📋 Test 3: Contenu trop court"
curl -X POST http://localhost:54321/functions/v1/generate-illustration \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Court",
    "title": "Test Court"
  }' | jq

# Test 4: Données manquantes
echo ""
echo "📋 Test 4: Données manquantes"
curl -X POST http://localhost:54321/functions/v1/generate-illustration \
  -H "Content-Type: application/json" \
  -d '{}' | jq

# Arrêter l'émulateur
echo ""
echo "🛑 Arrêt de l'émulateur..."
kill $SERVER_PID

echo ""
echo "✅ Tests terminés !"
