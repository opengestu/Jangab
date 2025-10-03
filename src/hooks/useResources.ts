
// Hook de compatibilité - fonctionnalité Resources Explorer supprimée
export function useResources() {
  return {
    resources: [],
    loading: false,
    error: null,
    loadResources: () => {},
    isLoading: false,
    handleRetry: () => {},
    logResourceView: () => {}
  };
}
