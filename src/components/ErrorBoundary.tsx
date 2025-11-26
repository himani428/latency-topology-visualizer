// src/components/ErrorBoundary.tsx
"use client";

import React from "react";

type Props = { children: React.ReactNode; fallback?: React.ReactNode; label?: string };

type State = { hasError: boolean; error?: Error | null };

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: any) {
    // TODO: send to external logging service here
    // console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="panel" style={{ width: "100%" }}>
          <div style={{ fontWeight: 700 }}>Component error</div>
          <div style={{ marginTop: 8, color: "var(--muted)" }}>
            Something went wrong loading this part of the app.
          </div>
          <div style={{ marginTop: 12, color: "var(--muted)", fontSize: 13 }}>
            {this.props.label ? <div>{this.props.label}</div> : null}
            <pre style={{ marginTop: 8, whiteSpace: "pre-wrap", color: "var(--muted)" }}>
              {String(this.state.error?.message ?? "Unknown error")}
            </pre>
            <div style={{ marginTop: 8 }}>
              <button onClick={() => location.reload()}>Reload page</button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
