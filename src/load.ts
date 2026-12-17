// Written by Thomas Conway.
// Loads bundled reels and checks a file the visitor dropped on the cabinet.
// Invalid files become an error string. They are never evaluated.

import type { Decision, Session, SessionIndexEntry } from "./types";

const DECISIONS: Decision[] = ["allowed", "blocked"];

export async function loadBundled(): Promise<Session[]> {
  const indexResponse = await fetch("/sessions/index.json");
  if (!indexResponse.ok) {
    throw new Error("The reel index did not load.");
  }
  const index = (await indexResponse.json()) as { sessions?: SessionIndexEntry[] };
  const entries = index.sessions ?? [];
  const sessions = await Promise.all(
    entries.map(async (entry) => {
      const response = await fetch(`/sessions/${entry.file}`);
      if (!response.ok) {
        throw new Error(`The reel “${entry.title}” did not load.`);
      }
      return assertSession(await response.json());
    }),
  );
  return sessions;
}

export function sessionFromUnknown(value: unknown): Session {
  return assertSession(value);
}

function assertSession(value: unknown): Session {
  if (!value || typeof value !== "object") {
    throw new Error("That file is not a session.");
  }
  const session = value as Session;
  if (!session.id || !session.title || !Array.isArray(session.steps) || session.steps.length === 0) {
    throw new Error("A session needs an id, a title, and at least one step.");
  }
  for (const step of session.steps) {
    if (!DECISIONS.includes(step.decision)) {
      throw new Error(`Step “${step.id ?? "?"}” has no allow or block decision.`);
    }
    if (!step.counterfactual || !step.title) {
      throw new Error("Every step needs a title and a what-if sheet.");
    }
  }
  return session;
}
