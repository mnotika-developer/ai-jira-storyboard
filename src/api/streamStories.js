import { request } from './client'


/**
 * POST /api/stories and fan each newline-delimited JSON message out to
 * `onMessage`. Returns a promise that resolves when the stream closes.
 *
 * The server responds with NDJSON (see server/protocol.js):
 *
 *   {"type":"status","message":"Breaking down the idea…"}
 *   {"type":"token","text":"As a user I want "}
 *   {"type":"story","story":{ id, title, description, estimate, labels, kind }}
 *   {"type":"done","count":6}
 *
 * `request` throws a friendly Error when `res.ok` is false.
 */
export async function streamStories(
  idea,
  { onMessage, signal }
) {
  const response =
    await request(
      '/api/stories',
      {
        method: 'POST',
        headers: {
          'Content-Type':
            'application/json',
        },
        body: JSON.stringify({ idea }),
        signal,
      }
    )

  const reader =
    response.body.getReader()

  const decoder =
    new TextDecoder()

  let buffer = ''


  while (true) {
    const { value, done } =
      await reader.read()

    if (done) {
      break
    }

    // `{ stream: true }` decodes incrementally so a multi-byte UTF-8
    // character that is split across two chunks stays intact.
    buffer +=
      decoder.decode(
        value,
        { stream: true }
      )

    // ─ Why we buffer instead of `JSON.parse(chunk)`:
    // A single network chunk can hold many complete lines, half a line,
    // or no line at all — chunk boundaries never line up with the "\n"
    // separators. Parsing the raw chunk would (a) throw on a partial line
    // that happens to arrive cut in half, and (b) silently drop every
    // complete line that follows the first one. Splitting on "\n" and
    // popping the trailing (possibly incomplete) piece back into the
    // buffer is the only way to reassemble whole NDJSON records from an
    // arbitrary byte stream.
    const lines =
      buffer.split('\n')

    buffer = lines.pop()

    for (const line of lines) {
      if (line.trim()) {
        onMessage(
          JSON.parse(line)
        )
      }
    }
  }


  // Flush the decoder and any final line that never ended with "\n".
  buffer +=
    decoder.decode()

  if (buffer.trim()) {
    try {
      onMessage(
        JSON.parse(buffer)
      )
    } catch {
      // Stream ended mid-line — nothing left to read
    }
  }
}