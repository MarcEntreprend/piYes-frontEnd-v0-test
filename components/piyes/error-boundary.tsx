'use client'

import React from 'react'

type Props = { children: React.ReactNode }
type State = { hasError: boolean; error?: Error }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[piyes] ErrorBoundary', error, info)
  }
  handleReset = () => this.setState({ hasError: false, error: undefined })

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
          <p className="text-lg font-extrabold">Oups — yon erè rive</p>
          <p className="max-w-64 text-sm text-muted-foreground">Aplikasyon an rankontre yon pwoblèm. Rekòmanse ekran an.</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground"
          >
            Rekòmanse
          </button>
          <button type="button" onClick={() => window.location.reload()} className="text-sm font-semibold text-primary">
            Rechaje aplikasyon an
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
