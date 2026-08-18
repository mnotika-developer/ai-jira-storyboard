// ─────────────────────────────────────────────────────────────────────────────
//  THE NO-KEY GENERATOR
//
//  The app must work for a student who hasn't got an OpenRouter key yet, and a
//  live class demo shouldn't depend on a free model being up. So this produces a
//  believable breakdown from the idea text alone — deterministic, offline, and
//  streamed with small delays so the UI behaves exactly as it does with a real
//  model.
//
//  Same trick as Week 1's fallback: the frontend cannot tell which path it got.
// ─────────────────────────────────────────────────────────────────────────────
import { sleep, toStory } from "./protocol.js";

const FILLER = new Set([
  "a", "an", "the", "i", "we", "want", "wants", "need", "needs", "should", "would",
  "can", "could", "be", "able", "to", "as", "for", "of", "and", "or", "so", "that",
  "please", "add", "build", "make", "let", "allow", "user", "users", "feature",
]);

/** "Users should be able to reset their password" -> "reset their password" */
function subjectOf(idea) {
  const words = String(idea)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const trimmed = [...words];
  while (trimmed.length > 1 && FILLER.has(trimmed[0])) trimmed.shift();

  const phrase = (trimmed.length ? trimmed : words).join(" ").trim();
  return phrase.slice(0, 70) || "the new feature";
}

const sentenceCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Six-ish stories that mirror how a real team actually splits work:
 * the happy path, the validation, the failure, the empty state, then the
 * cross-cutting concerns everyone forgets (a11y and telemetry).
 */
function blueprint(idea) {
  const subject = subjectOf(idea);

  return [
    {
      title: sentenceCase(`${subject} — happy path`),
      description: `As a user, I can ${subject} successfully from start to finish. Covers the primary flow only: correct input, expected outcome, and a clear confirmation that it worked.`,
      estimate: 5,
      labels: ["frontend", "happy-path"],
      kind: "story",
    },
    {
      title: `Validate input before submitting`,
      description: `Every field involved in "${subject}" is validated inline — required fields, formats, and length limits — with messages that say how to fix the problem rather than just naming it.`,
      estimate: 3,
      labels: ["frontend", "validation"],
      kind: "task",
    },
    {
      title: `Handle the failure path`,
      description: `When the request behind "${subject}" fails or times out, the user sees a plain-language error and a way to retry. Nothing is silently swallowed and no partial state is left behind.`,
      estimate: 3,
      labels: ["reliability", "error-handling"],
      kind: "task",
    },
    {
      title: `Loading and empty states`,
      description: `Show a skeleton while "${subject}" is in flight and a helpful empty state when there is nothing to display yet. No blank screens and no layout jump when data lands.`,
      estimate: 2,
      labels: ["frontend", "ux"],
      kind: "task",
    },
    {
      title: `Keyboard and screen-reader support`,
      description: `The whole "${subject}" flow is operable by keyboard alone, focus order follows the visual order, and every control has an accessible name. State changes are announced.`,
      estimate: 3,
      labels: ["a11y"],
      kind: "task",
    },
    {
      title: `Track completion and drop-off`,
      description: `Emit analytics events for started, completed and failed attempts at "${subject}", so we can see where people give up before we redesign anything.`,
      estimate: 2,
      labels: ["analytics"],
      kind: "chore",
    },
    {
      title: `Edge case: repeat or concurrent attempts`,
      description: `Decide and implement what happens when a user triggers "${subject}" twice quickly or from two tabs. Prefer idempotent behaviour over a second side effect.`,
      estimate: 5,
      labels: ["backend", "edge-case"],
      kind: "bug",
    },
  ];
}

/** Emit `text` as small token-sized pieces, with a pause between each. */
async function streamText(text, emit, { chunk = 4, delay = 18, signal } = {}) {
  for (let i = 0; i < text.length; i += chunk) {
    if (signal?.aborted) return;
    emit({ type: "token", text: text.slice(i, i + chunk) });
    await sleep(delay);
  }
}

export async function generateFromTemplates({ idea, emit, signal }) {
  const stories = blueprint(idea);

  emit({ type: "status", message: "No model key set — using the built-in breakdown." });
  await sleep(220);
  emit({ type: "status", message: `Breaking "${idea.trim().slice(0, 60)}" into stories…` });

  let count = 0;

  for (const [index, raw] of stories.entries()) {
    if (signal?.aborted) break;

    await streamText(`\n${raw.title}\n`, emit, { chunk: 3, delay: 14, signal });
    await streamText(`${raw.description}\n`, emit, { chunk: 5, delay: 10, signal });

    const story = toStory(raw, index);
    if (story) {
      emit({ type: "story", story });
      count += 1;
    }
    await sleep(120);
  }

  return count;
}
