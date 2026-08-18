import { Link } from 'react-router-dom'

import EmptyState from '@/components/EmptyState'


export function NotFound() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <main className="mx-auto flex min-h-svh max-w-7xl items-center justify-center px-4 py-12 sm:px-6">
        <EmptyState
          title="Page not found"
          description="The page you’re looking for doesn’t exist. It may have been moved or the URL is wrong."
          className="max-w-md"
          action={
            <Link
              to="/"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Back to the landing page
            </Link>
          }
        />
      </main>
    </div>
  )
}