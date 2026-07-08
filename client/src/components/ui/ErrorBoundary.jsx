import { Component } from 'react';
import ErrorState from './ErrorState';

/**
 * Catches render-time errors anywhere below it and shows a recoverable error
 * screen instead of a blank page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Surface details in the console for debugging.
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
          <ErrorState
            title="Something went wrong"
            description={this.state.error.message || 'An unexpected error occurred while rendering the page.'}
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
