import type { UserProfile } from '../core/types';

const KEY = 'user-profile';

const DEFAULT: UserProfile = { name: '', level: 'b1' };

export const profileStorage = {
  get(): UserProfile {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
    } catch {
      return DEFAULT;
    }
  },
  set(profile: UserProfile): void {
    localStorage.setItem(KEY, JSON.stringify(profile));
  },
};
