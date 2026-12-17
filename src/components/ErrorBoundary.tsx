/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Intentionally suppress raw internal stack traces in production UI
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F6F8] text-[#111318] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-black/10 rounded-2xl p-6 text-center space-y-4">
            <h1 className="text-xl font-semibold">Something interrupted the storefront</h1>
            <p className="text-sm text-[#525866]">
              Your session state has been safely isolated. Reset the catalogue view to continue browsing.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="touch-target interactive-btn inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1E40AF] text-white text-sm font-medium"
            >
              Restore Catalogue
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
