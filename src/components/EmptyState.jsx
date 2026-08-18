import { Inbox } from 'lucide-react'

import { cn } from '@/lib/utils'


/**
 * A consistent "nothing here" placeholder, used anywhere a list can be empty:
 * board columns, the list tab, history, search results, and 404s. Never leave
 * a blank area — always render this instead.
 */
export default function EmptyState({
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center',
        className
      )}
    >
      <Inbox
        className="size-7 text-muted-foreground/60"
        aria-hidden="true"
      />

      <p className="text-base font-semibold text-foreground">
        {title}
      </p>

      {description ? (
        <p className="text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}

      {action ? (
        <div className="mt-3">
          {action}
        </div>
      ) : null}
    </div>
  )
}