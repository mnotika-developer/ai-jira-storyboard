import {
  useState,
  type Ref,
} from 'react'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import {
  DndProvider,
  useDrag,
  useDrop,
} from 'react-dnd'

import { HTML5Backend } from 'react-dnd-html5-backend'

import {
  Plus,
  Search,
  Trash2,
} from 'lucide-react'

import { cn } from '@/lib/utils'

import { ThemeToggle } from '@/components/shared/theme-toggle'

import { useBoardState } from '@/state/StoryboardProvider'

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'


type ColumnKey =
  | 'Todo'
  | 'InProgress'
  | 'Completed'

type Accent =
  | 'steel'
  | 'mint'
  | 'yellow'
  | 'pink'


interface Story {
  id: string
  title: string
  column: ColumnKey
  points: number
  priority: string
  accent: Accent
}


const COLUMNS: ColumnKey[] = [
  'Todo',
  'InProgress',
  'Completed',
]


const columnColor: Record<
  ColumnKey,
  string
> = {
  Todo: 'bg-chart-4',
  InProgress: 'bg-chart-2',
  Completed: 'bg-chart-3',
}


const accentBar: Record<
  Accent,
  string
> = {
  steel: 'bg-chart-1',
  mint: 'bg-chart-2',
  yellow: 'bg-chart-3',
  pink: 'bg-chart-4',
}


interface DraggedStory {
  id: string
  from: ColumnKey
}


function StoryCard({
  story,
  column,
}: {
  story: Story
  column: ColumnKey
}) {
  const [
    { isDragging },
    drag,
  ] = useDrag<
    DraggedStory,
    unknown,
    {
      isDragging: boolean
    }
  >({
    type: 'story',

    item: {
      id: story.id,
      from: column,
    },

    collect: (monitor) => ({
      isDragging:
        monitor.isDragging(),
    }),
  })


  return (
    <div
      ref={
        drag as unknown as Ref<HTMLDivElement>
      }
      className={cn(
        'cursor-grab rounded-xl border border-border bg-card p-3 text-foreground shadow-sm transition-opacity active:cursor-grabbing',

        isDragging &&
          'opacity-40'
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-muted-foreground">
          {story.id}
        </span>

        <span className="text-xs text-muted-foreground">
          {story.points} pts
        </span>
      </div>

      <p className="mt-1.5 text-base font-medium leading-snug">
        {story.title}
      </p>

      <div className="mt-2 flex items-center gap-1">
        <span
          className={cn(
            'h-1.5 w-9 rounded-full',
            accentBar[story.accent]
          )}
          aria-hidden="true"
        />

        <span className="text-xs text-muted-foreground">
          {story.priority}
        </span>
      </div>
    </div>
  )
}


interface BoardColumnProps {
  title: ColumnKey

  color: string

  stories: Story[]

  onMove: (
    id: string,
    from: ColumnKey,
    to: ColumnKey
  ) => void

  onAdd: (
    column: ColumnKey,
    title: string,
    points: number,
    priority: string
  ) => void
}


function BoardColumn({
  title,
  color,
  stories,
  onMove,
  onAdd,
}: BoardColumnProps) {
  const [
    { isOver },
    drop,
  ] = useDrop<
    DraggedStory,
    unknown,
    {
      isOver: boolean
    }
  >({
    accept: 'story',

    drop: (item) => {
      if (item.from !== title) {
        onMove(
          item.id,
          item.from,
          title
        )
      }
    },

    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  })


  const [adding, setAdding] =
    useState(false)

  const [newTitle, setNewTitle] =
    useState('')

  const [newPoints, setNewPoints] =
    useState(3)

  const [newPriority, setNewPriority] =
    useState('Medium')


  const submitNewTask = () => {
    const trimmed =
      newTitle.trim()

    if (!trimmed) {
      return
    }

    onAdd(
      title,
      trimmed,
      newPoints,
      newPriority
    )

    setNewTitle('')

    setNewPoints(3)

    setNewPriority('Medium')

    setAdding(false)
  }


  return (
    <div
      ref={
        drop as unknown as Ref<HTMLDivElement>
      }
      className={cn(
        'flex min-h-[70vh] flex-1 flex-col gap-3 rounded-2xl border border-border bg-card/70 p-4 text-foreground transition-colors',

        isOver &&
          'bg-chart-3/15 ring-2 ring-chart-3'
      )}
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-lg font-semibold">
          <span
            className={cn(
              'size-3 rounded-full',
              color
            )}
            aria-hidden="true"
          />

          {title}
        </span>

        <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-semibold text-muted-foreground">
          {stories.length}
        </span>
      </div>


      {stories.map((story) => (
        <StoryCard
          key={story.id}
          story={story}
          column={title}
        />
      ))}


      {stories.length === 0 ? (
        <div className="grid flex-1 place-items-center rounded-xl border border-dashed border-border text-base text-muted-foreground/70">
          Drop a story here
        </div>
      ) : null}


      {adding ? (
        <form
          onSubmit={(event) => {
            event.preventDefault()

            submitNewTask()
          }}
          className="mt-auto rounded-xl border border-border bg-card p-3 shadow-sm"
        >
          <label
            htmlFor={`task-title-${title}`}
            className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Task title
          </label>

          <input
            id={`task-title-${title}`}
            autoFocus
            value={newTitle}
            onChange={(event) =>
              setNewTitle(
                event.target.value
              )
            }
            placeholder="e.g. Let users sign in with Google and manage their workspace members..."
            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
          />


          <div className="mt-2.5 flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="text-[10px] font-semibold uppercase tracking-wide">
                Pts
              </span>

              <input
                type="number"
                min={1}
                max={13}
                value={newPoints}
                onChange={(event) =>
                  setNewPoints(
                    Number(
                      event.target.value
                    )
                  )
                }
                className="w-14 rounded-lg border border-input bg-background px-2 py-1.5 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
              />
            </label>


            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="text-[10px] font-semibold uppercase tracking-wide">
                Priority
              </span>

              <select
                value={newPriority}
                onChange={(event) =>
                  setNewPriority(
                    event.target.value
                  )
                }
                className="rounded-lg border border-input bg-background px-2 py-1.5 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
              >
                <option value="High">
                  High
                </option>

                <option value="Medium">
                  Medium
                </option>

                <option value="Low">
                  Low
                </option>
              </select>
            </label>
          </div>


          <div className="mt-3 flex items-center gap-2">
            <button
              type="submit"
              disabled={!newTitle.trim()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus
                className="size-4"
                aria-hidden="true"
              />

              Add task
            </button>


            <button
              type="button"
              onClick={() =>
                setAdding(false)
              }
              className="inline-flex cursor-pointer items-center rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() =>
            setAdding(true)
          }
          className="mt-auto inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-dashed border-border bg-background/50 px-4 py-2 text-sm font-semibold text-muted-foreground shadow-sm transition-colors hover:border-primary hover:bg-muted hover:text-foreground"
        >
          <Plus
            className="size-4"
            aria-hidden="true"
          />

          Add task
        </button>
      )}
    </div>
  )
}


const badgeColumns: [
  ColumnKey,
  string
][] = [
  ['Todo', 'bg-chart-4'],
  ['InProgress', 'bg-chart-2'],
  ['Completed', 'bg-chart-3'],
]


export function BoardPage() {
  const navigate =
    useNavigate()

  const {
    board,
    dispatch,
    moveStory,
    counts,
    clearBoard,
  } = useBoardState()


  const [
    search,
    setSearch,
  ] = useState('')


  const columnToStateKey = (
    column: ColumnKey
  ) => {
    if (column === 'Todo') {
      return 'todo'
    }

    if (column === 'InProgress') {
      return 'doing'
    }

    return 'done'
  }


  const moveStoryTo = (
    id: string,
    from: ColumnKey,
    to: ColumnKey
  ) => {
    moveStory(
      id,
      columnToStateKey(from),
      columnToStateKey(to)
    )
  }


  const addStory = (
    column: ColumnKey,
    title: string,
    points: number,
    priority: string
  ) => {
    dispatch({
      type: 'addStory',

      column:
        columnToStateKey(column),

      story: {
        id: `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        column,
        points,
        priority,
        accent: 'steel',
      },
    })
  }


  const query =
    search
      .trim()
      .toLowerCase()


  const matchSearch = (
    title: string
  ) =>
    query
      ? title
          .toLowerCase()
          .includes(query)
      : true


  const countFor = (
    column: ColumnKey
  ) => {
    const key =
      columnToStateKey(column)

    return counts[key]
  }


  return (
    <div className="min-h-svh bg-background text-foreground">

      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">

          <NavigationMenu className="flex-initial">

            <NavigationMenuList className="gap-1">

              <NavigationMenuItem>

                <NavigationMenuLink
                  render={
                    <Link to="/board" />
                  }
                  className={cn(
                    navigationMenuTriggerStyle(),
                    'border border-border bg-primary font-semibold text-primary-foreground shadow-sm hover:bg-primary/90'
                  )}
                >
                  Board
                </NavigationMenuLink>

              </NavigationMenuItem>


              <NavigationMenuItem>

                <NavigationMenuLink
                  href="#list"
                  className={
                    navigationMenuTriggerStyle()
                  }
                >
                  List
                </NavigationMenuLink>

              </NavigationMenuItem>


              <NavigationMenuItem>

                <NavigationMenuLink
                  href="#history"
                  className={
                    navigationMenuTriggerStyle()
                  }
                >
                  History
                </NavigationMenuLink>

              </NavigationMenuItem>

            </NavigationMenuList>

          </NavigationMenu>


          <div className="flex flex-wrap items-center gap-2">

            {badgeColumns.map(
              ([label, color]) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold"
                >
                  <span
                    className={cn(
                      'size-2 rounded-full',
                      color
                    )}
                    aria-hidden="true"
                  />

                  {label} · {countFor(label)}
                </span>
              )
            )}

          </div>


          <div className="ml-auto flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5">

            <Search
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search task"
              className="w-44 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground sm:w-56"
            />

          </div>


          <ThemeToggle />

        </div>

      </header>


      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

        <div className="flex flex-wrap items-center gap-4">

          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={() =>
                navigate('/')
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              <Plus
                className="size-4"
                aria-hidden="true"
              />

              New idea
            </button>


            <button
              type="button"
              onClick={clearBoard}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold shadow-sm transition-colors hover:bg-muted"
            >
              <Trash2
                className="size-4"
                aria-hidden="true"
              />

              Clear board
            </button>

          </div>


          <div className="min-w-0">

            <h1 className="truncate text-3xl font-bold tracking-tight sm:text-4xl">
              Jira StoryBoard
            </h1>

            <p className="mt-1 text-base text-muted-foreground">
              Tasks with their status across three column
            </p>

          </div>

        </div>


        <DndProvider
          backend={HTML5Backend}
        >

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">

            {COLUMNS.map(
              (column) => (
                <BoardColumn
                  key={column}

                  title={column}

                  color={
                    columnColor[column]
                  }

                  stories={
                    board[
                      columnToStateKey(
                        column
                      )
                    ].filter((story) =>
                      matchSearch(
                        story.title
                      )
                    )
                  }

                  onMove={
                    moveStoryTo
                  }

                  onAdd={
                    addStory
                  }
                />

              )
            )}

          </div>

        </DndProvider>

      </main>

    </div>
  )
}