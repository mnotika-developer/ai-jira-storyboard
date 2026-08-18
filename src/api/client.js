const BASE_URL =
  import.meta.env.VITE_API_URL ?? ''


async function readErrorMessage(
  response
) {
  try {
    const body =
      await response.json()

    const message =
      body?.message ??
      body?.error ??
      ''

    if (message) {
      return message
    }
  } catch {
    // Not JSON — fall through to the text fallback
  }

  try {
    const text =
      await response.text()

    if (text.trim()) {
      return text.trim().slice(0, 200)
    }
  } catch {
    // No readable body — nothing useful to say
  }

  return ''
}


export async function request(
  path,
  options = {}
) {
  const response =
    await fetch(
      `${BASE_URL}${path}`,
      options
    )

  if (!response.ok) {
    const detail =
      await readErrorMessage(
        response
      )

    const summary =
      response.statusText ||
      `HTTP ${response.status}`

    throw new Error(
      detail
        ? `${summary}: ${detail}`
        : summary
    )
  }

  return response
}