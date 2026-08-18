import { useStream } from '@/state/StoryboardProvider'


/**
 * A tiny strip on the board page. It is the ONLY component on this page that
 * reads useStream(), so a token arriving mid-generation re-renders just this
 * banner instead of the whole Kanban tree.
 */
export function StreamBanner() {
  const {
    status,
    statusMessage,
    count,
  } = useStream()

  if (status === 'idle') {
    return null
  }

  const streaming =
    status === 'streaming'

  const failed =
    status === 'error'

  return (
    <div
      role="status"
      className="mb-5 flex items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-muted-foreground shadow-sm"
    >
      <span
        className={streaming
          ? 'size-2 animate-pulse rounded-full bg-chart-2'
          : failed
            ? 'size-2 rounded-full bg-destructive'
            : 'size-2 rounded-full bg-chart-3'}
        aria-hidden="true"
      />

      <span
        aria-live="polite"
        className="truncate font-medium text-foreground"
      >
        {statusMessage ||
          (streaming
            ? 'Generating stories…'
            : failed
              ? 'Generation failed'
              : 'Generation complete')}
      </span>

      <span className="ml-auto shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
        {count}{' '}
        {count === 1
          ? 'story'
          : 'stories'}
      </span>
    </div>
  )
}