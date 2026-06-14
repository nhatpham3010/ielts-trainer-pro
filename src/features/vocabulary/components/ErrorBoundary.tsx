// src/features/vocabulary/components/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Compass, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error inside Vocabulary Module:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center py-12 px-4">
          <Card className="max-w-xl w-full text-center p-6 border border-slate-200/80 shadow-premium bg-white dark:bg-slate-900">
            <CardHeader className="flex flex-col items-center space-y-3 pb-2">
              <div className="h-12 w-12 rounded-full bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 text-red-650 dark:text-red-400 flex items-center justify-center animate-pulse">
                <Compass className="h-6 w-6" />
              </div>
              <CardTitle className="text-xl font-bold font-sans text-slate-900 dark:text-white">
                Something went wrong in the Vocabulary Module
              </CardTitle>
              <CardDescription className="max-w-md text-xs text-slate-900 dark:text-slate-100">
                An unexpected rendering error was intercepted. Your learning data is safe in IndexedDB.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-4 text-left">
                <p className="text-[11px] font-mono text-red-650 dark:text-red-400 break-all bg-red-50/50 dark:bg-red-950/30 p-2.5 rounded border border-red-100/30 dark:border-red-900/40">
                  {this.state.error?.toString() || 'React Error: Objects are not valid as a React child'}
                </p>
              </div>
              
              <div className="flex justify-center">
                <Button 
                  onClick={this.handleReset} 
                  className="bg-primary hover:bg-primary/90 text-white flex items-center space-x-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Reload Session</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
