import React, { Component, ErrorInfo, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/providers/SupabaseAuthProvider';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class AuthErrorBoundaryClass extends Component<Props & { toast: any }, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Auth Error Boundary caught an error:', error, errorInfo);
    
    // Show error toast
    this.props.toast({
      title: 'Authentication Error',
      description: error.message || 'An authentication error occurred',
      variant: 'destructive',
      duration: 5000,
    });

    // Log to monitoring service if needed
    // reportError(error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex min-h-[50vh] flex-col items-center justify-center p-4">
          <div className="rounded-lg bg-destructive/10 p-6 text-center">
            <h2 className="mb-4 text-xl font-semibold">Authentication Error</h2>
            <p className="mb-4 text-sm text-gray-600">
              {this.state.error?.message || 'An error occurred while authenticating'}
            </p>
            <div className="space-x-4">
              <button
                onClick={this.handleRetry}
                className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary/90"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.href = '/auth'}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Wrapper component to provide hooks
export function AuthErrorBoundary({ children, fallback }: Props) {
  const { toast } = useToast();
  const { signOut } = useAuth();

  return (
    <AuthErrorBoundaryClass toast={toast} fallback={fallback}>
      {children}
    </AuthErrorBoundaryClass>
  );
}
