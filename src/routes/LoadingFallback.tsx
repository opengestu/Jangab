
import React from 'react';

export const LoadingFallback: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-pulse">
      <p className="text-lg">Chargement en cours...</p>
    </div>
  </div>
);
