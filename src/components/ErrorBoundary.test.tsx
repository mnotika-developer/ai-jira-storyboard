import { describe, expect, it, vi, beforeEach } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { BoardPage } from '@/pages/BoardPage'
import { StoryboardProvider } from '@/state/StoryboardProvider'

import ErrorBoundary from '@/components/ErrorBoundary'

// =============================================================================
//  REMINDER: DELETE THIS FILE AFTER RUNNING IT.
//
//  This is a DEMO test that proves each board column has its own ErrorBoundary.
//  It mocks StoryCard so that a card whose title is exactly "boom" throws while
//  rendering — the ONLY way to make a real render-time crash on demand. That
//  mock is not something you want in the real suite, so delete this file once
//  you've seen it pass (or inspected the failure on purpose).
// =============================================================================

vi.mock('@/features/board/StoryCard', async (importOriginal) => {
  const Actual = await importOriginal<typeof import('@/features/board/StoryCard')>()

  const RealStoryCard = Actual.default

  return {
    default: (props: ComponentProps<typeof RealStoryCard>) => {
      if (props.story?.title === 'boom') {
        throw new Error('boom card exploded')
      }

      return (
        <RealStoryCard {...props} />
      )
    },
  }
})

const STORAGE_KEY = 'jira.board.v1'

const seedBoard = {
  todo: [
    {
      id: 'S-1',
      title: 'Sign in with Google',
      points: 5,
    },
  ],
  doing: [
    {
      id: 'S-2',
      title: 'boom',
      points: 3,
    },
  ],
  done: [
    {
      id: 'S-3',
      title: 'Export CSV',
      points: 2,
    },
  ],
}

function renderBoard() {
  return render(
    <MemoryRouter initialEntries={['/board']}>
      <StoryboardProvider>
        <Routes>
          <Route path="/board" element={<BoardPage />} />
        </Routes>
      </StoryboardProvider>
    </MemoryRouter>,
  )
}

describe('ErrorBoundary', () => {
  it('catches a render error and the "Try again" button resets it', () => {
    let shouldThrow = true

    function Flaky() {
      if (shouldThrow) {
        throw new Error('flaky')
      }

      return <div>recovered</div>
    }

    render(
      <ErrorBoundary>
        <Flaky />
      </ErrorBoundary>
    )

    expect(
      screen.getByText('Something went wrong in this column.')
    ).toBeInTheDocument()

    shouldThrow = false

    fireEvent.click(
      screen.getByRole('button', { name: 'Try again' })
    )

    expect(screen.getByText('recovered')).toBeInTheDocument()
  })
})

describe('BoardPage error isolation (boom card)', () => {
  beforeEach(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(seedBoard)
    )
  })

  it('shows a fallback only in the column that contains the "boom" card', async () => {
    renderBoard()

    // Only ONE boundary should trip — the "doing" column holding "boom".
    await waitFor(() => {
      expect(
        screen.getByText('Something went wrong in this column.')
      ).toBeInTheDocument()
    })

    expect(
      screen.queryByText('Something went wrong in this column.')
    ).toBeInTheDocument()

    // The other two columns still render their cards.
    expect(screen.getByText('Sign in with Google')).toBeInTheDocument()
    expect(screen.getByText('Export CSV')).toBeInTheDocument()
  })
})