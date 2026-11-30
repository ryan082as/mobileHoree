import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { resetMigrationState, runInitialMigration } from "@/database/migration/seedData";
import { getUMKMMilikUser } from "@/services/umkmService";
import { TokenManager } from "@/services/tokenManager";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isRoleLoading: boolean;
  isStoreOwner: boolean;
  ownedStoreIds: string[];
  refreshRole: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRoleLoading, setIsRoleLoading] = useState<boolean>(false);
  const [isStoreOwner, setIsStoreOwner] = useState<boolean>(false);
  const [ownedStoreIds, setOwnedStoreIds] = useState<string[]>([]);

  const resolveUserRole = useCallback(async (targetUser: User | null) => {
    if (!targetUser?.id) {
      setOwnedStoreIds([]);
      setIsStoreOwner(false);
      setIsRoleLoading(false);
      return;
    }

    setIsRoleLoading(true);
    try {
      await runInitialMigration(targetUser.id).catch(() => undefined);
      const stores = await getUMKMMilikUser(targetUser.id);
      const ids = stores.map((s) => s.id);
      const hasOwnerMeta = targetUser.user_metadata?.role === "pemilik_umkm";
      setOwnedStoreIds(ids);
      setIsStoreOwner(ids.length > 0 || hasOwnerMeta);
    } catch {
      setOwnedStoreIds([]);
      setIsStoreOwner(targetUser.user_metadata?.role === "pemilik_umkm");
    } finally {
      setIsRoleLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session: initialSession } }) => {
        if (!isMounted) return;
        const nextUser = initialSession?.user ?? null;
        if (nextUser?.id) {
          setIsRoleLoading(true);
        }
        setSession(initialSession);
        setUser(nextUser);
        if (initialSession?.access_token) {
          await TokenManager.saveToken(initialSession.access_token);
        }
        await resolveUserRole(nextUser);
        if (!isMounted) return;
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setIsRoleLoading(false);
        setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!isMounted) return;
      const nextUser = nextSession?.user ?? null;
      if (nextUser?.id) {
        setIsRoleLoading(true);
      }
      setSession(nextSession);
      setUser(nextUser);
      if (nextSession?.access_token) {
        await TokenManager.saveToken(nextSession.access_token);
      } else {
        await TokenManager.deleteToken();
      }
      await resolveUserRole(nextUser);
      if (!isMounted) return;
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [resolveUserRole]);

  const refreshRole = useCallback(async () => {
    await resolveUserRole(user);
  }, [resolveUserRole, user]);

  const signOut = async () => {
    await TokenManager.deleteToken();
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
    setOwnedStoreIds([]);
    setIsStoreOwner(false);
    resetMigrationState();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isRoleLoading,
        isStoreOwner,
        ownedStoreIds,
        refreshRole,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return context;
}
