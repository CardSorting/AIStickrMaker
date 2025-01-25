import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { lazy, Suspense } from "react";
import { SupabaseAuthProvider, useAuth } from "@/providers/SupabaseAuthProvider";
import { AuthErrorBoundary } from "@/components/auth/AuthErrorBoundary";
import { AuthLoadingState } from "@/components/auth/AuthLoadingState";

// Lazy load pages
const NotFound = lazy(() => import("@/pages/not-found"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Landing = lazy(() => import("@/pages/landing"));
const Profile = lazy(() => import("@/pages/profile"));
const AuthPage = lazy(() => import("@/pages/auth"));

if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  throw new Error("Missing Supabase configuration");
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return <AuthLoadingState message="Verifying authentication..." />;
  }

  if (!user) {
    setLocation("/auth");
    return null;
  }

  return <AuthErrorBoundary>{children}</AuthErrorBoundary>;
}

function PageLoadingFallback() {
  return <AuthLoadingState message="Loading page..." />;
}

function Router() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageLoadingFallback />}>
          <Switch>
            <Route path="/" component={Landing} />
            <Route path="/dashboard">
              {() => (
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              )}
            </Route>
            <Route path="/profile/:userId">
              {() => (
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              )}
            </Route>
            <Route path="/auth" component={AuthPage} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthErrorBoundary>
      <SupabaseAuthProvider>
        <QueryClientProvider client={queryClient}>
          <Router />
          <Toaster />
        </QueryClientProvider>
      </SupabaseAuthProvider>
    </AuthErrorBoundary>
  );
}

export default App;
