/** All DOM rendering. Every render reads the current case and redraws its region. */
import { priors, lik, update, observed, posterior, entropy, infoGain, likelihoodRatio } from "./bayes.js";
import { PRESETS, CASE_NAMES } from "./data/cases.js";
import { store, save, C } from "./store.js";
import { $, esc, letter, pct, clamp, COLORS } from "./util.js";

export function colorOf(c, sid){ const i = c.suspects.findIndex(s=>s.id===sid); return COLORS[i % COLORS.length]; }

export function renderAll(){
  const c = C();
  if (!c.suspects.find(s=>s.id===c.selected)) c.selected = c.suspects[0] ? c.suspects[0].id : null;
  const post = posterior(c);
  renderCaseSel(); renderHero(c, post); renderLineup(c, post); renderClues(c);
  renderWhy(c); renderNext(c, post); renderTrail(c); renderNet(c);
  save();
}

export function renderCaseSel(){
  $("#caseSel").innerHTML = Object.keys(PRESETS).map(k =>
    `<option value="${k}" ${k===store.current?"selected":""}>${esc(k==="blank" ? (store.cases.blank.title==="Untitled case" ? CASE_NAMES.blank : store.cases.blank.title) : CASE_NAMES[k])}</option>`).join("");
}

export function renderHero(c, post){
  $("#caseTitle").textContent = c.title;
  $("#caseBrief").textContent = c.brief;
  document.title = c.title + " · Mystery Solver";
  const v = $("#verdict");
  if (!c.suspects.length){ v.innerHTML = `<div class="lbl">No suspects yet</div><div class="who">Add someone to the lineup</div>`; return; }
  const sorted = c.suspects.slice().sort((a,b)=>post[b.id]-post[a.id]);
  const top = sorted[0], p = post[top.id], n = observed(c).length;
  const second = sorted[1] ? post[sorted[1].id] : 0;
  let mood;
  if (n === 0) mood = "No evidence checked yet, so this is just your prior.";
  else if (p < .35) mood = "The field is still wide open.";
  else if (p < .6) mood = "A lead is forming, but it isn’t safe to accuse.";
  else if (p < .85) mood = `A strong lead, ${(p/Math.max(second,1e-9)).toFixed(1)}× likelier than the next suspect.`;
  else mood = "The evidence points firmly at one person.";
  v.innerHTML = `<div class="lbl">Prime suspect after ${n} clue${n===1?"":"s"}</div>
    <div class="who">${esc(top.name)}</div>
    <div class="pct"><b>${pct(p)}%</b> likely the culprit. ${mood}</div>`;
}

export function renderLineup(c, post){
  const pr = priors(c);
  const lead = c.suspects.reduce((m,s)=>!m||post[s.id]>post[m.id]?s:m, null);
  $("#lineup").innerHTML = c.suspects.map(s => `
    <div class="suspect ${s.id===c.selected?"selected":""} ${lead&&s.id===lead.id&&observed(c).length?"leader":""}" data-sel="${s.id}" tabindex="0" role="button" aria-pressed="${s.id===c.selected}">
      <button class="btn quiet edit" data-editsus="${s.id}" aria-label="Edit ${esc(s.name)}">Edit</button>
      <div class="nm"><span class="dot" style="background:${colorOf(c,s.id)}"></span>${esc(s.name)}</div>
      <div class="rl">${esc(s.role)}</div>
      <div class="prob">${pct(post[s.id])}<small>%</small></div>
      <div class="meter"><i style="width:${(post[s.id]*100).toFixed(1)}%"></i></div>
      <label class="prior">Prior ${pct(pr[s.id])}%<input type="range" min="1" max="10" value="${s.prior}" data-prior="${s.id}" aria-label="Prior weight for ${esc(s.name)}"></label>
    </div>`).join("") + `<button class="suspect add-card" id="addSus">Add suspect</button>`;
}

export function renderClues(c){
  const box = $("#clues");
  if (!c.clues.length){ box.innerHTML = `<div class="empty">No clues on the board. Add one to start reasoning about who did it.</div>`; return; }
  box.innerHTML = c.clues.map((cl,i) => `
    <article class="clue ${cl.state}" id="clue-${cl.id}">
      <div class="ctop"><span class="tag">Exhibit ${letter(i)}</span><span class="rel">Source reliability ${Math.round(cl.rel*100)}%</span></div>
      <p class="ctext">${esc(cl.text)}</p>
      <div class="cfoot">
        <div class="seg" role="group" aria-label="Status of exhibit ${letter(i)}">
          <button data-state="unknown" data-clue="${cl.id}" aria-pressed="${cl.state==="unknown"}">Unchecked</button>
          <button class="f" data-state="present" data-clue="${cl.id}" aria-pressed="${cl.state==="present"}">Found</button>
          <button data-state="absent" data-clue="${cl.id}" aria-pressed="${cl.state==="absent"}">Not found</button>
        </div>
        <button class="btn quiet" data-editclue="${cl.id}">Edit likelihoods</button>
      </div>
    </article>`).join("");
}

export function renderWhy(c){
  const s = c.suspects.find(x=>x.id===c.selected);
  const ul = $("#why");
  if (!s){ $("#whyTitle").textContent = "Why this suspect"; $("#whySub").textContent = "Add a suspect to see how the evidence bears on them."; ul.innerHTML=""; return; }
  $("#whyTitle").textContent = "The case against " + s.name;
  const obs = observed(c);
  if (!obs.length){ $("#whySub").textContent = "Mark a clue as found or not found to see how it bears on this suspect."; ul.innerHTML=""; return; }
  $("#whySub").textContent = "Bars right of centre point toward this suspect; bars left point away.";
  const idx = id => c.clues.findIndex(x=>x.id===id);
  ul.innerHTML = obs.map(cl => {
    const lr = likelihoodRatio(c, cl, s.id), l2 = clamp(Math.log2(lr), -4, 4), w = Math.abs(l2)/4*50;
    const bar = l2 >= 0 ? `left:50%;width:${w}%;background:var(--string)` : `right:50%;width:${w}%;background:var(--muted)`;
    const txt = lr >= 1 ? `${lr.toFixed(1)}× toward` : `${(1/lr).toFixed(1)}× against`;
    return `<li title="${esc(cl.text)}"><span class="ex">${letter(idx(cl.id))} ${cl.state==="present"?"✓":"✗"}</span><div class="diverge"><i style="${bar}"></i></div><span class="lr">${txt}</span></li>`;
  }).join("");
}

export function renderNext(c, post){
  const ul = $("#next");
  const un = c.clues.map((cl,i)=>({cl,i})).filter(x=>x.cl.state==="unknown");
  if (!un.length || c.suspects.length < 2){ ul.innerHTML = `<li style="display:block;color:var(--muted)">${c.clues.length ? "Every clue has been checked." : "Add clues to get suggestions."}</li>`; return; }
  const H = entropy(post);
  const ranked = un.map(x=>({...x, g:infoGain(post, x.cl)})).sort((a,b)=>b.g-a.g).slice(0,3);
  ul.innerHTML = ranked.map(x => `<li><span class="tag">${letter(x.i)}</span>
      <button data-goto="${x.cl.id}">${esc(x.cl.text)}</button>
      <span class="bits">${x.g.toFixed(2)} bits${H>0?`, ${Math.round(x.g/H*100)}%`:""}</span></li>`).join("");
}

export function renderTrail(c){
  const ul = $("#trail"), obs = observed(c);
  if (!obs.length){ ul.innerHTML = `<li style="color:var(--muted)">Nothing yet. The trail fills in as you mark clues.</li>`; return; }
  let d = priors(c);
  const stack = dist => `<div class="stack">${c.suspects.map(s=>`<i style="width:${(dist[s.id]*100).toFixed(2)}%;background:${colorOf(c,s.id)}" title="${esc(s.name)} ${pct(dist[s.id])}%"></i>`).join("")}</div>`;
  let html = `<li><div class="step"><span class="n">0</span><span>Priors only</span></div>${stack(d)}</li>`;
  obs.forEach((cl, k) => {
    const prev = d; d = update(d, cl, cl.state);
    let up=null, down=null;
    c.suspects.forEach(s => { const f = d[s.id]/prev[s.id]; if(!up||f>up.f) up={s,f}; if(!down||f<down.f) down={s,f}; });
    const i = c.clues.findIndex(x=>x.id===cl.id);
    html += `<li><div class="step"><span class="n">${k+1}</span><span>Exhibit ${letter(i)} ${cl.state==="present"?"found":"not found"}</span></div>${stack(d)}
      <div class="note">${up.f>1.05?`${esc(up.s.name)} ×${up.f.toFixed(2)}`:"Little change"}${down.f<.95?`; ${esc(down.s.name)} ×${down.f.toFixed(2)}`:""}</div></li>`;
  });
  ul.innerHTML = html;
}

export function renderNet(c){
  const n = c.clues.length, col = 120, W = Math.max(680, n*col + 60), H = 330;
  const rx = W/2, ry = 52;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue("--ink").trim(), rule = css.getPropertyValue("--rule").trim(),
        str = css.getPropertyValue("--string").trim(), card = css.getPropertyValue("--card").trim(),
        muted = css.getPropertyValue("--muted").trim(), tag = css.getPropertyValue("--tag").trim();
  const x0 = (W - n*col)/2 + col/2;
  let edges = "", nodes = "";
  c.clues.forEach((cl,i) => {
    const x = x0 + i*col, fy = 170, oy = 262, on = cl.state !== "unknown";
    const sc = on ? str : rule, sw = on ? 2.2 : 1.2, dash = on ? "" : `stroke-dasharray="4 4"`;
    edges += `<path d="M${rx},${ry+22} C${rx},${(ry+fy)/2} ${x},${(ry+fy)/2} ${x},${fy-22}" fill="none" stroke="${sc}" stroke-width="${sw}" ${dash}/>`;
    edges += `<line x1="${x}" y1="${fy+22}" x2="${x}" y2="${oy-18}" stroke="${sc}" stroke-width="${sw}" ${dash}/>`;
    nodes += `<circle cx="${x}" cy="${fy}" r="22" fill="${card}" stroke="${on?str:muted}" stroke-width="1.5"/>
      <text x="${x}" y="${fy+5}" text-anchor="middle" font-family="Courier Prime, monospace" font-weight="700" font-size="14" fill="${ink}">${letter(i)}</text>
      <text x="${x+28}" y="${fy-14}" font-size="11" fill="${muted}">fact</text>`;
    const lab = cl.state==="present" ? "found" : cl.state==="absent" ? "not found" : "unchecked";
    const fill = cl.state==="present" ? tag : card;
    nodes += `<g class="obs" data-cycle="${cl.id}" style="cursor:pointer" tabindex="0" role="button" aria-label="Exhibit ${letter(i)} report: ${lab}. Activate to change.">
      <rect x="${x-46}" y="${oy-18}" width="92" height="36" rx="3" fill="${fill}" stroke="${on?str:muted}" stroke-width="1.5"/>
      <text x="${x}" y="${oy-1}" text-anchor="middle" font-size="12" font-weight="600" fill="${cl.state==="present"?"#2A2208":ink}">${letter(i)} report</text>
      <text x="${x}" y="${oy+12}" text-anchor="middle" font-size="10.5" fill="${cl.state==="present"?"#2A2208":muted}">${lab} · ${Math.round(cl.rel*100)}%</text></g>`;
  });
  const root = `<rect x="${rx-70}" y="${ry-22}" width="140" height="44" rx="22" fill="${ink}"/>
    <text x="${rx}" y="${ry+6}" text-anchor="middle" font-size="16" font-weight="800" fill="${card}">Culprit</text>
    <text x="${rx+80}" y="${ry+4}" font-size="11" fill="${muted}">${c.suspects.length} possible values</text>`;
  const empty = n ? "" : `<text x="${rx}" y="190" text-anchor="middle" font-size="14" fill="${muted}">Add a clue to grow the network.</text>`;
  $("#net").innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Spectral, Georgia, serif" role="img" aria-label="Bayesian network: culprit node linked to ${n} hidden facts, each with an observed report">${edges}${root}${nodes}${empty}</svg>`;
}
