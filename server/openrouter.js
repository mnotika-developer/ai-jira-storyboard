// ─────────────────────────────────────────────────────────────────────────────
//  OpenRouter story generation — STREAMING, server-side only.
//
//  Same provider, key name and free-model strategy as the Week 1 project: the
//  OpenAI-compatible Chat Completions endpoint, and a list of free models tried
//  in order so a rate-limited or retired model doesn't kill the demo.
//  Browse current free models: https://openrouter.ai/models?max_price=0
//
//  The difference from Week 1 is `stream: true`. Instead of awaiting one JSON
//  body we read Server-Sent Events as they arrive, forward each delta to the
//  browser as a `token` message, and — the interesting part — pull complete
//  story objects out of the half-finished JSON as soon as each one closes.
//  That's why cards land on the board while the model is still talking.
// ─────────────────────────────────────────────────────────────────────────────
import { toStory } from "./protocol.js";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

// NOTE: OpenRouter's free catalogue changes often. If these all 404, call
// GET https://openrouter.ai/api/v1/models and swap in current `:free` ids
// (or just set OPENROUTER_MODEL in .env).
const FREE_MODELS = [
  process.env.OPENROUTER_MODEL, // optional override from .env
  "nvidia/nemotron-3-super-120b-a12b:free",
  "google/gemma-4-31b-it:free",
  "openai/gpt-oss-20b:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3-nano-30b-a3b:free",
  "inclusionai/ling-3.0-flash:free",
].filter(Boolean);

const SYSTEM_PROMPT =
  "You are a senior product engineer who splits feature ideas into small, " +
  "independently shippable user stories. You always reply with valid JSON and " +
  "never with prose outside the JSON.";

function buildPrompt(idea) {
  return [
    `Break this feature idea into 6 to 8 user stories and tasks: "${idea}"`,
    "",
    "RULES:",
    "- Cover the happy path, validation, the failure path, empty/loading states,",
    "  accessibility, and anything genuinely risky. Skip anything obvious or padding.",
    "- Each title is under 70 characters, written as an outcome, not a technical instruction.",
    "- Each description is 1-2 sentences of plain English a designer could read.",
    "- estimate is story points: 1, 2, 3, 5, 8 or 13.",
    "- kind is one of: story, task, bug, chore.",
    "- labels: 1-3 short lowercase tags, e.g. frontend, backend, a11y, validation.",
    "",
    "Reply with ONLY this JSON, and stream it in order:",
    '{"stories":[{"title":"...","description":"...","estimate":3,"kind":"story","labels":["frontend"]}]}',
  ].join("\n");
}

/**
 * Pull every complete `{ … }` out of a growing string.
 *
 * The model streams JSON one fragment at a time, so most of the time the buffer
 * holds a half-written object. We walk it tracking brace depth (ignoring braces
 * inside strings), and every time depth returns to zero we've got one whole
 * object we can parse and ship. Everything after the last complete object stays
 * in the buffer for next time.
 */
function extractObjects(buffer) {
  const objects = [];
  let depth = 0;
  let start = -1;
  let lastEnd = 0;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < buffer.length; i += 1) {
    const char = buffer[i];

    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      if (depth === 0) start = i;
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        objects.push(buffer.slice(start, i + 1));
        lastEnd = i + 1;
        start = -1;
      }
      if (depth < 0) depth = 0; // tolerate stray braces in prose
    }
  }

  // Keep the unfinished tail (or the open object) for the next chunk.
  const rest = start >= 0 ? buffer.slice(start) : buffer.slice(lastEnd);
  return { objects, rest };
}

/** Read the SSE body and hand each text delta to `onDelta`. */
async function readSse(response, onDelta, signal) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    if (signal?.aborted) {
      await reader.cancel().catch(() => {});
      return;
    }

    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // SSE frames are separated by newlines; the last line may be incomplete.
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;

      const payload = trimmed.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;

      try {
        const parsed = JSON.parse(payload);
        const delta = parsed?.choices?.[0]?.delta?.content;
        if (delta) onDelta(delta);
      } catch {
        // OpenRouter sends the occasional comment/keep-alive line. Ignore it.
      }
    }
  }
}

/**
 * Stream one model's answer, forwarding tokens and finished stories through `emit`.
 * Returns the number of stories emitted.
 */
async function streamModel({ apiKey, model, idea, emit, signal }) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:5175",
      "X-Title": "AI JIRA Storyboard",
    },
    body: JSON.stringify({
      model,
      stream: true,
      temperature: 0.6,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildPrompt(idea) },
      ],
    }),
  });

  // fetch does NOT throw on 4xx/5xx — check res.ok yourself (Week 1, Slide 22).
  if (!response.ok) {
    throw new Error(`OpenRouter responded ${response.status} for ${model}`);
  }

  let jsonBuffer = "";
  let emitted = 0;

  await readSse(
    response,
    (delta) => {
      // 1 · the live typing effect gets the raw delta
      emit({ type: "token", text: delta });

      // 2 · and we mine the same text for finished stories
      jsonBuffer += delta;
      const { objects, rest } = extractObjects(jsonBuffer);
      jsonBuffer = rest;

      for (const raw of objects) {
        try {
          const story = toStory(JSON.parse(raw), emitted);
          if (story) {
            emit({ type: "story", story });
            emitted += 1;
          }
        } catch {
          // Not a story object (or truncated) — drop it and keep streaming.
        }
      }
    },
    signal,
  );

  return emitted;
}

export function aiEnabled() {
  return Boolean(process.env.OPEN_ROUTER_API_KEY);
}

export async function generateFromOpenRouter({ idea, emit, signal }) {
  const apiKey = process.env.OPEN_ROUTER_API_KEY;
  if (!apiKey) throw new Error("OPEN_ROUTER_API_KEY is missing from .env");

  let lastError;

  for (const model of FREE_MODELS) {
    if (signal?.aborted) return 0;

    emit({ type: "status", message: `Asking ${model.split("/").pop()}…` });

    try {
      const count = await streamModel({ apiKey, model, idea, emit, signal });
      if (count > 0) return count;
      lastError = new Error(`${model} returned no usable stories`);
    } catch (error) {
      if (error.name === "AbortError") return 0;
      lastError = error;
      // Try the next free model — that's the whole point of the list.
    }
  }

  throw lastError ?? new Error("No model returned any stories");
}
