import { ArrowRight, Trash2 } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { COLUMNS } from './boardReducer'


export function StoryDialog({
  story,
  column,
  open,
  onOpenChange,
  onMove,
  onDelete,
}) {
  const estimate =
    story?.estimate ??
    story?.points ??
    0

  const labels =
    story?.labels ?? []

  const others = COLUMNS.filter(
    (item) => item.id !== column
  )

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {story?.title}
          </DialogTitle>

          <DialogDescription>
            {story?.id}

            {story?.kind ? (
              <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                {story.kind}
              </span>
            ) : null}
          </DialogDescription>
        </DialogHeader>


        <div className="flex flex-col gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Description
            </p>

            <p className="mt-1.5 text-sm leading-relaxed text-foreground">
              {story?.description ||
                'No description provided.'}
            </p>
          </div>


          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-semibold text-foreground">
              {estimate} pts
            </span>

            {labels.length > 0 ? (
              labels.map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                >
                  {label}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">
                No labels
              </span>
            )}
          </div>
        </div>


        <DialogFooter>
          <div className="flex flex-wrap items-center gap-2">
            {others.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onMove(
                    story?.id,
                    item.id
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
              >
                Move to {item.title}

                <ArrowRight
                  className="size-3.5"
                  aria-hidden="true"
                />
              </button>
            ))}

            <button
              type="button"
              onClick={() =>
                onDelete(story?.id)
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-destructive px-3.5 py-1.5 text-sm font-semibold text-destructive-foreground shadow-sm transition-colors hover:bg-destructive/90"
            >
              <Trash2
                className="size-3.5"
                aria-hidden="true"
              />

              Delete story
            </button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}