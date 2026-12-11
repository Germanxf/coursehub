import { createContext, useContext, useState, type ReactNode } from 'react';
import { login, type User } from '../lib/api';

type Session = { accessToken: string; user: User };
type SessionContextValue = {
  session: Session | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const storageKey = 'coursehub.session';
const SessionContext = createContext<SessionContextValue | null>(null);

function readSession(): Session | null {
  try {
    const value = localStorage.getItem(storageKey);
    return value ? (JSON.parse(value) as Session) : null;
  } catch {
    localStorage.removeItem(storageKey);
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession);

  async function signIn(email: string, password: string) {
    const result = await login(email, password);
    const nextSession = { accessToken: result.accessToken, user: result.user };
    localStorage.setItem(storageKey, JSON.stringify(nextSession));
    setSession(nextSession);
  }

  function signOut() {
    localStorage.removeItem(storageKey);
    setSession(null);
  }

  return (
    <SessionContext.Provider value={{ session, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value)
    throw new Error('useSession debe usarse dentro de SessionProvider.');
  return value;
}
