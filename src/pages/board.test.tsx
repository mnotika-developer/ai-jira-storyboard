import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { BoardPage } from '@/pages/board'
import { StoryboardProvider } from '@/state/StoryboardProvider'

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

describe('BoardPage', () => {
  it('renders title, subtitle and columns', () => {
    renderBoard()
    expect(screen.getByText('Jira StoryBoard')).toBeInTheDocument()
    expect(screen.getByText('Tasks with their status across three column')).toBeInTheDocument()
    expect(screen.getByText('Todo')).toBeInTheDocument()
    expect(screen.getByText('InProgress')).toBeInTheDocument()
    expect(screen.getByText('Completed')).toBeInTheDocument()
  })

  it('renders search input and nav items', () => {
    renderBoard()
    expect(screen.getByPlaceholderText('Search task')).toBeInTheDocument()
    expect(screen.getByText('Board')).toBeInTheDocument()
    expect(screen.getByText('List')).toBeInTheDocument()
    expect(screen.getByText('History')).toBeInTheDocument()
  })
})