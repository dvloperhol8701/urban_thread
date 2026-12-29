import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = 'Something went wrong while loading your account data. Please refresh and try again.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) {
        message = parsed.error.includes('Missing or insufficient permissions')
          ? 'You do not have permission to access this record. Please sign in with the owning account.'
          : parsed.error;
      }
    } catch {
      if (error.message) {
        message = error.message;
      }
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error('Application error caught by ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-light-surface px-gutter-lg py-section">
          <div className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col gap-gutter-md">
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
              URBAN THREAD
            </span>
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              Unable to Complete Request
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ut-btn w-full bg-light-primary text-light-on-primary py-gutter-md px-gutter-lg font-label text-label-lg uppercase tracking-widest hover:bg-light-primary-container cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
