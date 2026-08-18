// ─────────────────────────────────────────────────────────────────────────────
//  THE SHARED ENGINE
//
//  Both backends call this and nothing else:
//    • server/index.js  — local Express dev server (`npm run dev`)
//    • api/stories.js   — the Vercel Function in production
//
//  One place to change behaviour, two ways to serve it. Same split as Week 1.
// ─────────────────────────────────────────────────────────────────────────────
import { generateFromOpenRouter, aiEnabled } from "./openrouter.js";
import { generateFromTemplates } from "./templates.js";

export { aiEnabled };

const MAX_IDEA_LENGTH = 400;

class BadRequest extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}

export function readIdea(body) {
  const raw = typeof body === "string" ? safeParse(body) : body;
  const idea = String(raw?.idea ?? "").trim();

  if (idea.length < 8) {
    throw new BadRequest("Describe the feature in a sentence or two (at least 8 characters).");
  }

  return idea.slice(0, MAX_IDEA_LENGTH);
}

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/**
 * Generate stories for an idea, pushing protocol messages through `emit`.
 *
 * With a key we stream from a real model. Without one we stream the built-in
 * breakdown. If the model path fails outright, we fall back rather than leaving
 * the user with nothing — but we say so in a `status` message, because silently
 * pretending an AI answered would be dishonest.
 */
export async function streamStories({ idea, emit, signal }) {
  if (!aiEnabled()) {
    return generateFromTemplates({ idea, emit, signal });
  }

  try {
    return await generateFromOpenRouter({ idea, emit, signal });
  } catch (error) {
    if (signal?.aborted) return 0;

    console.error("[stories] model path failed:", error.message);
    emit({ type: "status", message: "Model unavailable — falling back to the built-in breakdown." });
    return generateFromTemplates({ idea, emit, signal });
  }
}

/**
 * The move endpoint exists for one teaching reason: optimistic updates need a
 * failure path you can actually trigger (Week 3, Slide 16). MOVE_FAILURE_RATE
 * makes it fail on demand so students can see their rollback work.
 */
export function saveMove({ id, to }) {
  const columns = ["todo", "doing", "done"];

  if (!id || !columns.includes(to)) {
    throw new BadRequest("A move needs a story id and a target column of todo, doing or done.");
  }

  const failureRate = Number(process.env.MOVE_FAILURE_RATE ?? 0.15);
  if (Math.random() < failureRate) {
    const error = new Error("Could not save the move — try again.");
    error.status = 503;
    throw error;
  }

  return { ok: true, id, to, savedAt: new Date().toISOString() };
}

export function health() {
  return {
    ok: true,
    generator: aiEnabled() ? "openrouter" : "template",
    model: aiEnabled() ? (process.env.OPENROUTER_MODEL ?? "free-model rotation") : null,
    moveFailureRate: Number(process.env.MOVE_FAILURE_RATE ?? 0.15),
  };
}
