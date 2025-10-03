// Script de test pour vérifier les chapitres dans Supabase
// À exécuter dans la console du navigateur ou comme fichier de test

import { supabase } from '@/integrations/supabase/client';

// Fonction pour analyser la structure des chapitres
async function analyzeChaptersStructure() {
  console.log('🔍 Analyse de la structure des chapitres...');
  
  try {
    // 1. Récupérer toutes les ressources avec chapitres
    const { data: allResources, error } = await supabase
      .from('ressources')
      .select('id, titre, subject, category, level, chapter_title, type')
      .not('chapter_title', 'is', null);

    if (error) {
      console.error('❌ Erreur lors de la récupération des ressources:', error);
      return;
    }

    console.log(`📊 Total des ressources avec chapitres: ${allResources?.length || 0}`);
    
    if (!allResources || allResources.length === 0) {
      console.log('⚠️ Aucune ressource avec chapter_title trouvée');
      return;
    }

    // 2. Analyser les chapitres par catégorie et niveau
    const chaptersByCategory = {};
    const chaptersByLevel = {};
    const duplicateChapters = {};

    allResources.forEach(resource => {
      const { category, level, chapter_title } = resource;
      
      // Grouper par catégorie
      if (!chaptersByCategory[category]) {
        chaptersByCategory[category] = {};
      }
      if (!chaptersByCategory[category][chapter_title]) {
        chaptersByCategory[category][chapter_title] = [];
      }
      chaptersByCategory[category][chapter_title].push(resource);

      // Grouper par niveau
      if (!chaptersByLevel[level]) {
        chaptersByLevel[level] = {};
      }
      if (!chaptersByLevel[level][chapter_title]) {
        chaptersByLevel[level][chapter_title] = [];
      }
      chaptersByLevel[level][chapter_title].push(resource);

      // Détecter les doublons de noms de chapitres
      if (!duplicateChapters[chapter_title]) {
        duplicateChapters[chapter_title] = {
          categories: new Set(),
          levels: new Set(),
          resources: []
        };
      }
      duplicateChapters[chapter_title].categories.add(category);
      duplicateChapters[chapter_title].levels.add(level);
      duplicateChapters[chapter_title].resources.push(resource);
    });

    // 3. Afficher les résultats
    console.log('\n📁 CHAPITRES PAR CATÉGORIE:');
    Object.entries(chaptersByCategory).forEach(([category, chapters]) => {
      console.log(`\n  📂 ${category}:`);
      Object.entries(chapters).forEach(([chapterName, resources]) => {
        const levels = [...new Set(resources.map(r => r.level))];
        console.log(`    📄 ${chapterName} (${resources.length} ressources) - Niveaux: ${levels.join(', ')}`);
      });
    });

    console.log('\n🎓 CHAPITRES PAR NIVEAU:');
    Object.entries(chaptersByLevel).forEach(([level, chapters]) => {
      console.log(`\n  🎓 ${level}:`);
      Object.entries(chapters).forEach(([chapterName, resources]) => {
        const categories = [...new Set(resources.map(r => r.category))];
        console.log(`    📄 ${chapterName} (${resources.length} ressources) - Catégories: ${categories.join(', ')}`);
      });
    });

    console.log('\n⚠️ CHAPITRES AVEC NOMS IDENTIQUES:');
    Object.entries(duplicateChapters).forEach(([chapterName, info]) => {
      if (info.categories.size > 1 || info.levels.size > 1) {
        console.log(`\n  📄 "${chapterName}":`);
        console.log(`    - Catégories: ${[...info.categories].join(', ')}`);
        console.log(`    - Niveaux: ${[...info.levels].join(', ')}`);
        console.log(`    - Total ressources: ${info.resources.length}`);
      }
    });

    // 4. Vérifier les données manquantes
    console.log('\n🔍 VÉRIFICATION DES DONNÉES MANQUANTES:');
    const missingCategory = allResources.filter(r => !r.category);
    const missingLevel = allResources.filter(r => !r.level);
    
    if (missingCategory.length > 0) {
      console.log(`⚠️ ${missingCategory.length} ressources sans catégorie:`, 
        missingCategory.map(r => ({ id: r.id, titre: r.titre, chapter: r.chapter_title })));
    }
    
    if (missingLevel.length > 0) {
      console.log(`⚠️ ${missingLevel.length} ressources sans niveau:`,
        missingLevel.map(r => ({ id: r.id, titre: r.titre, chapter: r.chapter_title })));
    }

    return {
      totalResources: allResources.length,
      chaptersByCategory,
      chaptersByLevel,
      duplicateChapters,
      missingData: {
        noCategory: missingCategory.length,
        noLevel: missingLevel.length
      }
    };

  } catch (error) {
    console.error('❌ Erreur lors de l\'analyse:', error);
  }
}

// Fonction pour tester le filtrage actuel
async function testCurrentFiltering(userLevel = '3eme', selectedCategory = 'sciences-terre') {
  console.log(`\n🧪 Test du filtrage actuel (niveau: ${userLevel}, catégorie: ${selectedCategory})`);
  
  try {
    const { data: resources, error } = await supabase
      .from('ressources')
      .select('*');

    if (error) {
      console.error('❌ Erreur:', error);
      return;
    }

    // Simuler le filtrage de l'application
    const normalizeLevel = (level) => {
      return level?.toLowerCase()
        .replace(/è/g, 'e')
        .replace(/é/g, 'e')
        .replace(/à/g, 'a')
        .replace(/ç/g, 'c')
        .trim();
    };

    const filteredResources = resources.filter(r => {
      const hasCategory = r.category === selectedCategory;
      const hasLevel = r.level && userLevel && 
        normalizeLevel(r.level) === normalizeLevel(userLevel);
      return hasCategory && hasLevel && r.chapter_title;
    });

    console.log(`📊 Ressources correspondant aux critères: ${filteredResources.length}`);
    
    // Extraire les chapitres uniques
    const chapters = [...new Set(filteredResources.map(r => r.chapter_title))];
    console.log(`📚 Chapitres trouvés: ${chapters.length}`);
    console.log('📄 Liste des chapitres:', chapters);

    return { filteredResources, chapters };

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  }
}

// Exporter les fonctions pour utilisation
window.analyzeChaptersStructure = analyzeChaptersStructure;
window.testCurrentFiltering = testCurrentFiltering;

console.log('🚀 Scripts de test chargés!');
console.log('📋 Utilisation:');
console.log('  - analyzeChaptersStructure() : Analyse complète de la structure');
console.log('  - testCurrentFiltering("3eme", "sciences-terre") : Test du filtrage');