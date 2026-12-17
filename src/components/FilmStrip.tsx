// Written by Thomas Conway.
// The strip under the cabinet. Click or drag to scrub. Space plays.

import { useRef, useState } from "react";
import { indexFromPointer } from "../scrub.mjs";
import type { Step } from "../types";

interface FilmStripProps {
  steps: Step[];
  index: number;
  playing: boolean;
  speed: 1 | 2;
  onScrub: (index: number) => void;
  onToggle: () => void;
  onStep: (delta: number) => void;
  onSpeed: (speed: 1 | 2) => void;
  onFirstRefusal: () => void;
}

export function FilmStrip({
  steps,
  index,
  playing,
  speed,
  onScrub,
  onToggle,
  onStep,
  onSpeed,
  onFirstRefusal,
}: FilmStripProps) {
  const row = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  function seek(clientX: number) {
    const rect = row.current?.getBoundingClientRect();
    if (!rect) return;
    onScrub(indexFromPointer(clientX, rect.left, rect.width, steps.length));
  }

  const playhead = steps.length === 0 ? "0%" : `${((index + 0.5) / steps.length) * 100}%`;

  return (
    <section className="projector" aria-label="Timeline">
      <div className="transport">
        <button type="button" className="play" onClick={onToggle} aria-pressed={playing}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" className="nudge" onClick={() => onStep(-1)} aria-label="Previous frame">
          Prev
        </button>
        <button type="button" className="nudge" onClick={() => onStep(1)} aria-label="Next frame">
          Next
        </button>
        <div className="speeds" role="group" aria-label="Playback speed">
          <button type="button" className={speed === 1 ? "on" : ""} onClick={() => onSpeed(1)}>
            1×
          </button>
          <button type="button" className={speed === 2 ? "on" : ""} onClick={() => onSpeed(2)}>
            2×
          </button>
        </div>
        <button type="button" className="text-button light" onClick={onFirstRefusal}>
          First refusal
        </button>
        <p className="keys">Space plays. Arrows step. F opens the other outcome.</p>
      </div>
      <div className={dragging ? "strip dragging" : "strip"}>
        <div className="sprockets" aria-hidden="true" />
        <div
          className="frames"
          ref={row}
          onPointerDown={(event) => {
            setDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
            seek(event.clientX);
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            seek(event.clientX);
          }}
          onPointerUp={() => {
            setDragging(false);
          }}
        >
          {steps.map((step, stepIndex) => (
            <button
              key={step.id}
              type="button"
              className={`frame ${step.decision}`}
              aria-current={stepIndex === index ? "true" : undefined}
              aria-label={`${stepIndex + 1}. ${step.decision === "blocked" ? "Refused" : "Allowed"}. ${step.title}`}
              onClick={() => onScrub(stepIndex)}
            >
              <span>{String(stepIndex + 1).padStart(2, "0")}</span>
            </button>
          ))}
          <span className="playhead" style={{ left: playhead }} aria-hidden="true" />
        </div>
        <div className="sprockets" aria-hidden="true" />
      </div>
    </section>
  );
}
