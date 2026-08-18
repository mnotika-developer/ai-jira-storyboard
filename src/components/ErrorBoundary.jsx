import { Component } from 'react'


/*
 * What error boundaries do NOT catch:
 *  - errors in event handlers (they never get a chance to reach the boundary —
 *    use try/catch or an error helper inside the handler)
 *  - asynchronous code (setTimeout, requestAnimationFrame, async callbacks —
 *    wrap the call site instead)
 *  - promise rejections (an awaited rejection is thrown, but an unhandled
 *    rejection is not; attach .catch / try-await where the promise is used)
 *  - errors thrown in the boundary itself, or in a sibling/ancestor
 */


export default class ErrorBoundary extends Component {
  state = {
    hasError: false,
  }


  static getDerivedStateFromError() {
    // Pure: only flip state. Never log or run side effects in here — this may
    // be called during the render phase.
    return {
      hasError: true,
    }
  }


  componentDidCatch(error, info) {
    // Log the error and the component stack while it's still available.
    console.error(
      'ErrorBoundary caught an error:',
      error,
      info?.componentStack
    )
  }


  handleReset = () => {
    this.setState({
      hasError: false,
    })
  }


  render() {
    if (this.state.hasError) {
      return (
        <div className="grid flex-1 place-items-center rounded-xl border border-dashed border-border bg-card/60 p-6 text-center">
          <div>
            <p className="text-base font-semibold text-foreground">
              Something went wrong in this column.
            </p>

            <button
              type="button"
              onClick={this.handleReset}
              className="mt-3 inline-flex cursor-pointer items-center rounded-full bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}