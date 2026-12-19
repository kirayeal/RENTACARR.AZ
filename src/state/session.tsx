// Who is signed in, and their contact profile (needed before posting a listing).
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "../lib/api";
import type { Profile, User } from "../lib/types";

interface SessionValue {
  user: User | null;
  profile: Profile | null;
  ready: boolean;
  setSignedIn: (user: User) => Promise<void>;
  setProfile: (profile: Profile) => void;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setProfile((await api.profile()).profile);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    api
      .session()
      .then(async ({ user }) => {
        setUser(user);
        if (user) await loadProfile();
      })
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, [loadProfile]);

  const setSignedIn = useCallback(
    async (next: User) => {
      setUser(next);
      await loadProfile();
    },
    [loadProfile],
  );

  const logout = useCallback(async () => {
    await api.logout().catch(() => undefined);
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <SessionContext.Provider value={{ user, profile, ready, setSignedIn, setProfile, logout }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession outside SessionProvider");
  return value;
}
