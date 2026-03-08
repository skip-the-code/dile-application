import type { ReactNode } from 'react';

// When VITE_CLERK_PUBLISHABLE_KEY is set, Clerk is active and we can use
// SignedIn / SignedOut / RedirectToSignIn from @clerk/clerk-react here.
// For now the guard is transparent; Clerk UI lives on the HomeScreen.
export function AuthGuard({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
