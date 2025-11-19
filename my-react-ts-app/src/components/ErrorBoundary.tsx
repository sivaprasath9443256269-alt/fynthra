import React from 'react';

type State = { error: Error | null };

class ErrorBoundary extends React.Component<React.PropsWithChildren<{}>, State> {
  constructor(props: any) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: any) {
    // log to console so it appears in devtools and terminal attached to the dev server
    // (console messages from browser don't appear in node terminal, but this helps during client debugging)
    console.error('Uncaught render error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{padding:20}}>
          <h2 style={{color:'crimson'}}>Something went wrong</h2>
          <pre style={{whiteSpace:'pre-wrap', color:'#333'}}>{this.state.error?.stack || this.state.error?.message}</pre>
          <p>Open the browser console for more details.</p>
        </div>
      );
    }
    return this.props.children as React.ReactElement;
  }
}

export default ErrorBoundary;
