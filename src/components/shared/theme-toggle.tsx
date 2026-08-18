import { useEffect } from 'react'
import { Moon, Sun } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useLocalStorage } from '@/state/useLocalStorage'

const THEME_KEY = 'theme'

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useLocalStorage(THEME_KEY, 'dark') as [
    'dark' | 'light',
    (value: 'dark' | 'light') => void,
  ]

  const dark = theme === 'dark'

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
  }, [dark])

  return (
    <button
      type="button"
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className={cn(
        'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-muted',
        className,
      )}
    >
      {dark ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
    </button>
  )
}