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
      <div className="min-h-screen grid place-items-center bg-white">
        <div className="relative">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-blue-500"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen grid place-items-center bg-white px-4">
        <div className="w-full max-w-[400px] space-y-6">
          {/* Logo and Title */}
          <div className="text-center">
            <h1 className="text-2xl font-normal text-gray-900">
              Welcome to <span className="font-medium">AIStickrMaker</span>
            </h1>
            <p className="mt-2 text-sm text-gray-600">Create, share, and discover AI-generated stickers</p>
          </div>

          {/* Auth Container */}
          <div className="bg-white w-full rounded-lg border border-gray-200">
            <Auth
              supabaseClient={supabase}
              providers={[]}
              appearance={{
                theme: ThemeSupa,
                variables: {
                  default: {
                    colors: {
                      brand: '#2563eb',
                      brandAccent: '#1d4ed8',
                      inputBackground: 'white',
                      inputBorder: '#e5e7eb',
                      inputText: '#111827',
                      inputPlaceholder: '#6b7280',
                      messageText: '#6b7280',
                      anchorTextColor: '#2563eb',
                      dividerBackground: '#e5e7eb',
                    },
                    borderWidths: {
                      buttonBorderWidth: '1px',
                      inputBorderWidth: '1px',
                    },
                    radii: {
                      borderRadiusButton: '4px',
                      buttonBorderRadius: '4px',
                      inputBorderRadius: '4px',
                    },
                    fonts: {
                      bodyFontFamily: '-apple-system, system-ui, sans-serif',
                      buttonFontFamily: '-apple-system, system-ui, sans-serif',
                      inputFontFamily: '-apple-system, system-ui, sans-serif',
                      labelFontFamily: '-apple-system, system-ui, sans-serif',
                    },
                  },
                },
                className: {
                  container: 'auth-container p-8 space-y-4',
                  button: 'h-10 px-4 font-medium text-sm bg-blue-600 hover:bg-blue-700 text-white rounded',
                  input: 'h-10 text-sm border-gray-200 rounded w-full',
                  label: 'text-sm font-medium text-gray-700 mb-1',
                  loader: 'border-blue-600',
                  anchor: 'text-sm text-blue-600 hover:text-blue-700 font-medium',
                  divider: 'bg-gray-200',
                  message: 'text-sm text-gray-600',
                },
              }}
              localization={{
                variables: {
                  sign_in: {
                    email_label: 'Email address',
                    password_label: 'Password',
                    button_label: 'Sign in',
                    email_input_placeholder: 'Enter your email',
                  },
                  sign_up: {
                    email_label: 'Email address',
                    password_label: 'Password',
                    button_label: 'Sign up',
                    email_input_placeholder: 'Enter your email',
                  },
                },
              }}
              view={view}
              theme="light"
              showLinks={true}
              magicLink={false}
              redirectTo={`${window.location.origin}/dashboard`}
            />
          </div>

          {/* Footer */}
          <div className="text-center">
            <div className="text-xs text-gray-500">
              <span>English (United States)</span>
              <span className="mx-2">·</span>
              <a href="#" className="text-blue-600 hover:text-blue-700">Help</a>
              <span className="mx-2">·</span>
              <a href="#" className="text-blue-600 hover:text-blue-700">Privacy</a>
              <span className="mx-2">·</span>
              <a href="#" className="text-blue-600 hover:text-blue-700">Terms</a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
