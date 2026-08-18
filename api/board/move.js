// ─────────────────────────────────────────────────────────────────────────────
//  PRODUCTION BACKEND (Vercel) — POST /api/board/move
//
//  Nested folders in /api become nested routes, so this file is /api/board/move.
//  There's no database here on purpose: the board lives in localStorage, and
//  this endpoint exists so optimistic updates have a real request to make — and
//  a real failure to roll back from (Week 3, Slide 16).
//
//  Set MOVE_FAILURE_RATE=0 in production once you've demoed the rollback.
// ─────────────────────────────────────────────────────────────────────────────
import "dotenv/config";

import { saveMove } from "../../server/stories-core.js";

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body ?? {});
    return res.status(200).json(saveMove(body));
  } catch (err) {
    return res.status(err.status ?? 500).json({ error: err.message });
  }
}
