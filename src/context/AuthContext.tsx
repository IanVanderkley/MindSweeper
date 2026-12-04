import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";
import { requireSupabase, supabase } from "../lib/supabase";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, username: string) => Promise<Session | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(supabase !== null);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let active = true;
    let receivedAuthEvent = false;

    // Auth events keep the session up to date after sign-in and sign-out.
    const { data: { subscription } } = client.auth.onAuthStateChange(
      (_event, newSession) => {
        if (active) {
          receivedAuthEvent = true;
          setSession(newSession);
          setIsLoading(false);
        }
      },
    );

    async function loadSession() {
      try {
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        // Do not replace a newer session received from the listener.
        if (active && !receivedAuthEvent) setSession(data.session);
      } catch {
        if (active && !receivedAuthEvent) setSession(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadSession();

    // Refresh tokens while the native app is in the foreground.
    function updateAutoRefresh(state: string) {
      if (state === "active") {
        void client.auth.startAutoRefresh();
      } else {
        void client.auth.stopAutoRefresh();
      }
    }

    const appStateSubscription = Platform.OS !== "web"
      ? AppState.addEventListener("change", updateAutoRefresh)
      : null;
    if (Platform.OS !== "web" && AppState.currentState) {
      updateAutoRefresh(AppState.currentState);
    }

    return () => {
      active = false;
      subscription.unsubscribe();
      appStateSubscription?.remove();
      if (Platform.OS !== "web") void client.auth.stopAutoRefresh();
    };
  }, []);

  async function signIn(email: string, password: string) {
    const { error } = await requireSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async function signUp(email: string, password: string, username: string) {
    const { data, error } = await requireSupabase().auth.signUp({
      email,
      password,
      // The requested username is used to prefill the profile form.
      options: { data: { username } },
    });
    if (error) throw error;
    return data.session;
  }

  async function signOut() {
    const { error } = await requireSupabase().auth.signOut({ scope: "local" });
    if (error) throw error;
  }

  return (
    <AuthContext.Provider value={{
      session,
      user: session?.user ?? null,
      isLoading,
      isConfigured: supabase !== null,
      signIn,
      signUp,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
