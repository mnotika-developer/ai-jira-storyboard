import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { GenerationProgress } from './GenerationProgress'

const baseProps = {
  status: 'streaming',
  statusMessage: 'Breaking the idea down…',
  count: 3,
  titles: ['Sign in with Google — happy path'],
  text: '',
  onStop: vi.fn(),
  onStartOver: vi.fn(),
}

function renderProgress(props = {}) {
  return render(
    <MemoryRouter>
      <GenerationProgress {...baseProps} {...props} />
    </MemoryRouter>,
  )
}

describe('GenerationProgress UI behavior', () => {
  it('shows a spinner while streaming', () => {
    renderProgress()
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('shows a success tick after successful completion (not spinner)', () => {
    renderProgress({ status: 'done', statusMessage: 'All done' })
    expect(document.querySelector('.animate-spin')).not.toBeInTheDocument()
    expect(document.querySelector('.text-chart-2')).toBeInTheDocument()
  })

  it('shows a warning icon only for an actual error', () => {
    renderProgress({ status: 'error', statusMessage: 'Something went wrong' })
    expect(document.querySelector('.text-destructive')).toBeInTheDocument()
    expect(document.querySelector('.animate-spin')).not.toBeInTheDocument()
  })

  it('renders the status block for any non-idle status', () => {
    renderProgress({ status: 'done', statusMessage: 'All done' })
    expect(screen.getByText(/All done/i)).toBeInTheDocument()
  })

  it('displays the existing story count', () => {
    renderProgress()
    expect(screen.getByText('3 stories')).toBeInTheDocument()
  })

  it('marks the status message as aria-live polite', () => {
    renderProgress()
    expect(screen.getByText('Breaking the idea down…')).toHaveAttribute('aria-live', 'polite')
  })

  it('caps streaming progress at 95% using story count', () => {
    renderProgress({ count: 7, titles: [] })
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '95')
  })

  it('shows 100% on successful completion', () => {
    renderProgress({ status: 'done', statusMessage: 'All done', count: 7 })
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '100')
  })

  it('lists story titles as they arrive', () => {
    renderProgress({
      titles: ['A — happy path', 'Validate input', 'Handle failure'],
    })
    expect(screen.getByText('A — happy path')).toBeInTheDocument()
    expect(screen.getByText('Validate input')).toBeInTheDocument()
    expect(screen.getByText('Handle failure')).toBeInTheDocument()
  })

  it('shows a check icon next to each received title', () => {
    renderProgress({ titles: ['A — happy path'] })
    const check = screen.getByText('A — happy path').previousSibling
    expect(check).toHaveClass('text-chart-2')
  })

  it('shows only the last ~1200 characters of the raw feed', () => {
    const longText = 'x'.repeat(3000)
    renderProgress({ text: longText, titles: [] })
    expect(document.body.textContent).toContain('x'.repeat(1200))
    expect(document.body.textContent).not.toContain('x'.repeat(1800))
  })

  it('renders the raw feed in a scrollable container and auto-scrolls', () => {
    const { container } = renderProgress({ text: 'feed', titles: [] })
    const pre = container.querySelector('pre')
    expect(pre).toHaveClass('overflow-y-auto')
    expect(pre).toHaveClass('max-h-32')
  })

  it('shows the blinking caret only while streaming', () => {
    const { container } = renderProgress({ text: 'feed', titles: [] })
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('hides the caret once streaming is done', () => {
    const { container } = renderProgress({
      status: 'done',
      text: 'feed',
      titles: [],
    })
    expect(container.querySelector('.animate-pulse')).not.toBeInTheDocument()
  })

  it('shows the Stop button only while streaming', () => {
    renderProgress()
    expect(screen.getByRole('button', { name: /stop/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /open the board/i })).not.toBeInTheDocument()
  })

  it('shows Open the board and Start over on successful completion', () => {
    renderProgress({ status: 'done', statusMessage: 'All done' })
    expect(screen.getByRole('link', { name: /open the board/i })).toHaveAttribute('href', '/board')
    expect(screen.getByRole('button', { name: /start over/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /stop/i })).not.toBeInTheDocument()
  })
})
