import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Loader2,
  Square,
  TriangleAlert,
} from 'lucide-react'

import { Progress } from '@/components/ui/progress'


const TARGET = 7
const FEED_MAX = 1200


export function GenerationProgress({
  status,
  statusMessage,
  count,
  titles,
  text,
  onStop,
  onStartOver,
}) {
  const feedRef = useRef(null)


  useEffect(() => {
    const feed = feedRef.current

    if (feed) {
      feed.scrollTop = feed.scrollHeight
    }
  }, [text])


  const streaming =
    status === 'streaming'

  const done =
    status === 'done'

  const failed =
    status === 'error'


  const progress = done
    ? 100
    : Math.min(
        (count / TARGET) * 100,
        95
      )


  const tail =
    text.slice(-FEED_MAX)


  return (
    <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-border bg-card/90 p-5 text-left shadow-lg backdrop-blur">

      <div className="flex items-center justify-between gap-3">

        <div className="flex min-w-0 items-center gap-3">

          {streaming ? (
            <Loader2
              className="size-5 shrink-0 animate-spin text-primary"
              aria-hidden="true"
            />
          ) : failed ? (
            <TriangleAlert
              className="size-5 shrink-0 text-destructive"
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="size-5 shrink-0 text-chart-2"
              aria-hidden="true"
            />
          )}

          <p
            aria-live="polite"
            className="truncate text-sm font-semibold text-foreground"
          >
            {statusMessage ||
              (streaming
                ? 'Working on it…'
                : failed
                  ? 'Something went wrong'
                  : 'All done')}
          </p>

        </div>

        <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
          {count}{' '}
          {count === 1
            ? 'story'
            : 'stories'}
        </span>

      </div>


      <Progress
        className="mt-4"
        value={progress}
      />


      {titles.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-1.5">
          {titles.map((title, index) => (
            <li
              key={`${title}-${index}`}
              className="flex items-center gap-2 text-sm text-foreground"
            >
              <Check
                className="size-4 shrink-0 text-chart-2"
                aria-hidden="true"
              />

              <span className="truncate">
                {title}
              </span>
            </li>
          ))}
        </ul>
      ) : null}


      {tail ? (
        <pre
          ref={feedRef}
          className="mt-4 max-h-32 overflow-y-auto rounded-lg border border-border bg-background p-3 font-mono text-xs leading-relaxed text-muted-foreground"
        >
          <code>
            {tail}

            {streaming ? (
              <span
                className="animate-pulse text-primary"
                aria-hidden="true"
              >
                ▍
              </span>
            ) : null}
          </code>
        </pre>
      ) : null}


      <div className="mt-4 flex items-center gap-2">

        {streaming ? (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            <Square
              className="size-3.5 fill-current"
              aria-hidden="true"
            />

            Stop
          </button>
        ) : (
          <>
            <Link
              to="/board"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Open the board
            </Link>

            <button
              type="button"
              onClick={onStartOver}
              className="inline-flex cursor-pointer items-center rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
            >
              Start over
            </button>
          </>
        )}

      </div>

    </div>
  )
}