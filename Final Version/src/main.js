/** Entry point: wires up investigation controls and dialogs, then draws the first frame. */
import { store, save, C, freshCase } from "./store.js";
import { $, esc, uid } from "./util.js";
import { renderAll } from "./render.js";
import { lang, setLang, t, applyStatic, caseTitle, caseBrief, susName, susRole, clueText } from "./i18n.js";

function setObservation(id, observation) {
  const clue = C().clues.find((item) => item.id === id);
  if (!clue) return;
  clue.observation = observation;
  clue.state = observation;
  renderAll();
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const editClue = target.closest("[data-editclue]");
  if (editClue) { openClue(editClue.dataset.editclue); return; }
  const editSuspect = target.closest("[data-editsus]");
  if (editSuspect) { event.stopPropagation(); openSuspect(editSuspect.dataset.editsus); return; }
  if (target.closest("#addSus")) { openSuspect(null); return; }
  const go = target.closest("[data-goto]");
  if (go) {
    const element = document.getElementById(`clue-${go.dataset.goto}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.querySelector("[data-observation]")?.focus({ preventScroll: true });
    }
    return;
  }
  const remove = target.closest("[data-remove-observation]");
  if (remove) { setObservation(remove.dataset.removeObservation, "unknown"); return; }
  if (target.closest("input,select,textarea")) return;
  const selected = target.closest("[data-sel]");
  if (selected) { C().selected = selected.dataset.sel; renderAll(); }
});

document.addEventListener("keydown", (event) => {
  if ((event.key !== "Enter" && event.key !== " ") || !(event.target instanceof Element)) return;
  const selected = event.target.closest("[data-sel]");
  if (selected) { event.preventDefault(); C().selected = selected.dataset.sel; renderAll(); }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
  if (target instanceof HTMLSelectElement && target.dataset.observation) {
    setObservation(target.dataset.observation, target.value);
    return;
  }
  if (target.dataset.assocUnknown) {
    const clue = C().clues.find((item) => item.id === target.dataset.assocUnknown);
    if (clue) clue.association = [];
    renderAll();
    return;
  }
  if (target.dataset.assoc) {
    const clue = C().clues.find((item) => item.id === target.dataset.assoc);
    if (!clue) return;
    const association = new Set(clue.association || []);
    if (target.checked) association.add(target.value);
    else association.delete(target.value);
    clue.association = [...association];
    renderAll();
  }
});

$("#caseSel").addEventListener("change", (event) => { store.current = event.target.value; renderAll(); });
$("#clearEv").addEventListener("click", () => {
  C().clues.forEach((clue) => { clue.observation = "unknown"; clue.state = "unknown"; });
  renderAll();
});
$("#resetCase").addEventListener("click", () => {
  if (confirm(t("confirmReset"))) { store.cases[store.current] = freshCase(store.current); renderAll(); }
});

let editingClue = null;
function openClue(id) {
  const c = C();
  editingClue = id
    ? c.clues.find((item) => item.id === id)
    : { id: uid("c"), text: "", context: "", state: "unknown", observation: "unknown", association: [], isNew: true };
  $("#clueDlgTitle").textContent = t(editingClue.isNew ? "addClue" : "editClue");
  $("#clueDel").style.visibility = editingClue.isNew ? "hidden" : "visible";
  $("#clueModelHint").hidden = !editingClue.isNew;
  $("#clueText").value = clueText(editingClue);
  $("#clueContext").value = editingClue.context || "";
  $("#clueDlg").showModal();
  $("#clueText").focus();
}
$("#clueCancel").addEventListener("click", () => $("#clueDlg").close());
$("#clueSave").addEventListener("click", () => {
  const text = $("#clueText").value.trim();
  if (!text) {
    $("#clueText").focus();
    $("#clueText").placeholder = t("clueNeedsText");
    return;
  }
  const c = C();
  editingClue.text = text;
  editingClue.context = $("#clueContext").value.trim();
  if (editingClue.isNew) {
    delete editingClue.isNew;
    c.clues.push(editingClue);
  }
  $("#clueDlg").close();
  renderAll();
});
$("#clueDel").addEventListener("click", () => {
  const c = C();
  c.clues = c.clues.filter((clue) => clue.id !== editingClue.id);
  if (c.model?.evidence) delete c.model.evidence[editingClue.id];
  if (c.model?.dependencies) {
    c.model.dependencies = c.model.dependencies.filter((group) => !group.clues.includes(editingClue.id));
  }
  $("#clueDlg").close();
  renderAll();
});
$("#addClue").addEventListener("click", () => openClue(null));

let editingSuspect = null;
function openSuspect(id) {
  const c = C();
  editingSuspect = id
    ? c.suspects.find((item) => item.id === id)
    : { id: uid("s"), name: "", role: "", isNew: true };
  $("#susDlgTitle").textContent = t(editingSuspect.isNew ? "addSus" : "editSus");
  $("#susDel").style.visibility = editingSuspect.isNew ? "hidden" : "visible";
  $("#susName").value = susName(editingSuspect);
  $("#susRole").value = susRole(editingSuspect);
  $("#susModelHint").hidden = !editingSuspect.isNew;
  $("#susDlg").showModal();
  $("#susName").focus();
}
$("#susCancel").addEventListener("click", () => $("#susDlg").close());
$("#susSave").addEventListener("click", () => {
  const name = $("#susName").value.trim();
  if (!name) {
    $("#susName").focus();
    $("#susName").placeholder = t("susNeedsName");
    return;
  }
  editingSuspect.name = name;
  editingSuspect.role = $("#susRole").value.trim();
  const c = C();
  if (editingSuspect.isNew) {
    delete editingSuspect.isNew;
    c.suspects.push(editingSuspect);
    c.selected = editingSuspect.id;
  }
  $("#susDlg").close();
  renderAll();
});
$("#susDel").addEventListener("click", () => {
  const c = C();
  if (c.suspects.length <= 1) { alert(t("needOneSus")); return; }
  c.suspects = c.suspects.filter((suspect) => suspect.id !== editingSuspect.id);
  if (c.model?.priors) {
    delete c.model.priors[editingSuspect.id];
    const total = Object.values(c.model.priors).reduce((sum, value) => sum + value, 0);
    for (const id of Object.keys(c.model.priors)) c.model.priors[id] /= total;
  }
  for (const evidence of Object.values(c.model?.evidence || {})) {
    for (const row of Object.values(evidence.outcomes || {})) delete row[editingSuspect.id];
  }
  for (const group of c.model?.dependencies || []) {
    delete group.stateLikelihoods[editingSuspect.id];
    for (const states of Object.values(group.observationLikelihoods)) {
      for (const outcomes of Object.values(states)) {
        for (const row of Object.values(outcomes)) delete row[editingSuspect.id];
      }
    }
  }
  c.clues.forEach((clue) => { clue.association = (clue.association || []).filter((id) => id !== editingSuspect.id); });
  if (c.selected === editingSuspect.id) c.selected = c.suspects[0].id;
  $("#susDlg").close();
  renderAll();
});

$("#editCase").addEventListener("click", () => {
  $("#caseTitleIn").value = caseTitle(C());
  $("#caseBriefIn").value = caseBrief(C());
  $("#caseDlg").showModal();
});
$("#caseCancel").addEventListener("click", () => $("#caseDlg").close());
$("#caseSave").addEventListener("click", () => {
  const c = C(), title = $("#caseTitleIn").value.trim(), brief = $("#caseBriefIn").value.trim();
  if (title) c.title = title;
  c.brief = brief;
  $("#caseDlg").close();
  renderAll();
});

$("#langBtn").addEventListener("click", () => {
  setLang(lang === "bn" ? "en" : "bn");
  applyStatic();
  renderAll();
});
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => renderAll());
applyStatic();
renderAll();
