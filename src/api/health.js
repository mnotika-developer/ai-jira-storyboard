import { request } from './client'


/**
 * Fetch the generator health badge data from /api/health.
 *
 * Resolves to the health payload ({ ok, generator, model, moveFailureRate })
 * or null when the server is unreachable — a badge that can't load should be a
 * quiet "offline" state, never a crash.
 */
export async function fetchHealth() {
  try {
    const response =
      await request('/api/health')

    return await response.json()
  } catch {
    return null
  }
}