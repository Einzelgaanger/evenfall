// Whether this device has a signed-in session. Screens wait for this before they move on.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadSession, watchSession } from './account';

type Auth = { signedIn: boolean | null; refresh: () => Promise<boolean> };
const Ctx = createContext<Auth | null>(null);
export const useAuth = () => { const value = useContext(Ctx); if (!value) throw new Error('useAuth needs an AuthProvider above it'); return value; };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const refresh = async () => { const ok = !!(await loadSession()); setSignedIn(ok); return ok; };
  useEffect(() => { void refresh(); return watchSession(() => { void refresh(); }); }, []);
  return <Ctx.Provider value={{ signedIn, refresh }}>{children}</Ctx.Provider>;
}
