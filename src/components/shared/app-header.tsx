import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutGrid, Plus, Sparkles } from 'lucide-react'

import { cn } from '@/lib/utils'

import { useBoardState } from '@/state/StoryboardProvider'
import { ThemeToggle } from '@/components/shared/theme-toggle'
import { fetchHealth } from '@/api/health'


type Health = {
  ok?: boolean
  generator?: 'openrouter' | 'template' | string
  model?: string | null
} | null

type HealthState = 'checking' | 'offline' | Health


const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors',
    isActive
      ? 'bg-primary text-primary-foreground shadow-sm'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
  )


function GeneratorBadge({ health }: { health: HealthState }) {
  const payload =
    health !== null &&
    health !== 'checking' &&
    health !== 'offline'
      ? health
      : null

  const isOpenRouter =
    payload?.generator === 'openrouter'

  const isTemplate =
    payload?.generator === 'template'

  const label =
    isOpenRouter
      ? 'OpenRouter'
      : isTemplate
        ? 'Built-in'
        : 'Offline'

  const dot =
    isOpenRouter
      ? 'bg-chart-2'
      : isTemplate
        ? 'bg-chart-3'
        : 'bg-muted-foreground/40'

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground"
      title={
        isOpenRouter && payload?.model
          ? `OpenRouter · ${payload.model}`
          : undefined
      }
    >
      <span
        className={cn('size-2 rounded-full', dot)}
        aria-hidden="true"
      />

      {health === 'checking'
        ? 'Checking…'
        : label}
    </span>
  )
}


export function AppHeader() {
  const {
    total,
    points,
  } = useBoardState()

  const [
    health,
    setHealth,
  ] = useState<HealthState>('checking')


  useEffect(() => {
    let active = true

    fetchHealth().then((data) => {
      if (active) {
        setHealth(data ?? 'offline')
      }
    })

    return () => {
      active = false
    }
  }, [])


  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <NavLink
          to="/board"
          className="flex items-center gap-2.5"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary via-primary to-chart-2 text-primary-foreground shadow-sm">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>

          <span className="text-lg font-semibold tracking-tight text-foreground">
            Jira StoryBoard
          </span>
        </NavLink>


        <nav className="flex flex-wrap items-center gap-1">
          <NavLink
            to="/"
            end
            className={navLinkClass}
          >
            <Plus
              className="size-4"
              aria-hidden="true"
            />

            New idea
          </NavLink>

          <NavLink
            to="/board"
            className={navLinkClass}
          >
            <LayoutGrid
              className="size-4"
              aria-hidden="true"
            />

            Board
          </NavLink>
        </nav>


        <div className="ml-auto flex items-center gap-2">
          <span className="hidden rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground sm:inline-flex">
            {total} stories · {points} pts
          </span>

          <GeneratorBadge health={health} />

          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}