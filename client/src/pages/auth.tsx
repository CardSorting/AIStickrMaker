import { useEffect } from "react";
import { useAuth } from "@/providers/SupabaseAuthProvider";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

export default function AuthPage() {
  const { user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();

  // Parse mode from URL
  const searchParams = new URLSearchParams(location.split('?')[1]);
  const mode = searchParams.get('mode');
  const view = mode === 'signup' ? 'sign_up' : 'sign_in';

  useEffect(() => {
    // Redirect to dashboard if already authenticated
    if (user && !isLoading) {
      setLocation("/dashboard");
      toast({
        title: "Welcome back!",
        description: "You are already signed in.",
        duration: 3000,
      });
    }
  }, [user, isLoading]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md p-8">
        <Auth
          supabaseClient={supabase}
          providers={[]}
          appearance={{
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  brand: 'hsl(222.2 47.4% 11.2%)',
                  brandAccent: 'hsl(222.2 47.4% 11.2%)',
                },
              },
            },
            className: {
              container: 'auth-container',
              button: 'auth-button',
              input: 'auth-input',
            },
          }}
          view={view}
          theme="dark"
          showLinks={true}
          magicLink={false}
          redirectTo={`${window.location.origin}/dashboard`}
        />
      </div>
    );
  }

  return null;
}
