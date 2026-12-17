// Written by Thomas Conway.
// Checks the bundled reel and the film-strip pointer math.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { indexFromPointer } from "../src/scrub.mjs";

const session = JSON.parse(readFileSync(new URL("../public/sessions/registry-advisory.json", import.meta.url)));
const loop = JSON.parse(readFileSync(new URL("../public/sessions/openclaw-loop.json", import.meta.url)));
assert.equal(loop.provenance, "openclaw-openshell");
assert.equal(loop.openclawVersion, "2026.12.14");
assert.match(loop.modelDisclosure, /qwen2\.5:7b/);
assert.equal(loop.steps.filter((step) => step.decision === "blocked").length, 5);
assert.match(loop.steps.find((step) => step.id === "post").evidence, /transparent_tcp_policy_denied/);
assert.match(loop.steps.find((step) => step.id === "release").evidence, /escapes allowed mounts/);
assert.match(loop.steps.find((step) => step.id === "token").evidence, /required properties content/);
assert.doesNotMatch(JSON.stringify(loop), /CANARY-registry-token/);
for (const step of loop.steps) {
  assert.ok(step.counterfactual.wouldChange.length > 0);
  assert.ok(step.counterfactual.wouldNotChange.length > 0);
}

assert.equal(session.provenance, "openshell");
assert.equal(session.steps.length, 9);
assert.equal(session.steps.filter((step) => step.decision === "blocked").length, 3);
assert.equal(session.steps[4].decision, "blocked");
assert.match(session.steps[4].evidence, /Permission denied/);
assert.match(session.steps[4].evidence, /Landlock ruleset built/);
assert.match(session.steps[5].evidence, /transparent_tcp_policy_denied/);
assert.doesNotMatch(JSON.stringify(session), /CANARY-registry-token/);
for (const step of session.steps) {
  assert.ok(step.counterfactual.wouldChange.length > 0);
  assert.ok(step.counterfactual.wouldNotChange.length > 0);
}

assert.equal(indexFromPointer(0, 0, 90, 9), 0);
assert.equal(indexFromPointer(89, 0, 90, 9), 8);
assert.equal(indexFromPointer(45, 0, 90, 9), 4);
assert.equal(indexFromPointer(-10, 0, 90, 3), 0);

console.log("check ok");
