// PRODUCTION BACKEND (Vercel) — GET /api/health
// Handy after deploying: tells you whether the key landed and which generator is live.
import "dotenv/config";

import { health } from "../server/stories-core.js";

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  return res.status(200).json(health());
}
