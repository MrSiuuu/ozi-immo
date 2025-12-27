"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@/lib/supabase";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
}

/**
 * Hook pour gérer l'authentification
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    isAdmin: false,
  });

  useEffect(() => {
    const supabase = createBrowserClient();

    // Récupérer la session initiale
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setState({ user: null, loading: false, isAdmin: false });
      }
    });

    // Écouter les changements d'authentification
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setState({ user: null, loading: false, isAdmin: false });
      }
    });

    async function loadUserProfile(userId: string) {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();

      if (error || !data) {
        setState({ user: null, loading: false, isAdmin: false });
        return;
      }

      setState({
        user: data as User,
        loading: false,
        isAdmin: data.role === "admin",
      });
    }

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const supabase = createBrowserClient();
    await supabase.auth.signOut();
    setState({ user: null, loading: false, isAdmin: false });
  };

  return {
    ...state,
    signOut,
  };
}

