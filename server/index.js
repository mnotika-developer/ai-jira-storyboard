// ─────────────────────────────────────────────────────────────────────────────
//  LOCAL DEV BACKEND — not part of the Week 3 frontend curriculum.
//
//  Its only job is to keep the AI key OFF the browser (Week 1, Slide 23) and to
//  give the frontend something real to stream from. This process only runs
//  locally via `npm run dev`, where Vite proxies /api to it. In production the
//  same logic is served by the functions in api/ — both import
//  server/stories-core.js.
//
//  Contract the frontend depends on:
//    POST /api/stories     { idea }        -> streamed NDJSON (see server/protocol.js)
//    POST /api/board/move  { id, to }      -> { ok: true }
//    GET  /api/health                      -> { ok, generator, … }
// ─────────────────────────────────────────────────────────────────────────────
import "dotenv/config";
import express from "express";

import { openStream } from "./protocol.js";
import { streamStories, saveMove, readIdea, health } from "./stories-core.js";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8789;

app.get("/api/health", (_req, res) => {
  res.json(health());
});

app.post("/api/stories", async (req, res) => {
  let idea;
  try {
    idea = readIdea(req.body);
  } catch (err) {
    return res.status(err.status ?? 400).json({ error: err.message });
  }

  const stream = openStream(res);

  // If the user hits Stop, the browser drops the connection and this fires —
  // our cue to stop generating instead of burning tokens for nobody.
  //
  // It must be res.on("close"), NOT req.on("close"): the request stream closes
  // as soon as express.json() has read the body, which would abort us instantly.
  // And we check writableEnded so a normal finish isn't mistaken for a hang-up.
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
});

app.post("/api/board/move", (req, res) => {
  try {
    res.json(saveMove(req.body ?? {}));
  } catch (err) {
    const status = err.status ?? 500;
    res.status(status).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  const { generator, moveFailureRate } = health();
  console.log(`\n  📋 AI JIRA Storyboard API — http://localhost:${PORT}/api/health`);
  console.log(`  generator: ${generator}   move failure rate: ${moveFailureRate}`);
  console.log(`  frontend:  http://localhost:5175\n`);
});
