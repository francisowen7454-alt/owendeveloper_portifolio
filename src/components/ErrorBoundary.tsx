import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackBody?: string;
  retryLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-gutter-lg rounded-2xl bg-surface-container-lowest border border-outline-variant text-on-surface flex flex-col gap-gutter-md max-w-xl mx-auto my-gutter-xl">
          <div className="flex items-center gap-gutter-sm text-primary">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              error
            </span>
            <h2 className="font-headline text-[18px] leading-[24px] font-semibold">
              {this.props.fallbackTitle ?? 'Something went wrong'}
            </h2>
          </div>
          <p className="font-body text-[14px] leading-[20px] text-on-surface-variant">
            {this.props.fallbackBody ??
              'We ran into an unexpected issue while loading this section. Please try again.'}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="self-start px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-[13px] font-medium hover:bg-primary-container transition-colors cursor-pointer"
          >
            {this.props.retryLabel ?? 'Try Again'}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
