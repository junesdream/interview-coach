"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

type AuthValue = {
  user: User | null;
  session: Session | null;
  loading: boolean; // true until we know if someone is signed in
  signInWithEmail: (email: string) => Promise<void>; // throws an Error if it fails
  signInWithGitHub: () => Promise<void>; // leaves the page for GitHub, throws an Error if it fails
  updateDisplayName: (name: string) => Promise<void>; // throws an Error if it fails
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabase();

    // the saved session (also the one from the magic link in the URL)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    // keeps us in sync: sign in, sign out, token refresh
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function signInWithEmail(email: string) {
    const { error } = await getSupabase().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw new Error(error.message);
  }

  async function signInWithGitHub() {
    const { error } = await getSupabase().auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: window.location.origin },
    });
    if (error) throw new Error(error.message);
  }

  async function updateDisplayName(name: string) {
    const { error } = await getSupabase().auth.updateUser({ data: { display_name: name } });
    if (error) throw new Error(error.message);
  }

  async function signOut() {
    await getSupabase().auth.signOut();
  }

  const value: AuthValue = {
    user: session?.user ?? null,
    session,
    loading,
    signInWithEmail,
    signInWithGitHub,
    updateDisplayName,
    signOut,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
