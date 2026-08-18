import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { BoardPage } from '@/pages/BoardPage'
import { StoryboardProvider } from '@/state/StoryboardProvider'

const STORAGE_KEY = 'jira.board.v1'

const seedBoard = {
  todo: [
    {
      id: 'S-1',
      title: 'Sign in with Google',
      description: 'Let users authenticate using their Google account.',
      labels: ['auth'],
      points: 5,
    },
    {
      id: 'S-2',
      title: 'Dark mode',
      description: 'Support a dark theme across the app.',
      labels: ['ui'],
      points: 3,
    },
  ],
  doing: [
    {
      id: 'S-3',
      title: 'Share board',
      description: 'Allow team members to view the same board.',
      labels: ['collab'],
      points: 8,
    },
  ],
  done: [
    {
      id: 'S-4',
      title: 'Export CSV',
      description: 'Download the board as a CSV file.',
      labels: ['export'],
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

function searchFor(value: string) {
  fireEvent.change(
    screen.getByPlaceholderText('Search stories…'),
    { target: { value } }
  )
}

async function waitForFiltered() {
  await waitFor(() => {
    expect(
      screen.getByText(/stories match/)
    ).toBeInTheDocument()
  })
}

describe('BoardPage search', () => {
  beforeEach(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(seedBoard)
    )
  })

  it('renders a search input on the board page', () => {
    renderBoard()

    expect(
      screen.getByPlaceholderText('Search stories…')
    ).toBeInTheDocument()
  })

  it('filters cards across all three columns by title', async () => {
    renderBoard()

    searchFor('sign in')
    await waitForFiltered()

    expect(
      screen.getByText('Sign in with Google')
    ).toBeInTheDocument()

    expect(screen.queryByText('Dark mode')).not.toBeInTheDocument()
    expect(screen.queryByText('Share board')).not.toBeInTheDocument()
    expect(screen.queryByText('Export CSV')).not.toBeInTheDocument()
  })

  it('matches descriptions case-insensitively', async () => {
    renderBoard()

    searchFor('AUTHENTICATE')
    await waitForFiltered()

    expect(
      screen.getByText('Sign in with Google')
    ).toBeInTheDocument()

    expect(screen.queryByText('Dark mode')).not.toBeInTheDocument()
  })

  it('matches labels', async () => {
    renderBoard()

    searchFor('export')
    await waitForFiltered()

    expect(
      screen.getByText('Export CSV')
    ).toBeInTheDocument()

    expect(screen.queryByText('Sign in with Google')).not.toBeInTheDocument()
  })

  it('shows a "N of M stories match" summary', async () => {
    renderBoard()

    searchFor('google')
    await waitFor(() => {
      expect(
        screen.getByText('1 of 4 stories match')
      ).toBeInTheDocument()
    })
  })

  it('shows a no-matches empty state with a clear-search button', async () => {
    renderBoard()

    searchFor('nonexistent')

    await waitFor(() => {
      expect(
        screen.getByText(/No stories match/)
      ).toBeInTheDocument()
    })

    expect(
      screen.getByRole('button', { name: 'Clear search' })
    ).toBeInTheDocument()
  })

  it('restores the full board when the search is cleared', async () => {
    renderBoard()

    searchFor('nonexistent')

    await waitFor(() => {
      expect(
        screen.getByText(/No stories match/)
      ).toBeInTheDocument()
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Clear search' })
    )

    await waitFor(() => {
      expect(screen.getByText('Sign in with Google')).toBeInTheDocument()
    })

    expect(screen.getByText('Export CSV')).toBeInTheDocument()
  })
})