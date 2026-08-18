import { useState, type FormEvent } from 'react'

import { ArrowRight, LayoutGrid, Sparkles, WandSparkles, Zap } from 'lucide-react'

import { GenerationProgress } from '@/features/generate/GenerationProgress'

interface StreamView {
  status: string
  statusMessage: string
  count: number
  titles: string[]
  text: string
  onStop: () => void
  onStartOver: () => void
}

interface HeroProps {
  storiesOnBoard?: number
  onGenerate?: (requirement: string) => void
  stream?: StreamView | null
}

const highlights = [
  { label: 'AI generated stories', color: 'bg-chart-4' },
  { label: 'Auto prioritized backlog', color: 'bg-chart-2' },
  { label: 'Estimate in one click', color: 'bg-chart-3' },
]

const board: {
  status: string
  dot: string
  count: number
  stories: { title: string; tag: string; accent: string }[]
}[] = [
  {
    status: 'To Do',
    dot: 'bg-chart-4',
    count: 3,
    stories: [
      { title: 'Landing page hero section', tag: 'S-01', accent: 'bg-chart-4' },
      { title: 'Idea-to-story prompt flow', tag: 'S-02', accent: 'bg-chart-2' },
      { title: 'Board theme switcher', tag: 'S-03', accent: 'bg-chart-3' },
    ],
  },
  {
    status: 'In Progress',
    dot: 'bg-chart-2',
    count: 2,
    stories: [
      { title: 'Navigation menu shell', tag: 'S-04', accent: 'bg-chart-2' },
      { title: 'Story auto-estimation', tag: 'S-05', accent: 'bg-chart-3' },
    ],
  },
  {
    status: 'Done',
    dot: 'bg-chart-3',
    count: 1,
    stories: [{ title: 'Project scaffold', tag: 'S-06', accent: 'bg-chart-4' }],
  },
]

export function Hero({ storiesOnBoard = 0, onGenerate, stream }: HeroProps) {
  const [composerOpen, setComposerOpen] = useState(false)
  const [requirement, setRequirement] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = requirement.trim()
    if (!trimmed) return
    onGenerate?.(trimmed)
    setRequirement('')
    setComposerOpen(false)
  }

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-chart-2/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-8 -right-24 size-80 rounded-full bg-chart-3/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 size-96 -translate-x-1/2 rounded-full bg-chart-4/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card/80 p-8 shadow-2xl backdrop-blur sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-chart-2/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-chart-3/15 blur-3xl"
          />

          <div className="relative mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              AI-Powered Storyboard
            </span>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Turn prompts into{' '}
              <span className="text-primary">sprint-ready</span> stories.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
              Describe a feature once and let AI draft, estimate, and prioritize your Jira
              stories straight onto the board.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setComposerOpen((open) => !open)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                <WandSparkles className="size-4" aria-hidden="true" />
                {composerOpen ? 'Close' : 'Start generating'}
                {composerOpen ? null : <ArrowRight className="size-4" aria-hidden="true" />}
              </button>
              <a
                href="#"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-6 py-3 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
              >
                <LayoutGrid className="size-4" aria-hidden="true" />
                View the board · {storiesOnBoard} on the board
              </a>
            </div>

            {composerOpen ? (
              <form
                onSubmit={handleSubmit}
                className="mx-auto mt-6 flex max-w-2xl gap-3 rounded-2xl border border-border bg-card/90 p-4 text-left shadow-lg backdrop-blur"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-primary"
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <label
                    htmlFor="requirement"
                    className="block text-sm font-semibold text-foreground"
                  >
                    What should we build?
                  </label>
                  <textarea
                    id="requirement"
                    value={requirement}
                    onChange={(event) => setRequirement(event.target.value)}
                    placeholder="e.g. Let users sign in with Google and manage their workspace members..."
                    rows={3}
                    className="mt-2 w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!requirement.trim()}
                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className="size-4" aria-hidden="true" />
                    Generate stories
                  </button>
                </div>
              </form>
            ) : null}

            {stream && stream.status !== 'idle' ? (
              <GenerationProgress
                status={stream.status}
                statusMessage={stream.statusMessage}
                count={stream.count}
                titles={stream.titles}
                text={stream.text}
                onStop={stream.onStop}
                onStartOver={stream.onStartOver}
              />
            ) : (
              <ul className="mt-10 flex flex-wrap items-center justify-center gap-2">
                {highlights.map((item) => (
                  <li
                    key={item.label}
                    className="inline-flex items-center gap-2 rounded-full bg-muted/60 px-3 py-1.5 text-xs font-medium text-muted-foreground"
                  >
                    <span
                      className={`size-2 rounded-full ${item.color}`}
                      aria-hidden="true"
                    />
                    {item.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-5xl">
          <div className="overflow-hidden rounded-2xl border border-border bg-card/70 shadow-lg backdrop-blur">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-lg bg-secondary text-primary">
                  <Zap className="size-4" aria-hidden="true" />
                </span>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">Product backlog</p>
                  <p className="text-xs text-muted-foreground">
                    {storiesOnBoard} stories on the board
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 animate-pulse rounded-full bg-chart-2" aria-hidden="true" />
                Live
              </span>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-3">
              {board.map((column) => (
                <div
                  key={column.status}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background/60 p-3"
                >
                  <div className="flex items-center justify-between px-1">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <span
                        className={`size-2 rounded-full ${column.dot}`}
                        aria-hidden="true"
                      />
                      {column.status}
                    </span>
                    <span className="text-xs text-muted-foreground">{column.count}</span>
                  </div>
                  {column.stories.map((story) => (
                    <div
                      key={story.tag}
                      className="rounded-lg border border-border bg-card p-3 text-left shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold tracking-wide ${story.accent === 'bg-chart-3' ? 'text-chart-2' : story.accent === 'bg-chart-2' ? 'text-chart-1' : 'text-chart-4'}`}
                        >
                          {story.tag}
                        </span>
                        <span className="text-[10px] text-muted-foreground">3 pts</span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium leading-snug text-foreground">
                        {story.title}
                      </p>
                      <div className="mt-2 flex items-center gap-1">
                        <span
                          className={`h-1 w-8 rounded-full ${story.accent}`}
                          aria-hidden="true"
                        />
                        <span className="text-[10px] text-muted-foreground">High</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}