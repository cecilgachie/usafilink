import { Component, type ReactNode } from 'react'

interface State { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }
  static getDerivedStateFromError(error: Error): State { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="grid min-h-screen place-items-center px-5">
        <div className="max-w-xl rounded-xl border border-sage-300 bg-white p-8">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap text-sm text-danger">{this.state.error.message}</pre>
          <button onClick={() => window.location.reload()} className="mt-5 min-h-11 rounded-lg bg-forest-900 px-5 text-sm font-semibold text-ivory">Reload</button>
        </div>
      </div>
    )
  }
}