# 🎯 Guide d'Intégration des Quiz Lumi (H5P) dans JàngLab

## 📋 Vue d'ensemble

Lumi est un outil de création de contenu H5P (HTML5 Package) qui permet de créer des quiz interactifs. Ce guide vous montre comment intégrer ces quiz dans votre plateforme JàngLab.

## 🎨 Types de Quiz Supportés par Lumi

- **Quiz à choix multiples (Multiple Choice)**
- **Vrai/Faux (True/False)**
- **Glisser-déposer (Drag and Drop)**
- **Texte à trous (Fill in the Blanks)**
- **Questions interactives**
- **Présentation de cours interactive**

---

## 🚀 Méthode 1 : Hébergement Direct (Recommandé)

### Étape 1 : Exporter depuis Lumi

1. Ouvrez votre quiz dans **Lumi**
2. Allez dans **Fichier** → **Exporter**
3. Choisissez **"HTML - all in one"** ou **"HTML - External resources"**
4. Téléchargez le fichier ZIP généré

### Étape 2 : Héberger les fichiers

### Option A : Hébergement sur Supabase Storage

```sql
-- Créer un bucket pour les quiz H5P dans Supabase
INSERT INTO storage.buckets (id, name, public)
VALUES ('h5p-quiz', 'h5p-quiz', true);

-- Politique pour permettre la lecture publique
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'h5p-quiz');

-- Politique pour l'upload (admins seulement)
CREATE POLICY "Admin Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'h5p-quiz' AND
  auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
);
```

#### Option B : Hébergement externe (GitHub Pages, Netlify, Vercel)

### Étape 3 : Ajouter le quiz dans la base de données

```sql
-- Insérer le quiz comme ressource éducative
INSERT INTO ressources_educatives_3eme (
  titre,
  description,
  type,
  url,
  chapitre_id,
  ordre,
  duree,
  created_at
) VALUES (
  'Quiz : Les Équations du Premier Degré',
  'Testez vos connaissances sur la résolution d\'équations avec ce quiz interactif H5P',
  'quiz',
  'https://votre-domaine.com/quiz/equations-premier-degre/index.html',
  1, -- ID du chapitre
  5,
  '15 min',
  NOW()
);
```

---

## 🔧 Méthode 2 : Intégration avec iframe (Simple)

### Créer un composant Quiz

```typescript
// src/components/resources/H5PQuiz.tsx
import React from 'react';

interface H5PQuizProps {
  url: string;
  title: string;
}

const H5PQuiz: React.FC<H5PQuizProps> = ({ url, title }) => {
  return (
    <div className="w-full h-full bg-white rounded-lg shadow-sm overflow-hidden">
      <iframe
        src={url}
        title={title}
        className="w-full border-0"
        style={{ minHeight: '600px', height: '80vh' }}
        sandbox="allow-same-origin allow-scripts allow-forms allow-modals"
        allowFullScreen
      />
    </div>
  );
};

export default H5PQuiz;
```

### Intégrer dans EducationalResources.tsx

```typescript
// Dans src/pages/EducationalResources.tsx

// Ajouter l'import
import H5PQuiz from '@/components/resources/H5PQuiz';

// Dans la section de rendu des ressources, ajouter :
{readerResource.type === 'quiz' && (
  <H5PQuiz 
    url={readerResource.url} 
    title={readerResource.titre}
  />
)}
```

---

## 🎯 Méthode 3 : Intégration Avancée avec Suivi des Scores

### 1. Créer une table pour les résultats de quiz

```sql
-- Créer la table quiz_results
CREATE TABLE quiz_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_id UUID REFERENCES ressources_educatives_3eme(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  percentage DECIMAL(5,2) GENERATED ALWAYS AS ((score::DECIMAL / max_score::DECIMAL) * 100) STORED,
  time_spent INTEGER, -- en secondes
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  answers JSONB, -- Stocker les réponses détaillées
  
  CONSTRAINT valid_score CHECK (score >= 0 AND score <= max_score)
);

-- Index pour performance
CREATE INDEX idx_quiz_results_user ON quiz_results(user_id);
CREATE INDEX idx_quiz_results_resource ON quiz_results(resource_id);
CREATE INDEX idx_quiz_results_completed ON quiz_results(completed_at);

-- RLS Policies
ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own results"
ON quiz_results FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own results"
ON quiz_results FOR INSERT
WITH CHECK (auth.uid() = user_id);
```

### 2. Composant Quiz Avancé avec Suivi

```typescript
// src/components/resources/H5PQuizAdvanced.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { Trophy, Clock, TrendingUp } from 'lucide-react';

interface H5PQuizAdvancedProps {
  url: string;
  title: string;
  resourceId: string;
}

const H5PQuizAdvanced: React.FC<H5PQuizAdvancedProps> = ({ 
  url, 
  title, 
  resourceId 
}) => {
  const { user } = useAuth();
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [previousAttempts, setPreviousAttempts] = useState<any[]>([]);
  const [bestScore, setBestScore] = useState<number | null>(null);

  useEffect(() => {
    loadPreviousAttempts();
    setStartTime(Date.now());

    // Écouter les événements H5P (si disponibles)
    const handleMessage = async (event: MessageEvent) => {
      if (event.data.type === 'h5p-quiz-completed') {
        await saveQuizResult(event.data);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [resourceId]);

  const loadPreviousAttempts = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('quiz_results')
      .select('*')
      .eq('user_id', user.id)
      .eq('resource_id', resourceId)
      .order('completed_at', { ascending: false })
      .limit(5);

    if (data && data.length > 0) {
      setPreviousAttempts(data);
      const best = Math.max(...data.map(d => d.percentage));
      setBestScore(best);
    }
  };

  const saveQuizResult = async (quizData: any) => {
    if (!user) return;

    const timeSpent = Math.floor((Date.now() - startTime) / 1000);

    const { error } = await supabase
      .from('quiz_results')
      .insert({
        user_id: user.id,
        resource_id: resourceId,
        score: quizData.score,
        max_score: quizData.maxScore,
        time_spent: timeSpent,
        answers: quizData.answers
      });

    if (!error) {
      loadPreviousAttempts();
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Statistiques */}
      {previousAttempts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
          <div className="flex items-center gap-3">
            <Trophy className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-xs text-gray-600">Meilleur score</p>
              <p className="text-2xl font-bold text-[#20B2AA]">{bestScore?.toFixed(0)}%</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-xs text-gray-600">Tentatives</p>
              <p className="text-2xl font-bold text-gray-800">{previousAttempts.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-xs text-gray-600">Dernière tentative</p>
              <p className="text-sm font-semibold text-gray-800">
                {new Date(previousAttempts[0].completed_at).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quiz iframe */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <iframe
          src={url}
          title={title}
          className="w-full border-0"
          style={{ minHeight: '600px', height: '80vh' }}
          sandbox="allow-same-origin allow-scripts allow-forms allow-modals"
          allowFullScreen
        />
      </div>

      {/* Historique des tentatives */}
      {previousAttempts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-bold text-lg mb-3 text-[#20B2AA]">📊 Historique</h3>
          <div className="space-y-2">
            {previousAttempts.map((attempt, index) => (
              <div 
                key={attempt.id} 
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-600">
                    Tentative {previousAttempts.length - index}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(attempt.completed_at).toLocaleString('fr-FR')}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">
                    {attempt.time_spent}s
                  </span>
                  <span className={`text-lg font-bold ${
                    attempt.percentage >= 80 ? 'text-green-600' :
                    attempt.percentage >= 60 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {attempt.percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default H5PQuizAdvanced;
```

---

## 📤 Workflow d'Upload pour les Admins

### Créer une interface d'upload dans AdminDashboard

```typescript
// Ajouter dans src/pages/AdminDashboard.tsx

const uploadH5PQuiz = async (file: File, metadata: any) => {
  try {
    // 1. Upload vers Supabase Storage
    const fileName = `quiz-${Date.now()}-${file.name}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('h5p-quiz')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    // 2. Obtenir l'URL publique
    const { data: { publicUrl } } = supabase.storage
      .from('h5p-quiz')
      .getPublicUrl(fileName);

    // 3. Créer la ressource dans la base
    const { error: insertError } = await supabase
      .from('ressources_educatives_3eme')
      .insert({
        titre: metadata.title,
        description: metadata.description,
        type: 'quiz',
        url: publicUrl,
        chapitre_id: metadata.chapterId,
        ordre: metadata.order,
        duree: metadata.duration
      });

    if (insertError) throw insertError;

    alert('Quiz uploadé avec succès !');
  } catch (error) {
    console.error('Erreur upload:', error);
    alert('Erreur lors de l\'upload du quiz');
  }
};
```

---

## 🎨 Personnalisation de l'Apparence H5P

### CSS personnalisé pour matcher JàngLab

```css
/* Ajouter dans src/index.css */

/* Personnalisation H5P pour JàngLab */
.h5p-iframe {
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

/* Couleurs primaires JàngLab pour H5P */
:root {
  --h5p-color-primary: #20B2AA;
  --h5p-color-secondary: #48D1CC;
  --h5p-color-success: #10b981;
  --h5p-color-error: #ef4444;
}

/* Boutons H5P */
.h5p-question-button {
  background-color: var(--h5p-color-primary) !important;
  border-radius: 8px !important;
  transition: all 0.3s ease !important;
}

.h5p-question-button:hover {
  background-color: var(--h5p-color-secondary) !important;
  transform: translateY(-2px);
}

/* Feedback visuel */
.h5p-question-feedback-correct {
  background-color: #d1fae5 !important;
  border-left: 4px solid var(--h5p-color-success) !important;
}

.h5p-question-feedback-wrong {
  background-color: #fee2e2 !important;
  border-left: 4px solid var(--h5p-color-error) !important;
}
```

---

## 📊 Exemples de Données

### Format JSON pour réponses détaillées

```json
{
  "quizId": "equations-premier-degre",
  "answers": [
    {
      "questionId": 1,
      "questionText": "Résoudre : 2x + 5 = 13",
      "userAnswer": "x = 4",
      "correctAnswer": "x = 4",
      "isCorrect": true,
      "points": 1
    },
    {
      "questionId": 2,
      "questionText": "Simplifier : 3(x + 2) = 15",
      "userAnswer": "x = 4",
      "correctAnswer": "x = 3",
      "isCorrect": false,
      "points": 0
    }
  ],
  "totalScore": 1,
  "maxScore": 2,
  "percentage": 50
}
```

---

## ✅ Checklist de Déploiement

- [ ] Créer le bucket `h5p-quiz` dans Supabase Storage
- [ ] Configurer les policies RLS pour le bucket
- [ ] Créer la table `quiz_results` (si suivi avancé)
- [ ] Exporter les quiz depuis Lumi en format HTML
- [ ] Uploader les fichiers H5P vers le storage
- [ ] Créer les ressources dans `ressources_educatives_3eme`
- [ ] Tester l'affichage dans EducationalResources
- [ ] Vérifier la sauvegarde des scores (si activé)
- [ ] Optimiser pour mobile
- [ ] Ajouter les CSS personnalisés

---

## 🚨 Bonnes Pratiques

1. **Compression** : Compressez les fichiers H5P avant upload (réduire la taille)
2. **Cache** : Activez le cache navigateur pour les ressources H5P statiques
3. **Sécurité** : Utilisez `sandbox` sur les iframes pour isoler le contenu
4. **Accessibilité** : Vérifiez que les quiz sont accessibles (ARIA labels dans Lumi)
5. **Performance** : Chargez les quiz en lazy loading si possible
6. **Backup** : Conservez toujours les fichiers sources .h5p de Lumi

---

## 🔗 Ressources Utiles

- Documentation Lumi : <https://lumi.education/>
- H5P.org : <https://h5p.org/>
- Exemples H5P : <https://h5p.org/content-types-and-applications>

---

**Note** : Pour des quiz simples, la Méthode 2 (iframe simple) est suffisante. Pour un suivi détaillé des performances étudiants, utilisez la Méthode 3.
