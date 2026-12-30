import { Component, type ErrorInfo, type ReactNode } from 'react';
import { GoldButton } from './GoldButton';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CineVerse AI runtime error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-screen flex-col items-center justify-center px-6 text-center"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
        >
          <p className="cv-eyebrow mb-3">Unexpected Interruption</p>
          <h1 className="font-display text-3xl font-medium md:text-4xl">
            Something went wrong while rendering this view.
          </h1>
          <p className="mt-3 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
            Please refresh the page to continue exploring CineVerse AI.
          </p>
          <div className="mt-7">
            <GoldButton onClick={() => window.location.assign('/')}>
              Return to Homepage
            </GoldButton>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
