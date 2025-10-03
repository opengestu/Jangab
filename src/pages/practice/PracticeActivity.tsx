import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

interface Activity {
  id: string;
  title: string;
  type: 'quiz' | 'tp';
  description?: string;
}

export default function PracticeActivity({ activity, onBack }: { activity: Activity; onBack: () => void }) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isQuiz = activity?.type === 'quiz';

  function handleSubmit() {
    setSubmitting(true);
    const submissions = JSON.parse(localStorage.getItem('practice_submissions') || '[]');
    submissions.push({ id: activity.id, type: activity.type, at: Date.now(), answer });
    localStorage.setItem('practice_submissions', JSON.stringify(submissions));
    setTimeout(() => {
      setSubmitting(false);
      alert('Résultat soumis — merci !');
      onBack();
    }, 600);
  }

  return (
    <div className="relative bg-white rounded-[20px] shadow p-6">
      <div className="mb-4">
        <div>
          <h2 className="text-xl font-semibold">{activity.title}</h2>
          <div className="text-sm text-muted-foreground">{activity.description}</div>
        </div>
      </div>
      <Button onClick={onBack} aria-label="Retour" className="absolute top-3 right-3 z-20 bg-white text-gray-800 hover:bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 text-sm shadow-md">
        Retour
      </Button>

      <div className="mt-4">
        {isQuiz ? (
          <div>
            <div className="mb-3 font-medium">Q: Quelle est la bonne réponse ?</div>
            <div className="flex flex-col gap-2">
              {['A', 'B', 'C', 'D'].map((opt) => (
                <label key={opt} className="flex items-center gap-2 p-3 bg-[#f8fafc] rounded-md">
                  <input type="radio" name="opt" value={opt} checked={answer === opt} onChange={() => setAnswer(opt)} />
                  <span>Option {opt}</span>
                </label>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-3">Fiche pratique : suivez les étapes ci-dessous ou téléchargez la fiche.</div>
            <div className="bg-white border p-4 rounded-md mb-3">Instruction et checklist pour réaliser l'activité.</div>
            <div className="mb-3">
              <label className="block text-sm mb-1">Joindre un fichier (photo/vidéo)</label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <input aria-label="Joindre un fichier" className="w-full sm:w-auto" type="file" onChange={(e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                  const submissions = JSON.parse(localStorage.getItem('practice_submissions') || '[]');
                  const reader = new FileReader();
                  reader.onload = () => {
                    submissions.push({ id: activity.id, type: activity.type, at: Date.now(), fileName: file.name, data: reader.result });
                    localStorage.setItem('practice_submissions', JSON.stringify(submissions));
                    alert('Fichier enregistré localement.');
                    onBack();
                  };
                  reader.readAsDataURL(file);
                }
                }} />
                <div className="text-sm text-muted-foreground truncate w-full sm:w-64">Aucun fichier sélectionné</div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Button onClick={handleSubmit} disabled={submitting} className="bg-[#2563EB] text-white w-full sm:w-auto">Soumettre résultat</Button>
          <Button variant="outline" onClick={() => setStep(s => s + 1)} className="w-full sm:w-auto">Étape suivante</Button>
        </div>
      </div>
    </div>
  );
}
