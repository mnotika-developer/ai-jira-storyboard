import { request } from './client'


/**
 * Persist a story move on the server.
 *
 * The board itself lives in localStorage, so this endpoint exists to give the
 * optimistic-move flow a real request to make — and a real failure to roll
 * back from (Week 3, Slide 16). It posts `{ id, to }` to /api/board/move and
 * resolves with the server's acknowledgement, throwing on any non-2xx.
 */
export async function saveMove(id, to) {
  const response = await request(
    '/api/board/move',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id, to }),
    }
  )

  return response.json()
}