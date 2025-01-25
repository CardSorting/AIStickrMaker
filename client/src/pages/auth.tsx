import { useEffect } from "react";
import { useAuth } from "@/providers/SupabaseAuthProvider";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { SupabaseAuthProvider } from "@/providers/SupabaseAuthProvider";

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

  return (
    <SupabaseAuthProvider 
      requireAuth={false}
      defaultView={view}
      redirectTo="/dashboard"
    >
      <div /> {/* Empty div as child since provider needs children */}
    </SupabaseAuthProvider>
  );
}
