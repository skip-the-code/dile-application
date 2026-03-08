/**
 * ClerkAuthBar — shows Sign In or the Clerk UserButton avatar.
 * Renders nothing when VITE_CLERK_PUBLISHABLE_KEY is not set,
 * so the app works identically without Clerk configured.
 */
import { SignInButton, UserButton, useUser } from '@clerk/clerk-react';

const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;

function ClerkAuthBarInner() {
  const { isSignedIn, isLoaded } = useUser();
  if (!isLoaded) return null;
  if (isSignedIn) return <UserButton afterSignOutUrl="/" />;
  return (
    <SignInButton>
      <button className="clerk-signin-btn">Sign in</button>
    </SignInButton>
  );
}

export function ClerkAuthBar() {
  // Only render when ClerkProvider is actually in the tree
  if (!CLERK_KEY) return null;
  return <ClerkAuthBarInner />;
}
