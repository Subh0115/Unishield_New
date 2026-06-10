import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-6 text-center">
          <svg className="w-10 h-10 text-amber-500 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <div className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-1">Something went wrong</div>
          <div className="text-[10px] text-[#9ca3af] mb-3 max-w-sm">{this.state.error.message}</div>
          <button onClick={() => this.setState({ error: null })}
            className="gbtn-primary text-[10px] px-3 py-1.5">Try Again</button>
        </div>
      )
    }
    return this.props.children
  }
}
