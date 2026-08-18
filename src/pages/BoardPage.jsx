import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { LayoutGrid, List, Plus, Search, Trash2, X } from 'lucide-react'

import { useBoardState } from '@/state/StoryboardProvider'

import { useDebounce } from '@/hooks/useDebounce'

import ErrorBoundary from '@/components/ErrorBoundary'
import EmptyState from '@/components/EmptyState'
import { AppHeader } from '@/components/shared/app-header'

import Board from '@/features/board/Board'
import { StoryDialog } from '@/features/board/StoryDialog'
import { StreamBanner } from '@/features/board/StreamBanner'

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

import { COLUMNS } from '@/features/board/boardReducer'


const columnTitle = (id) =>
  COLUMNS.find((column) => column.id === id)?.title


function BoardKanban({ board, onOpenStory, onMove }) {
  return (
    <Board
      board={board}
      onOpenStory={onOpenStory}
      onMove={onMove}
    >
      <ErrorBoundary>
        <Board.Column id="todo" />
      </ErrorBoundary>

      <ErrorBoundary>
        <Board.Column id="doing" />
      </ErrorBoundary>

      <ErrorBoundary>
        <Board.Column id="done" />
      </ErrorBoundary>
    </Board>
  )
}


function ListTable({ stories, onOpenStory }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-3">
              ID
            </th>
            <th className="px-4 py-3">
              Title
            </th>
            <th className="px-4 py-3">
              Column
            </th>
            <th className="px-4 py-3">
              Estimate
            </th>
            <th className="px-4 py-3">
              Labels
            </th>
          </tr>
        </thead>

        <tbody>
          {stories.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-10"
              >
                <EmptyState
                  title="No stories yet"
                  description="Generate some on the landing page."
                  className="border-0 bg-transparent"
                />
              </td>
            </tr>
          ) : (
            stories.map((story) => (
              <tr
                key={story.id}
                onClick={() =>
                  onOpenStory(story)
                }
                className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50"
              >
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {story.id}
                </td>

                <td className="px-4 py-3 font-medium text-foreground">
                  {story.title}
                </td>

                <td className="px-4 py-3 text-muted-foreground">
                  {columnTitle(story.column) ?? story.column}
                </td>

                <td className="px-4 py-3 text-muted-foreground">
                  {story.estimate ?? story.points ?? 0} pts
                </td>

                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {(story.labels ?? []).map((label) => (
                      <span
                        key={label}
                        className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}


function HistoryList({ history, onRunAgain }) {
  if (history.length === 0) {
    return (
      <EmptyState
        title="No past ideas yet"
        description="Every idea you generate will show up here."
      />
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {history.map((entry, index) => (
        <li
          key={`${entry.at}-${index}`}
          className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {entry.idea}
            </p>

            <p className="mt-0.5 text-xs text-muted-foreground">
              {entry.count}{' '}
              {entry.count === 1
                ? 'story'
                : 'stories'}{' '}
              ·{' '}
              {new Date(entry.at).toLocaleString()}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onRunAgain(entry.idea)
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            <Plus
              className="size-3.5"
              aria-hidden="true"
            />

            Run again
          </button>
        </li>
      ))}
    </ul>
  )
}


export function BoardPage() {
  const {
    board,
    dispatch,
    moveStory,
    clearBoard,
    history,
  } = useBoardState()

  const [
    openStory,
    setOpenStory,
  ] = useState(null)

  const [
    search,
    setSearch,
  ] = useState('')

  const debouncedSearch =
    useDebounce(search, 300)


  const findColumn = (id) => {
    if (board.todo.some((story) => story.id === id)) {
      return 'todo'
    }

    if (board.doing.some((story) => story.id === id)) {
      return 'doing'
    }

    return 'done'
  }


  const allStories = [
    ...board.todo,
    ...board.doing,
    ...board.done,
  ]


  const visibleBoard = useMemo(() => {
    const query =
      debouncedSearch
        .trim()
        .toLowerCase()

    if (!query) {
      return board
    }

    const matches = (story) =>
      [
        story.title,
        story.description,
        ...(story.labels ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query)

    return {
      todo: board.todo.filter(matches),
      doing: board.doing.filter(matches),
      done: board.done.filter(matches),
    }
  }, [board, debouncedSearch])

  const visibleStories = [
    ...visibleBoard.todo,
    ...visibleBoard.doing,
    ...visibleBoard.done,
  ]

  const isSearching =
    debouncedSearch
      .trim()
      .length > 0

  const hasNoMatches =
    isSearching &&
    visibleStories.length === 0


  const handleOpenStory = (story) => {
    setOpenStory({
      story,
      column: findColumn(story.id),
    })
  }


  const handleMoveFromDialog = (id, to) => {
    const from = findColumn(id)

    if (from && from !== to) {
      moveStory(id, from, to)
    }

    setOpenStory(null)
  }


  const handleDelete = (id) => {
    dispatch({
      type: 'removeStory',
      id,
    })

    setOpenStory(null)
  }


  const handleRunAgain = (idea) => {
    // Re-running starts from the landing page, where the composer lives.
    window.location.assign('/')
  }


  return (
    <div className="min-h-svh bg-background text-foreground">

      <AppHeader />


      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <StreamBanner />

        <Tabs defaultValue="board">
          <TabsList>
            <TabsTrigger value="board">
              <LayoutGrid
                className="size-4"
                aria-hidden="true"
              />

              Board
            </TabsTrigger>

            <TabsTrigger value="list">
              <List
                className="size-4"
                aria-hidden="true"
              />

              List
            </TabsTrigger>

            <TabsTrigger value="history">
              History
            </TabsTrigger>
          </TabsList>


          <TabsContent value="board" className="pt-2">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 shadow-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30 sm:max-w-xs">
                <Search
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  placeholder="Search stories…"
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />

                {search ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSearch('')
                    }
                    aria-label="Clear search text"
                    className="inline-flex cursor-pointer items-center rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X
                      className="size-4"
                      aria-hidden="true"
                    />
                  </button>
                ) : null}
              </label>

              {isSearching ? (
                <p
                  className="text-sm text-muted-foreground"
                  aria-live="polite"
                >
                  {`${visibleStories.length} of ${allStories.length} stories match`}
                </p>
              ) : null}

              <button
                type="button"
                onClick={clearBoard}
                className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
              >
                <Trash2
                  className="size-4"
                  aria-hidden="true"
                />

                Clear board
              </button>
            </div>


            {hasNoMatches ? (
              <EmptyState
                title="No stories match"
                description={`Nothing matches “${debouncedSearch.trim()}”.`}
                className="min-h-[70vh]"
                action={
                  <button
                    type="button"
                    onClick={() =>
                      setSearch('')
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
                  >
                    Clear search
                  </button>
                }
              />
            ) : !isSearching && allStories.length === 0 ? (
              <EmptyState
                title="Your board is empty"
                description="Generate stories from an idea to fill it."
                className="min-h-[70vh]"
                action={
                  <Link
                    to="/"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                  >
                    Generate stories
                  </Link>
                }
              />
            ) : (
              <BoardKanban
                board={visibleBoard}
                onOpenStory={handleOpenStory}
                onMove={moveStory}
              />
            )}
          </TabsContent>


          <TabsContent value="list" className="pt-2">
            <ListTable
              stories={allStories}
              onOpenStory={handleOpenStory}
            />
          </TabsContent>


          <TabsContent value="history" className="pt-2">
            <HistoryList
              history={history}
              onRunAgain={handleRunAgain}
            />
          </TabsContent>
        </Tabs>
      </main>


      <StoryDialog
        story={openStory?.story ?? null}
        column={openStory?.column ?? null}
        open={Boolean(openStory)}
        onOpenChange={(openValue) => {
          if (!openValue) {
            setOpenStory(null)
          }
        }}
        onMove={handleMoveFromDialog}
        onDelete={handleDelete}
      />
    </div>
  )
}