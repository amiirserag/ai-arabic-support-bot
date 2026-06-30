import { create } from 'zustand';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { Member } from '../types';

interface AuthState {
  session: Session | null;
  member: Member | null;
  isLoading: boolean;
  isGuest: boolean;

  setSession: (session: Session | null) => void;
  setMember: (member: Member | null) => void;
  setLoading: (loading: boolean) => void;
  enterGuestMode: () => void;
  signOut: () => Promise<void>;
  refreshMember: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  member: null,
  isLoading: true,
  isGuest: false,

  setSession: (session) => set({ session }),
  setMember: (member) => set({ member }),
  setLoading: (isLoading) => set({ isLoading }),

  enterGuestMode: () =>
    set({ isGuest: true, isLoading: false, session: null, member: null }),

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, member: null, isGuest: false });
  },

  refreshMember: async () => {
    const { session } = get();
    if (!session?.user) return;

    const { data } = await supabase
      .from('members')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (data) set({ member: data as Member });
  },
}));
