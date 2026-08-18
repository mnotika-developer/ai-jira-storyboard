import { Sparkles } from 'lucide-react'

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'
import { ThemeToggle } from '@/components/shared/theme-toggle'

interface NavbarProps {
  storiesOnBoard?: number
}

export function Navbar({ storiesOnBoard = 0 }: NavbarProps) {
  return (
    <header className="supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#" className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary via-primary to-chart-2 text-primary-foreground shadow-sm">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-foreground">
            AI jira board
          </span>
        </a>

        <NavigationMenu className="flex-initial">
          <NavigationMenuList className="justify-end">
            <NavigationMenuItem>
              <span className="flex h-9 items-center gap-2 rounded-full border border-primary/20 bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm">
                <span className="size-2 rounded-full bg-chart-2" aria-hidden="true" />
                {storiesOnBoard} on the board
              </span>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <ThemeToggle />
      </div>
    </header>
  )
}