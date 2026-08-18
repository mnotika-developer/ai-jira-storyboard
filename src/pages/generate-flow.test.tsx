import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '@/App'
import { StoryboardProvider } from '@/state/StoryboardProvider'

function ndjsonResponse(messages: unknown[]) {
  const body = messages.map((m) => JSON.stringify(m)).join('\n') + '\n'
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(body))
      controller.close()
    },
  })
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'application/x-ndjson' },
  })
}

describe('Generate → redirect → board flow', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('newly generated story appears under Todo after redirect', async () => {
    const story = {
      id: 's-test-1',
      title: 'As a user I can sign in with Google',
      description: 'A generated story',
      estimate: 5,
      labels: ['frontend'],
      kind: 'story',
    }

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      ndjsonResponse([
        { type: 'status', message: 'Breaking down the idea…' },
        { type: 'story', story },
        { type: 'done', count: 1 },
      ]),
    ))

    render(
      <MemoryRouter initialEntries={['/']}>
        <StoryboardProvider>
          <App />
        </StoryboardProvider>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /Start generating/i }))
    fireEvent.change(screen.getByLabelText(/What should we build/i), {
      target: { value: 'Let users sign in with Google' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Generate stories/i }))

    await waitFor(
      () => {
        expect(screen.getByText('Jira StoryBoard')).toBeInTheDocument()
      },
      { timeout: 5000 },
    )

    await waitFor(() => {
      expect(
        screen.getByText('As a user I can sign in with Google'),
      ).toBeInTheDocument()
    })

    expect(screen.getByText('To Do')).toBeInTheDocument()
  })

  it('does not redirect back to /board when opening New idea after a completed generation', async () => {
    const story = {
      id: 's-test-1',
      title: 'As a user I can sign in with Google',
      description: 'A generated story',
      estimate: 5,
      labels: ['frontend'],
      kind: 'story',
    }

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      ndjsonResponse([
        { type: 'status', message: 'Breaking down the idea…' },
        { type: 'story', story },
        { type: 'done', count: 1 },
      ]),
    ))

    render(
      <MemoryRouter initialEntries={['/']}>
        <StoryboardProvider>
          <App />
        </StoryboardProvider>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /Start generating/i }))
    fireEvent.change(screen.getByLabelText(/What should we build/i), {
      target: { value: 'Let users sign in with Google' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Generate stories/i }))

    await waitFor(
      () => {
        expect(screen.getByText('Jira StoryBoard')).toBeInTheDocument()
      },
      { timeout: 5000 },
    )

    fireEvent.click(screen.getByRole('link', { name: /New idea/i }))

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Start generating/i }),
      ).toBeInTheDocument()
    })

    await new Promise((resolve) => setTimeout(resolve, 1200))

    expect(
      screen.getByRole('button', { name: /Start generating/i }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: /Clear board/i }),
    ).not.toBeInTheDocument()
  })
})