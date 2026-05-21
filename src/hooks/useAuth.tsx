import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { checkAdminStatus } from "@/lib/auth.functions";

type AuthCtx = {
  session: Session | null;
  user: User | null;
  isAdmin: boolean;
  isAdminLoading: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>({
  session: null,
  user: null,
  isAdmin: false,
  isAdminLoading: true,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAdminLoading, setIsAdminLoading] = useState(true);
  const checkAdmin = useServerFn(checkAdminStatus);

  useEffect(() => {
    async function refreshAdmin(s: Session | null) {
      setSession(s);
      setIsAdminLoading(!!s?.user);
      if (!s?.user) {
        setIsAdmin(false);
        setIsAdminLoading(false);
        setLoading(false);
        return;
      }

      try {
        const result = await checkAdmin();
        setIsAdmin(result.isAdmin);
      } catch {
        setIsAdmin(false);
      } finally {
        setIsAdminLoading(false);
        setLoading(false);
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s?.user) {
        setLoading(true);
        setIsAdminLoading(true);
        setTimeout(() => refreshAdmin(s), 0);
      } else {
        setIsAdmin(false);
        setIsAdminLoading(false);
        setLoading(false);
      }
    });

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      refreshAdmin(s);
    });

    return () => subscription.unsubscribe();
  }, [checkAdmin]);

  return (
    <Ctx.Provider
      value={{
        session,
        user: session?.user ?? null,
        isAdmin,
        isAdminLoading,
        loading,
        signOut: async () => {
          await supabase.auth.signOut();
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
