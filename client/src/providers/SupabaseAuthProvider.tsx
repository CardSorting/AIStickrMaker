import { User, Session } from '@supabase/supabase-js';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/auth/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  getToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  redirectTo?: string;
  requireAuth?: boolean;
  defaultView?: 'sign_in' | 'sign_up';
}

export function SupabaseAuthProvider({ 
  children, 
  redirectTo = '/dashboard', 
  requireAuth = true,
  defaultView = 'sign_in' 
}: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    let visibilityChangeTimeout: NodeJS.Timeout;
    let routeChangeTimeout: NodeJS.Timeout;
    let lastRefreshTime = 0;
    const REFRESH_COOLDOWN = 5000; // 5 seconds cooldown between refreshes

    // Handle tab visibility changes
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible') {
        // Clear any pending timeout
        if (visibilityChangeTimeout) {
          clearTimeout(visibilityChangeTimeout);
        }
        
        // Add a small delay to prevent rapid re-authentication
        visibilityChangeTimeout = setTimeout(async () => {
          try {
            // Check cooldown
            const now = Date.now();
            if (now - lastRefreshTime < REFRESH_COOLDOWN) {
              console.log('Skipping refresh due to cooldown');
              return;
            }

            // Check and refresh session
            const { data: { session: currentSession } } = await supabase.auth.getSession();
            if (currentSession) {
              console.log('Refreshing session on tab focus');
              const { data: { session: refreshedSession } } = await supabase.auth.refreshSession();
              if (refreshedSession) {
                setSession(refreshedSession);
                setUser(refreshedSession.user);
                lastRefreshTime = now;
                console.log('Session refreshed on tab focus');
              }
            }
          } catch (error) {
            console.error('Failed to refresh session on tab focus:', error);
          }
        }, 100);
      }
    };

    // Handle route changes
    const handleRouteChange = async () => {
      // Clear any pending timeout
      if (routeChangeTimeout) {
        clearTimeout(routeChangeTimeout);
      }

      // Add a small delay to prevent rapid re-authentication
      routeChangeTimeout = setTimeout(async () => {
        try {
          // Check cooldown
          const now = Date.now();
          if (now - lastRefreshTime < REFRESH_COOLDOWN) {
            console.log('Skipping refresh due to cooldown');
            return;
          }

          // Check and refresh session
          const { data: { session: currentSession } } = await supabase.auth.getSession();
          if (currentSession) {
            console.log('Checking session on route change');
            const { data: { session: refreshedSession } } = await supabase.auth.refreshSession();
            if (refreshedSession) {
              setSession(refreshedSession);
              setUser(refreshedSession.user);
              lastRefreshTime = now;
              console.log('Session refreshed on route change');
            }
          }
        } catch (error) {
          console.error('Failed to refresh session on route change:', error);
        }
      }, 100);
    };

    // Add visibility change listener
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Add route change listener
    window.addEventListener('popstate', handleRouteChange);

    // Initialize auth state
    const initAuth = async () => {
      try {
        // Try to recover existing session
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        if (existingSession) {
          setSession(existingSession);
          setUser(existingSession.user);
          
          // Refresh token if needed
          const { data: { session: refreshedSession } } = await supabase.auth.refreshSession();
          if (refreshedSession) {
            setSession(refreshedSession);
            setUser(refreshedSession.user);
          }
        }
      } catch (error) {
        console.error('Failed to recover session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      console.log('Auth state changed:', event, currentSession?.user?.id);
      
      if (event === 'SIGNED_IN') {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        toast({
          title: "Signed In",
          description: "Welcome back!",
          duration: 2000,
        });
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
        toast({
          title: "Signed Out",
          description: "Come back soon!",
          duration: 2000,
        });
      } else if (event === 'TOKEN_REFRESHED') {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        toast({
          title: "Session Updated",
          description: "Your authentication has been refreshed.",
          duration: 2000,
        });
      }
      
      setIsLoading(false);
    });

    // Set up session monitoring
    const sessionMonitor = setInterval(() => {
      if (session?.expires_at) {
        const expiresAt = new Date(session.expires_at * 1000);
        const timeUntilExpiry = expiresAt.getTime() - Date.now();
        
        // Refresh token 10 minutes before expiry
        if (timeUntilExpiry < 600000 && timeUntilExpiry > 0) {
          supabase.auth.refreshSession().then(({ data: { session: newSession } }) => {
            if (newSession) {
              setSession(newSession);
              setUser(newSession.user);
            }
          });
        }
        
        // Warning 5 minutes before expiry
        if (timeUntilExpiry < 300000 && timeUntilExpiry > 0) {
          toast({
            title: "Session Expiring Soon",
            description: "Your session will expire in 5 minutes. Please save your work.",
            variant: "destructive",
            duration: 10000,
          });
        }
      }
    }, 60000);

    return () => {
      subscription.unsubscribe();
      clearInterval(sessionMonitor);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('popstate', handleRouteChange);
      if (visibilityChangeTimeout) {
        clearTimeout(visibilityChangeTimeout);
      }
      if (routeChangeTimeout) {
        clearTimeout(routeChangeTimeout);
      }
    };
  }, []);

  const value = {
    user,
    session,
    isLoading,
    getToken: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token ?? null;
    },
    signOut: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-primary"></div>
      </div>
    );
  }

  // For protected routes, redirect to auth page if no session
  if (!session && requireAuth) {
    window.location.href = '/auth';
    return null;
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within a SupabaseAuthProvider');
  }
  return context;
}
