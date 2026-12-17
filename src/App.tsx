// Written by Thomas Conway.
// Holds the reel, the playhead, and the open what-if sheet.
// Playback is a timer. Scrubbing pauses it so the pointer wins.

import { useCallback, useEffect, useMemo, useState, type DragEvent } from "react";
import { Cabinet } from "./components/Cabinet";
import { FilmStrip } from "./components/FilmStrip";
import { Shelf } from "./components/Shelf";
import { loadBundled, sessionFromUnknown } from "./load";
import type { Session } from "./types";

type Phase = "loading" | "ready" | "error";

export function App() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [error, setError] = useState("");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [index, setIndex] = useState(() => {
    const frame = Number(new URLSearchParams(window.location.search).get("frame") ?? "1");
    return Number.isFinite(frame) && frame > 0 ? frame - 1 : 0;
  });
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [whatIf, setWhatIf] = useState(() => new URLSearchParams(window.location.search).get("whatif") === "1");
  const [draggingFile, setDraggingFile] = useState(false);
  const [dropError, setDropError] = useState("");

  useEffect(() => {
    let cancelled = false;
    loadBundled()
      .then((loaded) => {
        if (cancelled) return;
        setSessions(loaded);
        setActiveId(loaded[0]?.id ?? null);
        setPhase("ready");
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        setError(reason instanceof Error ? reason.message : "The reels did not load.");
        setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const session = sessions.find((item) => item.id === activeId) ?? null;
  const step = session?.steps[index] ?? null;

  const select = useCallback((id: string) => {
    setActiveId(id);
    setIndex(0);
    setPlaying(false);
    setWhatIf(false);
    setDropError("");
  }, []);

  useEffect(() => {
    if (!playing || !session) return;
    const delay = speed === 2 ? 700 : 1400;
    const timer = window.setTimeout(() => {
      setIndex((current) => {
        if (current >= session.steps.length - 1) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, speed, index, session]);

  useEffect(() => {
    if (!session) return;
    const safe = Math.max(0, Math.min(session.steps.length - 1, index));
    if (safe !== index) setIndex(safe);
    const params = new URLSearchParams(window.location.search);
    params.set("frame", String(safe + 1));
    if (whatIf) params.set("whatif", "1");
    else params.delete("whatif");
    const next = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", next);
  }, [index, whatIf, session]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (!session) return;
      if (event.key === " ") {
        event.preventDefault();
        setPlaying((value) => !value);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setPlaying(false);
        setIndex((current) => Math.min(session.steps.length - 1, current + 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setPlaying(false);
        setIndex((current) => Math.max(0, current - 1));
      } else if (event.key === "f" || event.key === "F") {
        setWhatIf((value) => !value);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session]);

  const live = useMemo(() => {
    if (!session || !step) return "No reel in the gate.";
    const word = step.decision === "blocked" ? "Refused" : "Allowed";
    return `Frame ${step.index + 1} of ${session.steps.length}. ${word}. ${step.title}.`;
  }, [session, step]);

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDraggingFile(false);
    const file = event.dataTransfer.files[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      setDropError("That file is over 1 MB. Reels are small JSON.");
      return;
    }
    file
      .text()
      .then((text) => {
        const parsed = sessionFromUnknown(JSON.parse(text));
        setSessions((current) => [parsed, ...current.filter((item) => item.id !== parsed.id)]);
        select(parsed.id);
      })
      .catch((reason: unknown) => {
        setDropError(reason instanceof Error ? reason.message : "That file could not be read.");
      });
  }

  function jumpRefusal() {
    if (!session) return;
    const found = session.steps.findIndex((item) => item.decision === "blocked");
    if (found < 0) return;
    setPlaying(false);
    setIndex(found);
  }

  return (
    <div
      className="page"
      onDragOver={(event) => {
        event.preventDefault();
        setDraggingFile(true);
      }}
      onDragLeave={() => setDraggingFile(false)}
      onDrop={onDrop}
    >
      <header className="mast">
        <div className="mark" aria-hidden="true">
          <span />
          <span />
        </div>
        <div>
          <p className="kicker">Gate ledger · OpenClaw × OpenShell</p>
          <h1>Permission Replay</h1>
        </div>
        {session ? (
          <p className={`plate ${session.provenance}`}>
            {session.provenance === "sample"
              ? "Sample reel"
              : session.provenance === "openclaw-openshell"
                ? "Captured · OpenClaw in OpenShell"
                : "Captured · OpenShell"}
          </p>
        ) : null}
      </header>
      <p className="sr" aria-live="polite">
        {live}
      </p>

      {phase === "loading" ? (
        <section className="leader" aria-label="Loading">
          <p className="kicker">Threading</p>
          <p className="leader-word">The reel is coming up.</p>
          <div className="leader-sprockets" aria-hidden="true" />
        </section>
      ) : null}

      {phase === "error" ? (
        <section className="leader">
          <p className="kicker">The gate jammed</p>
          <p className="leader-word">{error}</p>
        </section>
      ) : null}

      {phase === "ready" ? (
        <>
          <div className="stage">
            <Shelf
              sessions={sessions}
              activeId={activeId}
              onSelect={select}
              onEject={() => {
                setActiveId(null);
                setPlaying(false);
                setIndex(0);
              }}
            />
            <div className="booth">
              {session ? (
                <div className="intro">
                  <p className="kicker">{session.kicker}</p>
                  <p className="summary">{session.summary}</p>
                  <p className="task">
                    <span>Task.</span> {session.task}
                  </p>
                </div>
              ) : null}
              <Cabinet
                session={session}
                step={step}
                whatIf={whatIf}
                draggingFile={draggingFile}
                onToggleWhatIf={() => setWhatIf((value) => !value)}
              />
              {session ? (
                <details className="how">
                  <summary>How this reel was recorded</summary>
                  <p className="provenance">{session.provenanceNote}</p>
                  <p className="provenance quiet">{session.modelDisclosure}</p>
                </details>
              ) : null}
              {dropError ? <p className="drop-error">{dropError}</p> : null}
            </div>
          </div>
          {session ? (
            <FilmStrip
              steps={session.steps}
              index={index}
              playing={playing}
              speed={speed}
              onScrub={(next) => {
                setPlaying(false);
                setIndex(next);
              }}
              onToggle={() => setPlaying((value) => !value)}
              onStep={(delta) => {
                setPlaying(false);
                setIndex((current) => Math.max(0, Math.min(session.steps.length - 1, current + delta)));
              }}
              onSpeed={setSpeed}
              onFirstRefusal={jumpRefusal}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
