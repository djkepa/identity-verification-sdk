import type { IdentityData } from '@skyrent/identity-sdk';

const SESSION_KEY = 'skyrent-verification';

export const verificationSession = {
  save: (data: IdentityData): void => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  },

  load: (): IdentityData | undefined => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as IdentityData) : undefined;
    } catch {
      return undefined;
    }
  },

  clear: (): void => {
    sessionStorage.removeItem(SESSION_KEY);
  },
} as const;
