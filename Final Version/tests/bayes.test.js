import { test } from "node:test";
import assert from "node:assert/strict";
import { priors, posterior, entropy, infoGain, validateModel, observed } from "../src/bayes.js";
import { PRESETS, CASE_NAMES } from "../src/data/cases.js";
import { PRESETS_BN, CASE_NAMES_BN } from "../src/data/cases.bn.js";
import { letter } from "../src/util.js";

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

function makeCase() {
  return {
    suspects: [{ id: "a" }, { id: "b" }],
    clues: [
      { id: "x", observation: "unknown", association: [] },
      { id: "y", observation: "unknown", association: [] }
    ],
    model: {
      priors: { a: 0.5, b: 0.5 },
      evidence: {
        x: { outcomes: { match: { a: 0.9, b: 0.1 }, noMatch: { a: 0.1, b: 0.9 } } },
        y: { outcomes: { match: { a: 0.8, b: 0.2 }, noMatch: { a: 0.2, b: 0.8 } } }
      },
      dependencies: []
    }
  };
}

test("scenario priors are normalized and not user-editable investigation inputs", () => {
  const c = makeCase();
  near(priors(c).a, 0.5);
  c.model.priors.a = 0.8;
  assert.match(validateModel(c).join(" "), /sum to 1/);
});

test("posterior uses model likelihoods and sums to one", () => {
  const c = makeCase();
  c.clues[0].observation = "match";
  const result = posterior(c);
  near(result.a, 0.9);
  near(result.a + result.b, 1);
});

test("editing or removing an observation recalculates from all active evidence", () => {
  const c = makeCase();
  c.clues[0].observation = "match";
  const first = posterior(c);
  c.clues[1].observation = "match";
  const both = posterior(c);
  c.clues[0].observation = "noMatch";
  const edited = posterior(c);
  c.clues[0].observation = "unknown";
  const removed = posterior(c);
  assert.ok(both.a > first.a);
  assert.ok(edited.a < first.a);
  const expected = makeCase();
  expected.clues[1].observation = "match";
  near(removed.a, posterior(expected).a);
});

test("suspect association does not act as proof or change posterior probabilities", () => {
  const c = makeCase();
  c.clues[0].observation = "match";
  const before = posterior(c);
  c.clues[0].association = ["b"];
  const after = posterior(c);
  near(before.a, after.a);
  near(before.b, after.b);
});

test("unknown, uncertain, and inconclusive observations do not favor a suspect", () => {
  const c = makeCase();
  const base = posterior(c);
  for (const observation of ["unknown", "uncertain", "inconclusive"]) {
    c.clues[0].observation = observation;
    const result = posterior(c);
    near(result.a, base.a);
    near(result.b, base.b);
  }
  assert.equal(observed(c).length, 0);
});

test("invalid or missing likelihoods produce a clear model error", () => {
  const c = makeCase();
  c.model.evidence.x.outcomes.match.a = 1.2;
  assert.match(validateModel(c).join(" "), /between 0 and 1/);
  c.clues[0].observation = "match";
  assert.throws(() => posterior(c), /between 0 and 1/);

  const missing = makeCase();
  delete missing.model.evidence.x;
  missing.clues[0].observation = "match";
  assert.match(validateModel(missing).join(" "), /No scenario likelihoods/);
  assert.throws(() => posterior(missing), /No scenario likelihoods/);

  const unnormalized = makeCase();
  unnormalized.model.evidence.x.outcomes.noMatch.a = 0.2;
  assert.match(validateModel(unnormalized).join(" "), /outcomes for a must sum to 1/);
});

test("evidence impossible under every hypothesis is surfaced instead of normalized", () => {
  const c = makeCase();
  c.model.evidence.x.outcomes.match = { a: 0, b: 0 };
  c.model.evidence.x.outcomes.noMatch = { a: 1, b: 1 };
  c.clues[0].observation = "match";
  assert.throws(() => posterior(c), /impossible under every suspect hypothesis/);
});

test("related clues are marginalized through one shared latent source", () => {
  const c = makeCase();
  c.model.evidence = {};
  c.model.dependencies = [{
    id: "shared-source",
    clues: ["x", "y"],
    states: ["reliable", "unreliable"],
    stateLikelihoods: {
      a: { reliable: 0.8, unreliable: 0.2 },
      b: { reliable: 0.2, unreliable: 0.8 }
    },
    observationLikelihoods: {
      x: {
        reliable: { match: { a: 0.9, b: 0.9 }, noMatch: { a: 0.1, b: 0.1 } },
        unreliable: { match: { a: 0.1, b: 0.1 }, noMatch: { a: 0.9, b: 0.9 } }
      },
      y: {
        reliable: { match: { a: 0.9, b: 0.9 }, noMatch: { a: 0.1, b: 0.1 } },
        unreliable: { match: { a: 0.1, b: 0.1 }, noMatch: { a: 0.9, b: 0.9 } }
      }
    }
  }];
  c.clues.forEach((clue) => { clue.observation = "match"; });
  const result = posterior(c);
  near(result.a, 0.65 / (0.65 + 0.17));
  assert.ok(validateModel(c).length === 0);
});

test("information gain is positive for informative clues and zero for unmodeled clues", () => {
  const c = makeCase();
  assert.ok(infoGain(c, c.clues[0]) > 0);
  const unmodeled = { id: "extra" };
  assert.equal(infoGain(c, unmodeled), 0);
  near(entropy({ a: 0.25, b: 0.25, c: 0.25, d: 0.25 }), 2);
});

test("all built-in scenario models are valid and preserve bilingual case coverage", () => {
  for (const [key, scenario] of Object.entries(PRESETS)) {
    assert.deepEqual(validateModel(scenario), [], `${key}: invalid Bayesian model`);
    const bn = PRESETS_BN[key];
    assert.ok(bn.title && bn.brief, `${key}: missing title or brief`);
    for (const suspect of scenario.suspects) {
      assert.ok(bn.suspects[suspect.id]?.name && bn.suspects[suspect.id]?.role, `${key}/${suspect.id}: missing translation`);
    }
    for (const clue of scenario.clues) assert.ok(bn.clues[clue.id], `${key}/${clue.id}: missing translation`);
  }
  assert.deepEqual(Object.keys(PRESETS_BN).sort(), Object.keys(PRESETS).sort());
  assert.deepEqual(Object.keys(CASE_NAMES_BN).sort(), Object.keys(CASE_NAMES).sort());
});

test("exhibit letters work with any alphabet", () => {
  assert.equal(letter(0), "A");
  assert.equal(letter(26), "AA");
  assert.equal(letter(0, "কখগ"), "ক");
  assert.equal(letter(3, "কখগ"), "কক");
});
