import {
  ChevronLeft,
  ChevronRight,
  GripVertical,
} from 'lucide-react'

import {
  useDraggable,
} from '@dnd-kit/core'


export default function StoryCard({
  story,
  onOpen,
  onMoveLeft,
  onMoveRight,
  canMoveLeft = false,
  canMoveRight = false,
}) {
  const estimate =
    story.estimate ??
    story.points ??
    0

  const labels =
    story.labels ?? []

  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useDraggable({
    id: story.id,
  })


  return (
    <article
      ref={setNodeRef}
      onClick={() =>
        onOpen?.(story)
      }
      className={`rounded-xl border border-border bg-card p-3 text-foreground shadow-sm transition-opacity hover:opacity-90 ${
        isDragging
          ? 'opacity-40'
          : 'cursor-pointer'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-muted-foreground">
          {story.id}
        </span>

        <span className="inline-flex items-center gap-1">
          {story.kind ? (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {story.kind}
            </span>
          ) : null}

          <button
            type="button"
            aria-label="Drag story"
            {...attributes}
            {...listeners}
            onClick={(event) =>
              event.stopPropagation()
            }
            className="inline-flex size-6 cursor-grab items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:cursor-grabbing"
          >
            <GripVertical
              className="size-4"
              aria-hidden="true"
            />
          </button>
        </span>
      </div>


      <h3 className="mt-1.5 text-base font-medium leading-snug">
        {story.title}
      </h3>


      {story.description ? (
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {story.description}
        </p>
      ) : null}


      {labels.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {labels.map((label) => (
            <span
              key={label}
              className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {label}
            </span>
          ))}
        </div>
      ) : null}


      <div className="mt-2.5 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {estimate} pts
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canMoveLeft}
            onClick={(event) => {
              event.stopPropagation()

              onMoveLeft?.(story)
            }}
            aria-label="Move left"
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft
              className="size-4"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            disabled={!canMoveRight}
            onClick={(event) => {
              event.stopPropagation()

              onMoveRight?.(story)
            }}
            aria-label="Move right"
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight
              className="size-4"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  )
}