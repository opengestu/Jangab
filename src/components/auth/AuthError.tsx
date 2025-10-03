
import React from 'react';

interface AuthErrorProps {
  error: Error;
}

export const AuthError: React.FC<AuthErrorProps> = ({ error }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <h2 className="text-2xl font-bold text-red-600 mb-4">Erreur d'authentification</h2>
      <p className="mb-4">Une erreur s'est produite lors de l'initialisation de l'authentification</p>
      <p className="text-sm text-gray-500 mb-4">{error.message}</p>
      <button
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-blue-500 text-white rounded-md"
      >
        Rafraîchir la page
      </button>
    </div>
  );
};
