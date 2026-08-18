// ─────────────────────────────────────────────────────────────────────────────
//  PRODUCTION BACKEND (Vercel) — POST /api/stories
//
//  Vercel serves the Vite build as static files; there's no long-running Express
//  process up there, and the Vite dev proxy only exists during `npm run dev`.
//  Every file in /api is deployed as a function, so this file IS the production
//  endpoint. The work lives in server/stories-core.js, shared with the local
//  Express server.
//
//  Requires OPEN_ROUTER_API_KEY in Vercel → Project → Settings → Environment
//  Variables. .env is gitignored and never uploaded.
//
//  Streaming note: this writes chunks with res.write() and never buffers the
//  whole body. maxDuration is raised in vercel.json so a long generation isn't
//  cut off mid-stream.
// ─────────────────────────────────────────────────────────────────────────────
import "dotenv/config";

import { openStream } from "../server/protocol.js";
import { streamStories, readIdea } from "../server/stories-core.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let idea;
  try {
    idea = readIdea(req.body);
  } catch (err) {
    return res.status(err.status ?? 400).json({ error: err.message });
  }

  const stream = openStream(res);

  // Client hung up (Stop button, closed tab) -> stop generating.
  // res, not req: the request stream closes as soon as the body is parsed.
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    const count = await streamStories({ idea, emit: stream.emit, signal: controller.signal });
    if (!controller.signal.aborted) stream.emit({ type: "done", count });
  } catch (err) {
    console.error("[/api/stories] failed:", err.message);
    stream.emit({ type: "error", message: "Story generation failed. Please try again." });
  } finally {
    stream.close();
  }
}
