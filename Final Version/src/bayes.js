/** Validated Bayesian inference for scenario-defined evidence models. */
const NEUTRAL = new Set(["unknown", "uncertain", "inconclusive"]);
const EPSILON = 1e-9;

const isProbability = (x) => Number.isFinite(x) && x >= 0 && x <= 1;
const sum = (values) => values.reduce((total, x) => total + x, 0);

function logSumExp(values) {
  const max = Math.max(...values);
  if (max === -Infinity) return -Infinity;
  return max + Math.log(sum(values.map((x) => Math.exp(x - max))));
}

function groups(c) {
  return c.model.dependencies || [];
}

function groupFor(c, clueId) {
  return groups(c).find((group) => group.clues.includes(clueId));
}

function outcomesFor(c, clueId) {
  const evidence = c.model.evidence[clueId];
  if (evidence) return Object.keys(evidence.outcomes);
  const group = groupFor(c, clueId);
  return group ? Object.keys(group.observationLikelihoods[clueId][group.states[0]]) : [];
}

function validateOutcomeTable(table, suspectIds, label, errors) {
  if (!table || typeof table !== "object" || Array.isArray(table)) {
    errors.push(`${label} is missing its probability table.`);
    return [];
  }
  const outcomes = Object.keys(table);
  if (!outcomes.length) errors.push(`${label} has no outcomes.`);
  for (const outcome of outcomes) {
    const row = table[outcome];
    if (!row || typeof row !== "object") {
      errors.push(`${label}/${outcome} is missing probabilities.`);
      continue;
    }
    const actualIds = Object.keys(row).sort();
    if (actualIds.join("|") !== suspectIds.join("|")) {
      errors.push(`${label}/${outcome} must define every suspect exactly once.`);
    }
    for (const id of suspectIds) {
      if (!isProbability(row[id])) errors.push(`${label}/${outcome}/${id} must be between 0 and 1.`);
    }
  }
  for (const id of suspectIds) {
    const total = sum(outcomes.map((outcome) => table[outcome]?.[id] ?? NaN));
    if (!Number.isFinite(total) || Math.abs(total - 1) > EPSILON) {
      errors.push(`${label} outcomes for ${id} must sum to 1.`);
    }
  }
  return outcomes;
}

/** Returns model configuration errors instead of silently repairing an invalid model. */
export function validateModel(c) {
  const errors = [];
  const suspectIds = c.suspects.map((suspect) => suspect.id).sort();
  if (new Set(suspectIds).size !== suspectIds.length) errors.push("Suspect identifiers must be unique.");
  if (!suspectIds.length) errors.push("Add at least one suspect before calculating results.");
  const model = c.model;
  if (!model || !model.priors || !model.evidence) {
    return ["This case has no Bayesian model configuration."];
  }
  const priorIds = Object.keys(model.priors).sort();
  if (priorIds.join("|") !== suspectIds.join("|")) errors.push("Model priors must define every current suspect exactly once.");
  for (const id of suspectIds) {
    if (!Number.isFinite(model.priors[id]) || model.priors[id] <= 0) {
      errors.push(`The prior for ${id} must be a positive probability.`);
    }
  }
  const priorTotal = sum(suspectIds.map((id) => model.priors[id] ?? NaN));
  if (!Number.isFinite(priorTotal) || Math.abs(priorTotal - 1) > EPSILON) {
    errors.push("Model prior probabilities must sum to 1.");
  }

  const allClueIds = c.clues.map((clue) => clue.id);
  if (new Set(allClueIds).size !== allClueIds.length) errors.push("Clue identifiers must be unique.");
  const evidenceIds = Object.keys(model.evidence);
  for (const id of evidenceIds) {
    if (!allClueIds.includes(id)) errors.push(`Model evidence ${id} does not match a clue in this case.`);
    validateOutcomeTable(model.evidence[id]?.outcomes, suspectIds, `Evidence ${id}`, errors);
  }

  const groupedClues = new Set();
  for (const group of groups(c)) {
    if (!Array.isArray(group.clues) || group.clues.length < 2) {
      errors.push(`Dependency group ${group.id || "(unnamed)"} must contain at least two clues.`);
      continue;
    }
    if (!Array.isArray(group.states) || group.states.length < 1) {
      errors.push(`Dependency group ${group.id} must define at least one shared state.`);
      continue;
    }
    for (const clueId of group.clues) {
      if (!allClueIds.includes(clueId)) errors.push(`Dependency group ${group.id} refers to missing clue ${clueId}.`);
      if (groupedClues.has(clueId)) errors.push(`Clue ${clueId} appears in more than one dependency group.`);
      groupedClues.add(clueId);
      if (model.evidence[clueId]) errors.push(`Clue ${clueId} cannot have both independent and grouped likelihoods.`);
    }
    for (const id of suspectIds) {
      const statePriors = group.stateLikelihoods?.[id];
      if (!statePriors || Object.keys(statePriors).sort().join("|") !== [...group.states].sort().join("|")) {
        errors.push(`Dependency group ${group.id} must define each shared-state probability for ${id}.`);
      } else {
        for (const state of group.states) {
          if (!isProbability(statePriors[state])) errors.push(`Dependency group ${group.id}/${state}/${id} must be between 0 and 1.`);
        }
        if (Math.abs(sum(group.states.map((state) => statePriors[state])) - 1) > EPSILON) {
          errors.push(`Shared-state probabilities in ${group.id} for ${id} must sum to 1.`);
        }
      }
    }
    for (const clueId of group.clues) {
      const stateTables = group.observationLikelihoods?.[clueId];
      for (const state of group.states) {
        const table = stateTables?.[state];
        if (!table || !Object.keys(table).length) {
          errors.push(`Dependency group ${group.id} is missing outcomes for ${clueId}/${state}.`);
          continue;
        }
        validateOutcomeTable(table, suspectIds, `Dependency group ${group.id}/${clueId}/${state}`, errors);
      }
      const expected = Object.keys(stateTables?.[group.states[0]] || {}).sort().join("|");
      for (const state of group.states.slice(1)) {
        if (Object.keys(stateTables?.[state] || {}).sort().join("|") !== expected) {
          errors.push(`Outcomes for ${clueId} must be consistent across dependency states.`);
        }
      }
    }
  }

  for (const clue of c.clues) {
    const state = clue.observation ?? clue.state ?? "unknown";
    if (!NEUTRAL.has(state) && !outcomesFor(c, clue.id).includes(state)) {
      errors.push(`No scenario likelihoods are configured for observation “${state}” on clue ${clue.id}.`);
    }
  }
  return [...new Set(errors)];
}

export function priors(c) {
  const errors = validateModel(c);
  if (errors.length) throw new Error(errors[0]);
  return { ...c.model.priors };
}

export function recorded(c) {
  return c.clues.filter((clue) => (clue.observation ?? clue.state ?? "unknown") !== "unknown");
}

/** Informative observations only; inconclusive and uncertain records are neutral. */
export function observed(c) {
  return c.clues.filter((clue) => {
    const outcome = clue.observation ?? clue.state ?? "unknown";
    return !NEUTRAL.has(outcome);
  });
}

function observationMap(c, overrides = {}) {
  const result = {};
  for (const clue of c.clues) {
    const outcome = Object.prototype.hasOwnProperty.call(overrides, clue.id)
      ? overrides[clue.id]
      : (clue.observation ?? clue.state ?? "unknown");
    if (!NEUTRAL.has(outcome)) result[clue.id] = outcome;
  }
  return result;
}

function groupLogLikelihood(group, suspectId, observations) {
  const stateTerms = group.states.map((state) => {
    const statePrior = group.stateLikelihoods[suspectId][state];
    if (statePrior === 0) return -Infinity;
    const terms = [Math.log(statePrior)];
    for (const clueId of group.clues) {
      const outcome = observations[clueId];
      if (outcome === undefined) continue;
      const probability = group.observationLikelihoods[clueId][state][outcome]?.[suspectId];
      if (probability === undefined) throw new Error(`Missing likelihood for ${clueId}/${state}/${outcome}.`);
      if (probability === 0) return -Infinity;
      terms.push(Math.log(probability));
    }
    return sum(terms);
  });
  return logSumExp(stateTerms);
}

function logEvidence(c, suspectId, observations) {
  let total = 0;
  const grouped = new Set();
  for (const group of groups(c)) {
    if (!group.clues.some((id) => observations[id] !== undefined)) continue;
    const value = groupLogLikelihood(group, suspectId, observations);
    if (value === -Infinity) return value;
    total += value;
    group.clues.forEach((id) => grouped.add(id));
  }
  for (const [clueId, outcome] of Object.entries(observations)) {
    if (grouped.has(clueId)) continue;
    const probability = c.model.evidence[clueId]?.outcomes?.[outcome]?.[suspectId];
    if (probability === undefined) throw new Error(`Missing model likelihood for ${clueId}/${outcome}.`);
    if (probability === 0) return -Infinity;
    total += Math.log(probability);
  }
  return total;
}

function posteriorForObservations(c, observations) {
  const errors = validateModel(c);
  if (errors.length) throw new Error(errors[0]);
  const logs = c.suspects.map((suspect) => Math.log(c.model.priors[suspect.id]) + logEvidence(c, suspect.id, observations));
  const normalizer = logSumExp(logs);
  if (!Number.isFinite(normalizer)) throw new Error("The recorded observations are impossible under every suspect hypothesis in this model.");
  const result = {};
  c.suspects.forEach((suspect, index) => {
    result[suspect.id] = Math.exp(logs[index] - normalizer);
  });
  return result;
}

/** Posterior probabilities are recalculated from the full active observation set. */
export function posterior(c, overrides = {}) {
  return posteriorForObservations(c, observationMap(c, overrides));
}

export function entropy(distribution) {
  let h = 0;
  for (const probability of Object.values(distribution)) {
    if (probability > 0) h -= probability * Math.log2(probability);
  }
  return h;
}

/** Expected entropy reduction for a modeled, undiscovered clue. */
export function infoGain(c, clue) {
  const outcomes = outcomesFor(c, clue.id);
  if (!outcomes.length) return 0;
  const current = observationMap(c);
  const dist = posteriorForObservations(c, current);
  const logCurrent = {};
  c.suspects.forEach((suspect) => {
    logCurrent[suspect.id] = logEvidence(c, suspect.id, current);
  });
  const outcomeProbabilities = {};
  for (const outcome of outcomes) {
    const updated = { ...current, [clue.id]: outcome };
    const perSuspect = {};
    for (const suspect of c.suspects) {
      const before = logCurrent[suspect.id];
      const after = logEvidence(c, suspect.id, updated);
      perSuspect[suspect.id] = before === -Infinity
        ? 0
        : Math.exp(after - before);
    }
    outcomeProbabilities[outcome] = sum(c.suspects.map((suspect) => dist[suspect.id] * perSuspect[suspect.id]));
  }
  const expectedEntropy = sum(outcomes.map((outcome) => {
    const probability = outcomeProbabilities[outcome];
    if (probability <= 0) return 0;
    const next = {};
    c.suspects.forEach((suspect) => {
      const before = logCurrent[suspect.id];
      const after = logEvidence(c, suspect.id, { ...current, [clue.id]: outcome });
      next[suspect.id] = before === -Infinity ? 0 : dist[suspect.id] * Math.exp(after - before) / probability;
    });
    return probability * entropy(next);
  }));
  return Math.max(0, entropy(dist) - expectedEntropy);
}
