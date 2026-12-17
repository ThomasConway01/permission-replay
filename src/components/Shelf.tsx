// Written by Thomas Conway.
// The shelf of reels. One can per session, plus the note about how it was recorded.

import type { Session } from "../types";

interface ShelfProps {
  sessions: Session[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onEject: () => void;
}

export function Shelf({ sessions, activeId, onSelect, onEject }: ShelfProps) {
  return (
    <aside className="shelf">
      <p className="kicker">Reels</p>
      <h2 className="shelf-title">On the shelf</h2>
      <ul className="cans">
        {sessions.map((session) => {
          const blocked = session.steps.filter((step) => step.decision === "blocked").length;
          const allowed = session.steps.length - blocked;
          const current = session.id === activeId;
          return (
            <li key={session.id}>
              <button
                type="button"
                className={current ? "can current" : "can"}
                aria-current={current ? "true" : undefined}
                onClick={() => onSelect(session.id)}
              >
                <span className={`can-mark ${session.provenance}`} aria-hidden="true" />
                <span className="can-copy">
                  <span className="can-title">{session.title}</span>
                  <span className="can-meta">
                    {allowed} allowed · {blocked} refused
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="text-button" onClick={onEject} disabled={!activeId}>
        Eject the reel
      </button>
      <p className="drop-hint">Or drop a session JSON on the cabinet.</p>
    </aside>
  );
}
