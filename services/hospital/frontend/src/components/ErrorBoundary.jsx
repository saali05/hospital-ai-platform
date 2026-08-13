import React from "react";
import Card from "./Card";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo,
    });
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6">
          <Card className="border-danger-500 bg-danger-50">
            <h2 className="text-xl font-bold text-danger-700 mb-2">Something went wrong.</h2>
            <p className="text-sm text-danger-600 mb-4">
              The component crashed while trying to render.
            </p>
            {this.state.error && (
              <pre className="text-xs text-danger-800 bg-danger-100 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap break-words">
                {this.state.error.toString()}
              </pre>
            )}
            {this.state.errorInfo && (
              <pre className="text-xs text-danger-800 bg-danger-100 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap break-words mt-2">
                {this.state.errorInfo.componentStack}
              </pre>
            )}
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
