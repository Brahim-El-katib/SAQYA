import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import storageService from '../services/storageService';
import localDatabase from '../services/localDatabase';

const AuthContext = createContext(null);
const GUEST_STORAGE_KEY = 'saqya_guest_session';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const isCloudConfigured = isSupabaseConfigured();

  // Load user data into active workspace storage
  const syncUserDataOnLogin = useCallback((loggedInUser) => {
    if (!loggedInUser || loggedInUser.id === 'guest-user') {
      storageService.deleteFarm();
      return;
    }
    try {
      const savedFarm = localDatabase.getUserData(loggedInUser.id, 'farm');
      if (savedFarm) {
        storageService.saveFarm(savedFarm);
      } else {
        storageService.deleteFarm();
      }
      const savedOrders = localDatabase.getUserData(loggedInUser.id, 'orders');
      if (Array.isArray(savedOrders)) {
        savedOrders.forEach((ord) => storageService.addOrder(ord));
      }
    } catch (e) {
      console.warn('Error restoring user farm/orders:', e);
    }
  }, []);

  // Save current workspace state back to user record
  const syncUserDataOnSave = useCallback((userId) => {
    if (!userId || userId === 'guest-user') return;
    try {
      const currentFarm = storageService.getFarm();
      if (currentFarm) {
        localDatabase.setUserData(userId, 'farm', currentFarm);
      }
      const currentOrders = storageService.getOrders();
      if (Array.isArray(currentOrders)) {
        localDatabase.setUserData(userId, 'orders', currentOrders);
      }
    } catch (e) {
      console.warn('Error saving user data:', e);
    }
  }, []);

  // Initialize session from Supabase or Local Database
  useEffect(() => {
    let isMounted = true;

    async function initSession() {
      // 1. Check if there was an active guest session
      try {
        const isGuest = localStorage.getItem(GUEST_STORAGE_KEY) === 'true';
        if (isGuest) {
          const guestUser = {
            id: 'guest-user',
            email: 'visitor@saqya.ma',
            user_metadata: {
              full_name: 'زائر سقيا',
              is_guest: true,
            },
          };
          if (isMounted) {
            setUser(guestUser);
            setSession({ access_token: 'guest-token', user: guestUser });
            setLoading(false);
          }
          return;
        }
      } catch (e) {
        console.warn(e);
      }

      // 2. Check Supabase session if configured
      if (isCloudConfigured && supabase) {
        try {
          const {
            data: { session: initialSession },
            error,
          } = await supabase.auth.getSession();
          if (!error && initialSession) {
            if (isMounted) {
              setSession(initialSession);
              setUser(initialSession.user ?? null);
              syncUserDataOnLogin(initialSession.user);
              setLoading(false);
            }
            return;
          }
        } catch (err) {
          console.warn('Error retrieving Supabase session:', err);
        }
      }

      // 3. Fallback to Local Persistent Database session
      try {
        const activeLocalSession = localDatabase.getActiveSession();
        if (activeLocalSession && activeLocalSession.user) {
          if (isMounted) {
            setSession(activeLocalSession);
            setUser(activeLocalSession.user);
            syncUserDataOnLogin(activeLocalSession.user);
            setLoading(false);
          }
          return;
        }
      } catch (e) {
        console.warn('Error retrieving local session:', e);
      }

      if (isMounted) {
        setLoading(false);
      }
    }

    initSession();

    // Supabase subscription listener if configured
    let subscription = null;
    if (isCloudConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, currentSession) => {
        if (!isMounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        if (currentSession?.user) {
          syncUserDataOnLogin(currentSession.user);
        }
        setLoading(false);
      });
      subscription = data?.subscription;
    }

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [isCloudConfigured, syncUserDataOnLogin]);

  // Sign in with email and password
  const signIn = useCallback(
    async ({ email, password }) => {
      // Always reset location to root '/' so user starts fresh at App 1
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/');
      }

      // If cloud Supabase is configured, use it
      if (isCloudConfigured && supabase) {
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

          if (error) {
            return { data: null, error };
          }

          if (data?.session) {
            setSession(data.session);
            setUser(data.user);
            syncUserDataOnLogin(data.user);
            try {
              localStorage.removeItem(GUEST_STORAGE_KEY);
            } catch (e) {
              console.warn(e);
            }
          }

          return { data, error: null };
        } catch (err) {
          return { data: null, error: err };
        }
      }

      // Otherwise, use the built-in Local Database Engine
      try {
        const { user: authedUser, session: newSession } =
          await localDatabase.authenticateUser({ email, password });

        setSession(newSession);
        setUser(authedUser);
        syncUserDataOnLogin(authedUser);

        try {
          localStorage.removeItem(GUEST_STORAGE_KEY);
        } catch (e) {
          console.warn(e);
        }

        return { data: { user: authedUser, session: newSession }, error: null };
      } catch (err) {
        return { data: null, error: err };
      }
    },
    [isCloudConfigured, syncUserDataOnLogin]
  );

  // Sign up a new user
  const signUp = useCallback(
    async ({ email, password, fullName, phone, province }) => {
      // Always reset location to root '/' so user starts fresh at App 1
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/');
      }

      // If cloud Supabase is configured, use it
      if (isCloudConfigured && supabase) {
        try {
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                full_name: fullName.trim(),
                phone: phone ? phone.trim() : null,
                province: province ? province.trim() : null,
              },
            },
          });

          if (error) {
            return { data: null, error };
          }

          if (data?.session) {
            setSession(data.session);
            setUser(data.user);
            syncUserDataOnLogin(data.user);
          }

          return { data, error: null };
        } catch (err) {
          return { data: null, error: err };
        }
      }

      // Otherwise, register in Local Database Engine
      try {
        const { user: createdUser, session: newSession } =
          await localDatabase.createUser({
            email,
            password,
            fullName,
            phone,
            province,
          });

        setSession(newSession);
        setUser(createdUser);
        syncUserDataOnLogin(createdUser);

        try {
          localStorage.removeItem(GUEST_STORAGE_KEY);
        } catch (e) {
          console.warn(e);
        }

        return { data: { user: createdUser, session: newSession }, error: null };
      } catch (err) {
        return { data: null, error: err };
      }
    },
    [isCloudConfigured, syncUserDataOnLogin]
  );

  // Send password reset
  const resetPassword = useCallback(
    async ({ email, newPassword }) => {
      if (isCloudConfigured && supabase) {
        try {
          const redirectUrl =
            typeof window !== 'undefined' ? `${window.location.origin}/` : undefined;

          const { data, error } = await supabase.auth.resetPasswordForEmail(
            email.trim(),
            { redirectTo: redirectUrl }
          );

          if (error) {
            return { data: null, error };
          }

          return { data, error: null };
        } catch (err) {
          return { data: null, error: err };
        }
      }

      // Local Database reset
      try {
        await localDatabase.resetPassword({ email, newPassword });
        return { data: true, error: null };
      } catch (err) {
        return { data: null, error: err };
      }
    },
    [isCloudConfigured]
  );

  // Update profile
  const updateProfile = useCallback(
    async (updates) => {
      if (!user) return null;
      try {
        const updatedMeta = await localDatabase.updateProfile(user.id, updates);
        if (updatedMeta) {
          setUser((prev) => ({
            ...prev,
            user_metadata: updatedMeta,
          }));
        }
        return updatedMeta;
      } catch (e) {
        console.warn('Update profile error:', e);
        return null;
      }
    },
    [user]
  );

  // Sign in as Guest (Explore demo mode: starts fresh at zero)
  const signInAsGuest = useCallback(() => {
    storageService.clearGuestData();
    localDatabase.clearSession();

    // Always reset location to root '/' so guest starts fresh at App 1
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/');
    }

    const guestUser = {
      id: 'guest-user',
      email: 'visitor@saqya.ma',
      user_metadata: {
        full_name: 'زائر سقيا',
        is_guest: true,
      },
    };
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, 'true');
    } catch (e) {
      console.warn(e);
    }
    setUser(guestUser);
    setSession({ access_token: 'guest-token', user: guestUser });
  }, []);

  // Sign out (saves active user data, clears session and workspace)
  const signOut = useCallback(async () => {
    if (user && user.id !== 'guest-user') {
      syncUserDataOnSave(user.id);
    }

    storageService.clearGuestData();
    localDatabase.clearSession();

    try {
      localStorage.removeItem(GUEST_STORAGE_KEY);
    } catch (e) {
      console.warn(e);
    }

    if (isCloudConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Error signing out from Supabase:', err);
      }
    }

    // Always reset location to root '/' so any future user starts fresh at App 1
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/');
    }

    setSession(null);
    setUser(null);
  }, [user, isCloudConfigured, syncUserDataOnSave]);

  const isAdmin = Boolean(
    user &&
      (user.email === 'admin@saqya.ma' || user.user_metadata?.role === 'admin')
  );

  const value = {
    user,
    session,
    loading,
    isConfigured: true, // Always ready to authenticate!
    databaseMode: isCloudConfigured ? 'supabase_cloud' : 'local_database',
    isAuthenticated: Boolean(user),
    isGuest: Boolean(user?.user_metadata?.is_guest),
    isAdmin,
    signIn,
    signUp,
    signOut,
    signInAsGuest,
    resetPassword,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
