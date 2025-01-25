import React from 'react';

interface AuthLoadingStateProps {
  message?: string;
}

export function AuthLoadingState({ message = 'Loading...' }: AuthLoadingStateProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="space-y-4 text-center">
        <div className="relative h-12 w-12">
          <div className="absolute h-full w-full animate-ping rounded-full border-2 border-primary opacity-75"></div>
          <div className="absolute h-full w-full animate-spin rounded-full border-t-2 border-primary"></div>
        </div>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}
