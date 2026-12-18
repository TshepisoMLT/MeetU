import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { getCurrentSession, subscribeToAuthChanges } from '@/lib/backend/auth';
import { supabase } from '@/lib/backend/supabase';

type AuthContextValue = {
  isLoading: boolean;
  session: Session | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    let receivedAuthEvent = false;

    const refreshSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    });
    if (AppState.currentState === 'active') supabase.auth.startAutoRefresh();

    const subscription = subscribeToAuthChanges((_event, nextSession) => {
      receivedAuthEvent = true;
      if (isActive) setSession(nextSession);
    });

    void getCurrentSession()
      .then((currentSession) => {
        if (isActive && !receivedAuthEvent) setSession(currentSession);
      })
      .catch(() => {
        if (isActive && !receivedAuthEvent) setSession(null);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
      subscription.unsubscribe();
      refreshSubscription.remove();
      supabase.auth.stopAutoRefresh();
    };
  }, []);

  const value = useMemo(() => ({ isLoading, session }), [isLoading, session]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
