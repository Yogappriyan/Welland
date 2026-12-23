import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected rendering error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('Welland ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) friendly = `Database request failed (${parsed.operationType} on ${parsed.path}): ${parsed.error}`;
      } catch {
        // plain error message
      }
      return (
        <div className="min-h-screen flex items-center justify-center bg-white px-6">
          <div className="max-w-md text-center space-y-4">
            <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A]">Something went wrong</h1>
            <p className="text-[14px] text-[#5C5550] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-6 py-2.5 rounded-full bg-[#1A1A1A] text-white text-[14px] font-medium hover:bg-neutral-800 transition-colors"
            >
              Return to showroom
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
