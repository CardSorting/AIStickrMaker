import { useEffect } from "react";
import { useAuth } from "@/providers/SupabaseAuthProvider";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function AuthPage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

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

  // Auth UI is handled by SupabaseAuthProvider
  return null;
}
