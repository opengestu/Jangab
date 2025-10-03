
import React, { Suspense, ReactNode } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

interface SafeSuspenseProps {
  children: ReactNode;
  fallback: ReactNode;
}

export const SafeSuspense: React.FC<SafeSuspenseProps> = ({ children, fallback }) => (
  <ErrorBoundary>
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  </ErrorBoundary>
);
