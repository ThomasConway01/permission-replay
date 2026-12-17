// Written by Thomas Conway.
// The reel format. The viewer displays these fields and does not invent new ones.

export type Decision = "allowed" | "blocked";
export type Layer = "filesystem" | "network" | "process" | "tool";
export type Provenance = "sample" | "openshell" | "openclaw-openshell";

export interface Fact {
  label: string;
  value: string;
}

export interface Counterfactual {
  kicker: string;
  headline: string;
  wouldChange: string[];
  wouldNotChange: string[];
}

export interface Step {
  id: string;
  index: number;
  recordedAt: string;
  tool: string;
  title: string;
  detail: string;
  args: Fact[];
  decision: Decision;
  layer: Layer;
  policyClause: string;
  reason: string;
  evidenceLabel: string;
  evidence: string;
  stateChange: string | null;
  exitCode: number;
  counterfactual: Counterfactual;
}

export interface Session {
  credit?: string;
  id: string;
  title: string;
  kicker: string;
  summary: string;
  recordedAt: string;
  provenance: Provenance;
  driver: string;
  provenanceNote: string;
  openshellVersion: string | null;
  openclawVersion: string | null;
  modelDisclosure: string;
  policyName: string;
  policyHash: string | null;
  policyYaml: string;
  policyStatus: string;
  task: string;
  steps: Step[];
}

export interface SessionIndexEntry {
  id: string;
  file: string;
  title: string;
  provenance: Provenance;
}
