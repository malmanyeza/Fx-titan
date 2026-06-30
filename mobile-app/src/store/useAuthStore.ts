import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { Profile, MembershipTier } from '../../../shared/types';

interface AuthState {
  session: any | null;
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  initialized: boolean;
  dashboardLaunched: boolean;
  setDashboardLaunched: (val: boolean) => void;
  setSession: (session: any) => Promise<void>;
  loadProfile: (userId: string) => Promise<void>;
  signOut: () => Promise<void>;
  setInitialized: (val: boolean) => void;
  updateProfileState: (updates: Partial<Profile>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  loading: true,
  initialized: false,
  dashboardLaunched: false,

  setInitialized: (val) => set({ initialized: val }),
  setDashboardLaunched: (val) => set({ dashboardLaunched: val }),

  setSession: async (session) => {
    if (!session) {
      set({ session: null, user: null, profile: null, loading: false });
      return;
    }

    set({ session, user: session.user, loading: true });
    await get().loadProfile(session.user.id);
  },

  loadProfile: async (userId) => {
    const isMockMode = !process.env.EXPO_PUBLIC_SUPABASE_URL || 
      process.env.EXPO_PUBLIC_SUPABASE_URL === 'https://your-supabase-project.supabase.co';

    if (isMockMode) {
      console.log('useAuthStore: Fetching profile in Mock Mode.');
      const fallbackProfile: Profile = {
        id: userId,
        name: get().user?.email ? 'Trader_' + userId.substring(0, 8) : 'Titan Demo Trader',
        email: get().user?.email || 'demo@titanhub.com',
        phone_number: null,
        membership_tier_id: 'guest-tier-id',
        verification_status: 'unverified',
        profile_image_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        membership_tier: {
          id: 'guest-tier-id',
          name: 'Guest',
          rank: 0,
          badge_color: '#94A3B8',
          benefits: [
            'Basic fundamental updates',
            'Guest level chat view'
          ],
          created_at: new Date().toISOString(),
        },
      };
      set({ profile: fallbackProfile, loading: false });
      return;
    }

    try {
      // Fetch profile with its associated membership tier details
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          *,
          membership_tiers (
            id,
            name,
            rank,
            badge_color,
            benefits
          )
        `)
        .eq('id', userId)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        // Fallback profile if database isn't fully set up yet
        const fallbackProfile: Profile = {
          id: userId,
          name: 'Trader_' + userId.substring(0, 8),
          email: get().user?.email || 'trader@titan.com',
          phone_number: null,
          membership_tier_id: 'guest-tier-id',
          verification_status: 'unverified',
          profile_image_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          membership_tier: {
            id: 'guest-tier-id',
            name: 'Guest',
            rank: 0,
            badge_color: '#94A3B8',
            benefits: ['Basic fundamental updates'],
            created_at: new Date().toISOString(),
          },
        };
        set({ profile: fallbackProfile, loading: false });
        return;
      }

      // Format the returned data to fit our Profile type
      const formattedProfile: Profile = {
        ...profileData,
        membership_tier: profileData.membership_tiers as unknown as MembershipTier,
      };

      set({ profile: formattedProfile, loading: false });
    } catch (err) {
      console.error('Catch error in loadProfile:', err);
      set({ loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true });
    const isMockMode = !process.env.EXPO_PUBLIC_SUPABASE_URL || 
      process.env.EXPO_PUBLIC_SUPABASE_URL === 'https://your-supabase-project.supabase.co';
    if (!isMockMode) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Error signing out from Supabase:', err);
      }
    }
    set({ session: null, user: null, profile: null, loading: false, dashboardLaunched: false });
  },

  updateProfileState: (updates) => {
    const currentProfile = get().profile;
    if (currentProfile) {
      set({
        profile: {
          ...currentProfile,
          ...updates,
        },
      });
    }
  },
}));
