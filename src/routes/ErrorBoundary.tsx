
import React, { useState, useEffect, ReactNode, Component, ErrorInfo } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorInfo: string | null;
}

// Utilisons un composant de classe pour ErrorBoundary puisque les hooks ne fonctionnent
// pas correctement avec les error boundaries
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Mettre à jour l'état pour afficher l'UI de secours
    return {
      hasError: true,
      errorInfo: error.message
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Vous pouvez également log l'erreur dans un service de reporting
    console.error("Application error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Vous pouvez rendre n'importe quelle UI de secours
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-3">Une erreur est survenue</h2>
          <p className="mb-4">Veuillez rafraîchir la page ou revenir à l'accueil</p>
          {this.state.errorInfo && (
            <p className="text-sm text-gray-600 mb-4">Détails: {String(this.state.errorInfo)}</p>
          )}
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-500 text-white rounded-md"
          >
            Rafraîchir la page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Fix: Converting GlobalErrorHandler to a class component as React hooks can only be used in functional components
// within the React rendering context
export class GlobalErrorHandler extends Component<{children: ReactNode}, {error: Error | null}> {
  constructor(props: {children: ReactNode}) {
    super(props);
    this.state = {
      error: null
    };
  }

  componentDidMount() {
    // Setup global error handlers when the component mounts
    this.setupErrorHandlers();
  }

  setupErrorHandlers = () => {
    // Handler for uncaught errors and unhandled promise rejections
    const handleError = (event: ErrorEvent | PromiseRejectionEvent) => {
      console.error("Global error caught:", event);
      const errorMessage = event instanceof ErrorEvent 
        ? event.error?.message 
        : event instanceof PromiseRejectionEvent
          ? event.reason?.message
          : "Unknown error";
      
      this.setState({
        error: new Error(errorMessage || "Unknown error")
      });
      return true;
    };

    window.addEventListener('error', handleError as EventListener);
    window.addEventListener('unhandledrejection', handleError as EventListener);
    
    // Store the cleanup function in an instance property so we can call it later
    this._removeEventListeners = () => {
      window.removeEventListener('error', handleError as EventListener);
      window.removeEventListener('unhandledrejection', handleError as EventListener);
    };
  }

  // TypeScript property to store cleanup function
  private _removeEventListeners: () => void = () => {};

  componentWillUnmount() {
    // Clean up event listeners when component unmounts
    this._removeEventListeners();
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex items-center justify-center min-h-screen flex-col p-4">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Une erreur est survenue</h2>
          <p className="mt-2 mb-4">Veuillez rafraîchir la page ou revenir à l'accueil</p>
          {this.state.error.message && (
            <p className="text-sm text-gray-600 mb-4 max-w-md text-center">
              Détails: {this.state.error.message}
            </p>
          )}
          <div className="flex gap-4 mt-2">
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-blue-500 text-white rounded-md"
            >
              Rafraîchir
            </button>
            <button 
              onClick={() => window.location.href = '/'} 
              className="px-4 py-2 bg-gray-100 text-gray-800 border border-gray-300 rounded-md"
            >
              Accueil
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
