import { useState, useCallback } from 'react';
import type { UserProfile } from '../core/types';
import { profileStorage } from '../adapters/profileStorage';

export function useProfile() {
  const [profile, setProfileState] = useState<UserProfile>(() => profileStorage.get());

  const setProfile = useCallback((p: UserProfile) => {
    profileStorage.set(p);
    setProfileState(p);
  }, []);

  return { profile, setProfile };
}
