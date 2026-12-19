/** All DOM rendering. Every render reads the current case and redraws its region. */
import { priors, observed, recorded, posterior, entropy, infoGain, validateModel } from "./bayes.js";
import { PRESETS } from "./data/cases.js";
import { store, save, C } from "./store.js";
import { $, esc, COLORS } from "./util.js";
import { t, num, P, ex, caseTitle, caseBrief, susName, susRole, clueText, caseName } from "./i18n.js";

export function colorOf(c, sid) {
  const i = c.suspects.findIndex((s) => s.id === sid);
  return COLORS[i % COLORS.length];
}

function getResults(c) {
  const errors = validateModel(c);
  if (errors.length) return { error: errors.join(" ") };
  try {
    return { post: posterior(c), prior: priors(c) };
  } catch (error) {
    return { error: error.message };
  }
}

function outcomeLabel(outcome) {
  const key = `outcome_${outcome}`;
  return t(key) === key ? outcome : t(key);
}

export function renderAll() {
  const c = C();
  if (!c.suspects.find((s) => s.id === c.selected)) c.selected = c.suspects[0]?.id ?? null;
  const results = getResults(c);
  renderCaseSel();
  renderHero(c, results);
  renderLineup(c, results);
  renderClues(c);
  renderEvidence(c);
  renderWhy(c, results);
  renderNext(c, results);
  renderTrail(c, results);
  renderNet(c);
  save();
}

export function renderCaseSel() {
  $("#caseSel").innerHTML = Object.keys(PRESETS).map((key) =>
    `<option value="${key}" ${key === store.current ? "selected" : ""}>${esc(caseName(key))}</option>`).join("");
}

export function renderHero(c, results) {
  $("#caseTitle").textContent = caseTitle(c);
  $("#caseBrief").textContent = caseBrief(c);
  document.title = `${caseTitle(c)} · ${t("appName")}`;
  const verdict = $("#verdict");
  if (results.error) {
    verdict.innerHTML = `<div class="lbl">${t("modelErrorTitle")}</div><p class="model-error">${esc(results.error)}</p>`;
    return;
  }
  if (!c.suspects.length) {
    verdict.innerHTML = `<div class="lbl">${t("noSus")}</div><div class="who">${t("noSusHint")}</div>`;
    return;
  }
  const sorted = c.suspects.slice().sort((a, b) => results.post[b.id] - results.post[a.id]);
  const top = sorted[0];
  verdict.innerHTML = `<div class="lbl">${t("resultLabel", { n: num(observed(c).length) })}</div>
    <div class="who">${esc(susName(top))}</div>
    <div class="pct">${t("likelyCulprit", { p: P(results.post[top.id]) })}</div>
    <p class="disclaimer">${t("modelDisclaimer")}</p>`;
}

export function renderLineup(c, results) {
  const sorted = c.suspects.slice().sort((a, b) =>
    results.post ? results.post[b.id] - results.post[a.id] : 0);
  $("#lineup").innerHTML = sorted.map((suspect, index) => {
    const probability = results.post?.[suspect.id];
    const prior = results.prior?.[suspect.id];
    const delta = probability === undefined ? "" : `${probability - prior >= 0 ? "+" : ""}${num(((probability - prior) * 100).toFixed(1))}`;
    return `<article class="suspect ${suspect.id === c.selected ? "selected" : ""}" data-sel="${esc(suspect.id)}" tabindex="0" role="button" aria-pressed="${suspect.id === c.selected}">
      <button class="btn quiet edit" data-editsus="${esc(suspect.id)}" aria-label="${esc(t("editName", { name: susName(suspect) }))}">${t("edit")}</button>
      <div class="rank">${t("rank", { n: num(index + 1) })}</div>
      <div class="nm"><span class="dot" style="background:${colorOf(c, suspect.id)}"></span>${esc(susName(suspect))}</div>
      <div class="rl">${esc(susRole(suspect))}</div>
      <div class="prob">${probability === undefined ? "—" : P(probability)}${probability === undefined ? "" : "<small>%</small>"}</div>
      <div class="meter" role="img" aria-label="${probability === undefined ? esc(t("unavailable")) : `${esc(P(probability))}%`}"><i style="width:${probability === undefined ? 0 : (probability * 100).toFixed(1)}%;background:${colorOf(c, suspect.id)}"></i></div>
      <div class="compare">${prior === undefined ? esc(t("modelUnavailable")) : esc(t("beforeAfter", { before: P(prior), after: P(probability), delta }))}</div>
    </article>`;
  }).join("") + `<button class="suspect add-card" id="addSus">${t("addSus")}</button>`;
}

export function renderClues(c) {
  const box = $("#clues");
  if (!c.clues.length) {
    box.innerHTML = `<div class="empty">${t("noClues")}</div>`;
    return;
  }
  box.innerHTML = c.clues.map((clue, index) => {
    const outcomes = Object.keys(c.model?.evidence?.[clue.id]?.outcomes || {});
    const group = c.model?.dependencies?.find((item) => item.clues.includes(clue.id));
    const modelOutcomes = outcomes.length
      ? outcomes
      : Object.keys(group?.observationLikelihoods?.[clue.id]?.[group.states[0]] || {});
    const observation = clue.observation ?? clue.state ?? "unknown";
    const associations = Array.isArray(clue.association) ? clue.association : [];
    const options = [["unknown", t("notExamined")], ...modelOutcomes.map((item) => [item, outcomeLabel(item)]),
      ["uncertain", t("outcome_uncertain")], ["inconclusive", t("outcome_inconclusive")]];
    const uniqueOptions = [...new Map(options.map((item) => [item[0], item])).values()];
    return `<article class="clue ${observation !== "unknown" ? "recorded" : ""}" id="clue-${esc(clue.id)}">
      <div class="ctop"><span class="tag">${t("exhibit", { x: ex(index) })}</span>
        <button class="btn quiet clue-edit" data-editclue="${esc(clue.id)}">${t("editClue")}</button></div>
      <h3 class="ctext">${esc(clueText(clue))}</h3>
      ${clue.context ? `<p class="clue-context">${esc(clue.context)}</p>` : ""}
      <div class="investigation">
        <label class="field-inline"><span>${t("observationLabel")}</span>
          <select data-observation="${esc(clue.id)}" aria-label="${esc(t("observationLabel"))}">
            ${uniqueOptions.map(([value, label]) => `<option value="${esc(value)}" ${observation === value ? "selected" : ""}>${esc(label)}</option>`).join("")}
          </select>
        </label>
        <fieldset class="association"><legend>${t("associationLabel")}</legend>
          <label><input type="checkbox" data-assoc-unknown="${esc(clue.id)}" ${associations.length ? "" : "checked"}> ${t("associationUnknown")}</label>
          ${c.suspects.map((suspect) => `<label><input type="checkbox" data-assoc="${esc(clue.id)}" value="${esc(suspect.id)}" ${associations.includes(suspect.id) ? "checked" : ""}> ${esc(susName(suspect))}</label>`).join("")}
        </fieldset>
      </div>
      <p class="association-note">${t("associationNote")}</p>
      ${modelOutcomes.length ? "" : `<p class="model-missing">${t("clueModelMissing")}</p>`}
    </article>`;
  }).join("");
}

export function renderEvidence(c) {
  const list = $("#evidenceList");
  const items = recorded(c);
  if (!items.length) {
    list.innerHTML = `<li class="muted">${t("evidenceEmpty")}</li>`;
    return;
  }
  list.innerHTML = items.map((clue) => {
    const index = c.clues.findIndex((item) => item.id === clue.id);
    const association = clue.association?.length
      ? clue.association.map((id) => c.suspects.find((suspect) => suspect.id === id)).filter(Boolean).map(susName).join(", ")
      : t("associationUnknown");
    const observation = clue.observation ?? clue.state ?? "unknown";
    const informative = !["unknown", "uncertain", "inconclusive"].includes(observation);
    return `<li><span class="tag">${t("exhibit", { x: ex(index) })}</span>
      <div><strong>${esc(outcomeLabel(observation))}</strong><p>${esc(clueText(clue))}</p>
      <small>${t(informative ? "usedInCalculation" : "neutralObservation")} · ${t("associatedWith", { names: esc(association) })}</small></div>
      <button class="btn quiet" data-remove-observation="${esc(clue.id)}">${t("removeObservation")}</button></li>`;
  }).join("");
}

export function renderWhy(c, results) {
  const selected = c.suspects.find((suspect) => suspect.id === c.selected);
  const ul = $("#why");
  if (!selected) {
    $("#whyTitle").textContent = t("whyH");
    $("#whySub").textContent = t("whyNoSus");
    ul.innerHTML = "";
    return;
  }
  $("#whyTitle").textContent = t("caseAgainst", { name: susName(selected) });
  if (results.error) {
    $("#whySub").textContent = t("modelUnavailable");
    ul.innerHTML = `<li class="model-error">${esc(results.error)}</li>`;
    return;
  }
  const items = recorded(c);
  if (!items.length) {
    $("#whySub").textContent = t("whyNoObs");
    ul.innerHTML = "";
    return;
  }
  $("#whySub").textContent = t("whySub");
  const all = results.post;
  ul.innerHTML = items.map((clue) => {
    const current = clue.observation ?? clue.state ?? "unknown";
    const comparison = posterior(c, { [clue.id]: "unknown" });
    const change = (all[selected.id] - comparison[selected.id]) * 100;
    const direction = change > 0.05 ? "increased" : change < -0.05 ? "decreased" : "unchanged";
    const idx = c.clues.findIndex((item) => item.id === clue.id);
    return `<li><span class="ex">${ex(idx)}</span><div><strong>${esc(outcomeLabel(current))}</strong>
      <p>${esc(clueText(clue))}</p><small>${t("observationImpact", { name: esc(susName(selected)), direction: t(direction), points: num(Math.abs(change).toFixed(1)) })}</small></div></li>`;
  }).join("");
}

export function renderNext(c, results) {
  const ul = $("#next");
  if (results.error) {
    ul.innerHTML = `<li class="muted">${t("modelUnavailable")}</li>`;
    return;
  }
  const undiscovered = c.clues.map((clue, index) => ({ clue, index }))
    .filter(({ clue }) => (clue.observation ?? clue.state ?? "unknown") === "unknown");
  if (!undiscovered.length || c.suspects.length < 2) {
    ul.innerHTML = `<li class="muted">${c.clues.length ? t("allChecked") : t("addForTips")}</li>`;
    return;
  }
  const ranked = undiscovered.map((item) => ({ ...item, gain: infoGain(c, item.clue) }))
    .filter((item) => item.gain > 1e-8)
    .sort((a, b) => b.gain - a.gain).slice(0, 3);
  if (!ranked.length) {
    ul.innerHTML = `<li class="muted">${t("noModelSuggestions")}</li>`;
    return;
  }
  const currentEntropy = entropy(results.post);
  ul.innerHTML = ranked.map(({ clue, index, gain }) => `<li><span class="tag">${ex(index)}</span>
    <button data-goto="${esc(clue.id)}">${esc(clueText(clue))}</button>
    <span class="bits">${t("bits", { x: num(gain.toFixed(2)) })}${currentEntropy ? ` · ${num(Math.round(gain / currentEntropy * 100))}%` : ""}</span>
    <small>${t("suggestionNote")}</small></li>`).join("");
}

export function renderTrail(c, results) {
  const list = $("#trail");
  if (results.error) {
    list.innerHTML = `<li class="model-error">${esc(results.error)}</li>`;
    return;
  }
  const items = observed(c);
  if (!items.length) {
    list.innerHTML = `<li class="muted">${t("trailEmpty")}</li>`;
    return;
  }
  const priorsOnly = results.prior;
  const stack = (distribution) => `<div class="stack">${c.suspects.map((suspect) =>
    `<i style="width:${(distribution[suspect.id] * 100).toFixed(2)}%;background:${colorOf(c, suspect.id)}" title="${esc(susName(suspect))} ${P(distribution[suspect.id])}%"></i>`).join("")}</div>`;
  let html = `<li><div class="step">${t("priorsOnly")}</div>${stack(priorsOnly)}</li>`;
  items.forEach((clue, step) => {
    const active = {};
    for (const [index, item] of items.slice(0, step + 1).entries()) {
      active[item.id] = item.observation ?? item.state;
    }
    const current = posterior(c, Object.fromEntries(c.clues.map((item) => [item.id, active[item.id] || "unknown"])));
    const index = c.clues.findIndex((item) => item.id === clue.id);
    html += `<li><div class="step">${t("stepEvidence", { n: num(step + 1), x: ex(index), outcome: esc(outcomeLabel(clue.observation ?? clue.state)) })}</div>
      ${stack(current)}<div class="note">${t("recalculatedFrom", { n: num(step + 1) })}</div></li>`;
  });
  list.innerHTML = html;
}

export function renderNet(c) {
  const n = c.clues.length, col = 120, width = Math.max(680, n * col + 60), height = 300;
  const rootX = width / 2, rootY = 48;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue("--ink").trim(), rule = css.getPropertyValue("--rule").trim();
  const string = css.getPropertyValue("--string").trim(), card = css.getPropertyValue("--card").trim();
  const muted = css.getPropertyValue("--muted").trim(), tag = css.getPropertyValue("--tag").trim();
  const x0 = (width - n * col) / 2 + col / 2;
  let edges = "", nodes = "";
  c.clues.forEach((clue, index) => {
    const x = x0 + index * col, evidenceY = 160, observationY = 250;
    const outcome = clue.observation ?? clue.state ?? "unknown";
    const active = outcome !== "unknown" && outcome !== "uncertain" && outcome !== "inconclusive";
    const stroke = active ? string : rule, dash = active ? "" : `stroke-dasharray="4 4"`;
    edges += `<path d="M${rootX},${rootY + 22} C${rootX},${(rootY + evidenceY) / 2} ${x},${(rootY + evidenceY) / 2} ${x},${evidenceY - 22}" fill="none" stroke="${stroke}" stroke-width="${active ? 2.2 : 1.2}" ${dash}/>`;
    edges += `<line x1="${x}" y1="${evidenceY + 22}" x2="${x}" y2="${observationY - 18}" stroke="${stroke}" stroke-width="${active ? 2.2 : 1.2}" ${dash}/>`;
    nodes += `<circle cx="${x}" cy="${evidenceY}" r="22" fill="${card}" stroke="${active ? string : muted}" stroke-width="1.5"/>
      <text x="${x}" y="${evidenceY + 5}" text-anchor="middle" font-weight="700" font-size="14" fill="${ink}">${ex(index)}</text>`;
    const label = outcome === "unknown" ? t("notExamined") : outcomeLabel(outcome);
    nodes += `<g><rect x="${x - 50}" y="${observationY - 18}" width="100" height="36" rx="3" fill="${active ? tag : card}" stroke="${active ? string : muted}" stroke-width="1.5"/>
      <text x="${x}" y="${observationY + 4}" text-anchor="middle" font-size="11" font-weight="600" fill="${active ? "#2A2208" : ink}">${esc(label)}</text></g>`;
  });
  const root = `<rect x="${rootX - 70}" y="${rootY - 22}" width="140" height="44" rx="22" fill="${ink}"/>
    <text x="${rootX}" y="${rootY + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="${card}">${t("culprit")}</text>`;
  const empty = n ? "" : `<text x="${rootX}" y="190" text-anchor="middle" font-size="14" fill="${muted}">${t("growNet")}</text>`;
  $("#net").innerHTML = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="font-family:var(--serif)" role="img" aria-label="${t("netAria", { n: num(n) })}">${edges}${root}${nodes}${empty}</svg>`;
}
