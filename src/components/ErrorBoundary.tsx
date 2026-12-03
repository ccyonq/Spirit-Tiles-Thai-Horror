import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected spirit disturbance occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Spirit Tiles ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full bg-[#07070c] text-stone-100 flex items-center justify-center p-6">
          <div className="w-full max-w-sm rounded-2xl bg-[#12111a] border border-red-900/50 p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl font-bold text-amber-300 mb-2">
              Ritual Interrupted
            </h2>
            <p className="text-sm text-stone-300 mb-5 break-words">
              {this.state.message.length > 160
                ? `${this.state.message.slice(0, 160)}...`
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] rounded-xl bg-red-800 hover:bg-red-700 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Reload Shrine
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
