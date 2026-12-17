// Written by Thomas Conway.
// The open frame: stamp, clause, evidence, and the what-if sheet.

import type { Session, Step } from "../types";

interface CabinetProps {
  session: Session | null;
  step: Step | null;
  whatIf: boolean;
  onToggleWhatIf: () => void;
  draggingFile: boolean;
}

export function Cabinet({ session, step, whatIf, onToggleWhatIf, draggingFile }: CabinetProps) {
  if (!session || !step) {
    return (
      <section className={`cabinet empty ${draggingFile ? "hot" : ""}`} aria-label="Projection">
        <div className="gate" aria-hidden="true">
          <span />
          <span />
        </div>
        <p className="kicker">No reel in the gate</p>
        <h2>The booth is dark.</h2>
        <p className="empty-copy">
          Choose a reel from the shelf, or drop a session JSON here. Nothing plays until a recording is in the gate.
        </p>
      </section>
    );
  }

  const refused = step.decision === "blocked";
  const clock = step.recordedAt ? step.recordedAt.replace("T", " ").replace("Z", " UTC") : "time not recorded";

  return (
    <section className={`cabinet ${draggingFile ? "hot" : ""}`} aria-label="Projection">
      <article className={`sheet ${step.decision}`} key={step.id}>
        <header className="sheet-top">
          <p className="frame-no">
            <span>{String(step.index + 1).padStart(2, "0")}</span>
            <span className="of">/ {String(session.steps.length).padStart(2, "0")}</span>
          </p>
          <p className="layer-name">{step.layer}</p>
          <time dateTime={step.recordedAt}>{clock}</time>
        </header>
        <div className="sheet-body">
          <div className="sheet-copy">
            <h2>{step.title}</h2>
            <p className="detail">{step.detail}</p>
            <dl className="facts">
              {step.args.map((fact) => (
                <div key={`${fact.label}-${fact.value}`}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={`stamp ${step.decision}`} aria-hidden="true">
            <span className="stamp-word">{refused ? "Refused" : "Allowed"}</span>
            <span className="stamp-sub">{step.layer}</span>
          </div>
        </div>
        {refused ? <span className="censor" aria-hidden="true" /> : null}
        <blockquote className="clause">
          <span>The clause</span>
          {step.policyClause}
        </blockquote>
        <p className="reason">{step.reason}</p>
        {step.stateChange ? <p className="state-change">{step.stateChange}</p> : null}
        <figure className="evidence">
          <figcaption>{step.evidenceLabel}</figcaption>
          <pre>{step.evidence}</pre>
        </figure>
        <button
          type="button"
          className="what-if"
          aria-expanded={whatIf}
          onClick={onToggleWhatIf}
        >
          {refused ? "If the gate had opened" : "What this frame already did"}
        </button>
        <div className={whatIf ? "cf-wrap open" : "cf-wrap"}>
          <div className="cf">
            <div className="cf-sheet">
              <p className="kicker">{step.counterfactual.kicker}</p>
              <h3>{step.counterfactual.headline}</h3>
              <div className="cf-cols">
                <div>
                  <p className="cf-label">Would have changed</p>
                  <ul>
                    {step.counterfactual.wouldChange.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="cf-label">Would not have changed</p>
                  <ul>
                    {step.counterfactual.wouldNotChange.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
      <details className="policy">
        <summary>Policy on this reel</summary>
        <p className="policy-meta">
          {session.policyName}
          {session.policyHash ? ` · ${session.policyHash.slice(0, 12)}` : ""}
        </p>
        <pre>{session.policyYaml}</pre>
        {session.policyStatus ? <pre className="policy-status">{session.policyStatus}</pre> : null}
      </details>
    </section>
  );
}
