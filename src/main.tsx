import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './app/App.tsx';
import { ClerkProvider } from '@clerk/clerk-react';

const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;

const Root = CLERK_KEY
  ? () => (
      <StrictMode>
        <ClerkProvider publishableKey={CLERK_KEY} afterSignOutUrl="/">
          <App />
        </ClerkProvider>
      </StrictMode>
    )
  : () => (
      <StrictMode>
        <App />
      </StrictMode>
    );

createRoot(document.getElementById('root')!).render(<Root />);
