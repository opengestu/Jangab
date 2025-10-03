
import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AppRoutes } from './routes/AppRoutes';
import { AuthProvider } from './components/auth/AuthProvider';
import { Toaster } from 'sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { UpdateNotifier } from './components/pwa/UpdateNotifier';
import { InstallPWA } from './components/pwa/InstallPWA';
import { useNotificationChecker } from './services/NotificationChecker';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function NotificationHandler() {
  useNotificationChecker();
  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <ThemeProvider>
            <NotificationHandler />
            <AppRoutes />
            <Toaster />
            <UpdateNotifier />
            <InstallPWA />
          </ThemeProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
