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
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Something went wrong while loading this studio view. Please refresh to try again.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed?.error) {
          friendlyMessage = `Studio data action (${parsed.operationType ?? 'request'}) could not be completed: ${parsed.error}`;
        }
      } catch {
        // Non-JSON error string; show clean fallback
      }

      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#25211F] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-[#E8D8CD] rounded-2xl p-8 text-center">
            <p className="text-xs tracking-widest uppercase text-[#7A1F3D] mb-3">
              Studio Notice
            </p>
            <h1 className="font-display text-3xl font-medium mb-3">
              We encountered a brief interruption
            </h1>
            <p className="text-sm text-[#5C534E] leading-relaxed mb-6">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
