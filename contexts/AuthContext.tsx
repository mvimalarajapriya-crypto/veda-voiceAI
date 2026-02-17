import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../services/supabaseClient';
import type { Session, User } from '@supabase/supabase-js';
import type { Profile } from '../types';

const GUEST_STORAGE_KEY = 'veda_guest';
export const GUEST_USER_ID = 'guest-local';

function createGuestUser(): User {
  return {
    id: GUEST_USER_ID,
    email: 'guest@veda.local',
    aud: 'authenticated',
    role: 'authenticated',
    app_metadata: {},
    user_metadata: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as User;
}

function createGuestSession(): Session {
  const user = createGuestUser();
  return {
    user,
    access_token: 'guest',
    refresh_token: 'guest',
    token_type: 'bearer',
    expires_in: 999999,
    expires_at: Math.floor(Date.now() / 1000) + 999999,
  } as Session;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  signInAsGuest: () => void;
  updateProfile: (updates: { full_name?: string; avatar_url?: string; }) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setSession(session);
        setUser(session.user);
      } else if (typeof localStorage !== 'undefined' && localStorage.getItem(GUEST_STORAGE_KEY)) {
        const guestSession = createGuestSession();
        setSession(guestSession);
        setUser(guestSession.user);
        setProfile({ id: GUEST_USER_ID, full_name: 'Guest', avatar_url: null });
      } else {
        setSession(null);
        setUser(null);
      }
      setLoading(false);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setSession(session);
        setUser(session.user);
        if (typeof localStorage !== 'undefined') localStorage.removeItem(GUEST_STORAGE_KEY);
      } else if (typeof localStorage !== 'undefined' && localStorage.getItem(GUEST_STORAGE_KEY)) {
        const guestSession = createGuestSession();
        setSession(guestSession);
        setUser(guestSession.user);
        setProfile({ id: GUEST_USER_ID, full_name: 'Guest', avatar_url: null });
      } else {
        setSession(null);
        setUser(null);
        setProfile(null);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);
  
  useEffect(() => {
    if (user && !profile) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    if (user.id === GUEST_USER_ID) {
      setProfile({ id: GUEST_USER_ID, full_name: 'Guest', avatar_url: null });
      return;
    }
    try {
      const { data, error, status } = await supabase
        .from('profiles')
        .select(`id, full_name, avatar_url`)
        .eq('id', user.id)
        .single();
      if (error && status !== 406) {
        throw error;
      }
      if (data) {
        setProfile(data);
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      console.error('Error fetching profile:', err?.message || error);
    }
  };

  const updateProfile = async (updates: { full_name?: string; avatar_url?: string; }) => {
    if (!user) throw new Error('No user is logged in');
    if (user.id === GUEST_USER_ID) {
      setProfile((p) => (p ? { ...p, ...updates } : { id: GUEST_USER_ID, full_name: updates.full_name ?? 'Guest', avatar_url: updates.avatar_url ?? null }));
      return;
    }
    const profileUpdates = {
      ...updates,
      id: user.id,
      updated_at: new Date(),
    };
    const { error } = await supabase.from('profiles').upsert(profileUpdates);
    if (error) throw error;
    await fetchProfile();
  };

  const signInAsGuest = () => {
    if (typeof localStorage !== 'undefined') localStorage.setItem(GUEST_STORAGE_KEY, '1');
    const guestSession = createGuestSession();
    setSession(guestSession);
    setUser(guestSession.user);
    setProfile({ id: GUEST_USER_ID, full_name: 'Guest', avatar_url: null });
  };

  const signOut = async () => {
    if (user?.id === GUEST_USER_ID) {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(GUEST_STORAGE_KEY);
      setSession(null);
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
  };

  const value = {
    session,
    user,
    profile,
    loading,
    signOut,
    signInAsGuest,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};