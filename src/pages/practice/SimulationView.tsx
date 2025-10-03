import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

function SimulationPracticeDB({ chapterId }: { chapterId: number }) {
  const [simulationUrl, setSimulationUrl] = React.useState<string | null>(null);
  const [simulationTitle, setSimulationTitle] = React.useState<string | null>(null);
  const [htmlContent, setHtmlContent] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    async function fetchSimulation() {
      setLoading(true);
      const { data, error } = await supabase
        .from('ressources')
        .select('simulation_url, titre')
        .eq('id', chapterId)
        .single();
      if (data && data.simulation_url) {
        setSimulationUrl(data.simulation_url);
        setSimulationTitle(data.titre);
        try {
          const response = await fetch(data.simulation_url);
          const html = await response.text();
          setHtmlContent(html);
        } catch (err) {
          console.error('Erreur lors du chargement du HTML:', err);
        }
      }
      setLoading(false);
    }
    if (chapterId) fetchSimulation();
  }, [chapterId]);

  return (
    <div className="mb-6">
      <div className="relative w-full overflow-hidden rounded-xl border bg-black/5">
        <div className="flex items-center justify-between p-3 bg-gray-50 border-b">
          <h4 className="font-medium text-gray-800">
            🌋 {simulationTitle || 'Simulation'}
          </h4>
          <div className="text-sm text-gray-500">
            Simulation interactive
          </div>
        </div>
        {loading ? (
          <div className="text-center py-12 text-gray-600">
            <div className="animate-pulse text-4xl mb-4">🌋</div>
            <p>Chargement de la simulation volcanique...</p>
          </div>
        ) : htmlContent ? (
          <div className="relative max-w-3xl mx-auto w-full h-[420px] md:h-[600px] bg-gradient-to-b from-sky-100 to-blue-200 rounded-lg overflow-hidden">
            <iframe
              srcDoc={htmlContent}
              title={simulationTitle || 'Simulation'}
              className="w-full h-full"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
              allowFullScreen
              style={{ 
                border: 'none', 
                background: 'linear-gradient(to bottom, #87CEEB 0%, #4682B4 100%)',
                borderRadius: '0 0 12px 12px'
              }}
            />
          </div>
        ) : simulationUrl ? (
          <div className="max-w-3xl mx-auto w-full h-[420px] md:h-[600px] rounded-lg overflow-hidden bg-white">
            <iframe
              src={simulationUrl}
              title={simulationTitle || 'Simulation'}
              className="w-full h-full"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              allowFullScreen
              loading="lazy"
              style={{ border: 'none', background: '#ffffff' }}
            />
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>Aucune simulation disponible pour cette leçon.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SimulationView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-100 flex flex-col items-center justify-center">
      <div className="max-w-4xl w-full mx-auto px-4 py-8">
        <button
          className="mb-6 px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600"
          onClick={() => navigate(-1)}
        >
          ← Retour
        </button>
        <SimulationPracticeDB chapterId={parseInt(id || '0')} />
      </div>
    </div>
  );
}
