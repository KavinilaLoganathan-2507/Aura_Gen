"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: React.ReactNode;
  onReset: () => void;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class AdaptiveErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || "Unexpected rendering error.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ag-card border-rose-200 p-6 text-center space-y-3">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-700 border border-rose-200">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-[#0b1526]">
            Adaptive Renderer Fallback Triggered
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            {this.state.errorMessage} Your entered form values remain safely preserved.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, errorMessage: "" });
              this.props.onReset();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-4 py-2 text-xs font-medium text-white hover:bg-blue-900 shadow-xs transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Return to Standard Form
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
