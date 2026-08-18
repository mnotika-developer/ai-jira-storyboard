// ─────────────────────────────────────────────────────────────────────────────
//  THE STREAMING PROTOCOL  (Week 3, Slides 12–14)
//
//  One JSON object per line, newline-terminated — "NDJSON". Not SSE, because we
//  POST a body and want plain fetch + ReadableStream on the client.
//
//    {"type":"status","message":"Breaking down the idea…"}
//    {"type":"token","text":"As a user I want "}
//    {"type":"story","story":{ id, title, description, estimate, labels, kind }}
//    {"type":"done","count":6}
//    {"type":"error","message":"…"}
//
//  `token` messages drive the live "generating" panel. `story` messages are
//  finished objects the board can render. Both flow down the same stream.
//
//  This module is shared by the local Express server AND the Vercel function,
//  because `res` has the same write/end shape in both.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Put a response into streaming mode and hand back an emitter.
 *
 * The headers matter as much as the code: `no-transform` asks proxies not to
 * buffer or gzip us, and `X-Accel-Buffering: no` tells nginx specifically to
 * pass chunks straight through. Get these wrong and everything arrives at once
 * — which looks exactly like a broken frontend.
 */
export function openStream(res) {
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  let closed = false;

  return {
    emit(message) {
      if (closed) return;
      res.write(`${JSON.stringify(message)}\n`);
    },
    close() {
      if (closed) return;
      closed = true;
      res.end();
    },
  };
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Turn whatever the model (or template) produced into the shape the board expects. */
export function toStory(raw, index = 0) {
  const title = String(raw?.title ?? "").trim();
  if (!title) return null;

  const estimate = Number(raw?.estimate);
  const labels = Array.isArray(raw?.labels) ? raw.labels.slice(0, 4).map(String) : [];

  return {
    id: `s-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    title: title.slice(0, 120),
    description: String(raw?.description ?? "").trim().slice(0, 600),
    estimate: Number.isFinite(estimate) ? Math.min(13, Math.max(1, Math.round(estimate))) : 3,
    labels,
    kind: ["story", "task", "bug", "chore"].includes(raw?.kind) ? raw.kind : "story",
  };
}
