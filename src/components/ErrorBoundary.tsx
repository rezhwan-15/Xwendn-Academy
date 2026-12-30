import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App error boundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-4 rounded-3xl border border-white/10 bg-[#0d1936] p-6">
            <h1 className="text-lg font-bold text-white">هەڵەیەک ڕوویدا</h1>
            <p className="text-sm text-slate-300">
              تکایە پەڕەکە نوێ بکەرەوە بۆ بەردەوامبوون لە خوێندن.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              نوێکردنەوە
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
