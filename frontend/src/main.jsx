import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.jsx';
import './index.css';
import { PermissionProvider, ROLES } from './unite/context/PermissionContext.jsx';
import { ThemeProvider } from './unite/context/ThemeContext.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider initialTenant="ONA">
        <PermissionProvider userRole={ROLES.ADMIN}>
          <App />
        </PermissionProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
)
