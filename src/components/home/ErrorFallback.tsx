
// Composant de repli en cas d'erreur
export const ErrorFallback = ({message}: {message?: string}) => (
  <div className="min-h-screen flex flex-col items-center justify-center p-4">
    <div className="w-full max-w-md p-6 bg-white border border-red-100 rounded-lg shadow-sm">
      <h2 className="text-xl font-semibold text-red-600 mb-2">Une erreur est survenue</h2>
      <p className="text-gray-600 mb-4">{message || "Erreur lors du chargement de la page d'accueil"}</p>
      <button 
        onClick={() => window.location.reload()} 
        className="w-full py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
      >
        Rafraîchir la page
      </button>
    </div>
  </div>
);
