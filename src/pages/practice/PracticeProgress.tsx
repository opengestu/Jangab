import React, { useEffect, useState } from 'react';

interface Submission {
  id: string;
  type: string;
  at: number;
  fileName?: string;
}

export default function PracticeProgress({ onClose }: { onClose?: () => void }) {
  const [subs, setSubs] = useState<Submission[]>([]);

  useEffect(() => {
    const s = JSON.parse(localStorage.getItem('practice_submissions') || '[]');
    setSubs(s);
  }, []);

  const badges = [
    { id: 'beginner', title: 'Débutant', desc: 'Première soumission' },
    { id: 'consistent', title: 'Assidu', desc: '5 activités complétées' },
  ];

  return (
    <div className="bg-white rounded-[20px] shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Historique de pratique</h3>
        <div>
          <button className="px-3 py-1 bg-white border rounded" onClick={onClose}>Fermer</button>
        </div>
      </div>

      <div className="mb-4">
        <div className="text-sm text-muted-foreground">Soumissions récentes</div>
        <ul className="mt-2 space-y-2">
          {subs.length === 0 && <li className="text-muted-foreground">Aucune soumission pour l'instant.</li>}
          {subs.map(s => (
            <li key={s.at} className="p-3 bg-[#f8fafc] rounded-md">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{s.id}</div>
                  <div className="text-xs text-muted-foreground">{new Date(s.at).toLocaleString()}</div>
                </div>
                <div className="text-sm text-muted-foreground">{s.type}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="text-sm font-semibold mb-2">Badges gagnés</div>
        <div className="flex gap-3">
          {badges.map(b => (
            <div key={b.id} className="bg-[#fff] border rounded-lg p-3 text-center w-36">
              <div className="text-xl font-bold">🏅</div>
              <div className="font-medium">{b.title}</div>
              <div className="text-xs text-muted-foreground">{b.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
