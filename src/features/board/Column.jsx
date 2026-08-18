import { useDroppable } from '@dnd-kit/core'

import { COLUMNS } from './boardReducer'

import EmptyState from '@/components/EmptyState'

import {
  useBoardContext,
} from './Board'

import StoryCard from './StoryCard'


export default function Column({ id }) {
  const {
    board,
    onOpenStory,
    onMove,
  } = useBoardContext()

  const {
    setNodeRef,
    isOver,
  } = useDroppable({ id })

  const config =
    COLUMNS.find(
      (column) =>
        column.id === id
    )

  const stories =
    board?.[id] ?? []

  const index =
    COLUMNS.findIndex(
      (column) =>
        column.id === id
    )

  const previous =
    COLUMNS[index - 1]

  const next =
    COLUMNS[index + 1]

  const canMoveLeft =
    Boolean(previous && onMove)

  const canMoveRight =
    Boolean(next && onMove)


  return (
    <section
      ref={setNodeRef}
      className={
        `flex min-h-[70vh] flex-1 flex-col gap-3 rounded-2xl border p-4 text-foreground transition-colors ${
          isOver
            ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
            : 'border-border bg-card/70'
        }`
      }
    >
      <header className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-lg font-semibold">
          <span
            className="size-3 rounded-full"
            style={{
              backgroundColor:
                config?.accent,
            }}
            aria-hidden="true"
          />

          {config?.title}
        </span>

        <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-semibold text-muted-foreground">
          {stories.length}
        </span>
      </header>


      {stories.map((story) => (
        <StoryCard
          key={story.id}

          story={story}

          onOpen={onOpenStory}

          onMoveLeft={
            canMoveLeft
              ? (item) =>
                  onMove(
                    item.id,
                    id,
                    previous.id
                  )
              : undefined
          }

          onMoveRight={
            canMoveRight
              ? (item) =>
                  onMove(
                    item.id,
                    id,
                    next.id
                  )
              : undefined
          }

          canMoveLeft={canMoveLeft}

          canMoveRight={canMoveRight}
        />
      ))}


      {stories.length === 0 ? (
        <EmptyState
          title="No stories yet"
          className="flex-1 p-4"
        />
      ) : null}
    </section>
  )
}