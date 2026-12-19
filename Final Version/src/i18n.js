/** Interface language: English (default) or Bangla. Strings, digits, exhibit letters and preset text. */
import { PRESETS, CASE_NAMES } from "./data/cases.js";
import { PRESETS_BN, CASE_NAMES_BN } from "./data/cases.bn.js";
import { store } from "./store.js";
import { letter, pct } from "./util.js";

const LANG_KEY = "mystery-solver-lang";

const STRINGS = {
  en: {
    appName: "Mystery Solver",
    brand: "Mystery Solver <span>/</span> Bangladesh casebook",
    langBtn: "বাংলা", langBtnLabel: "বাংলায় দেখুন",
    caseLbl: "Case", editCase: "Edit case", clearEv: "Clear evidence", resetCase: "Reset case",
    lineupH: "The lineup",
    lineupSub: "Suspects ranked by model-calculated probability. Select a suspect to see how recorded observations affect the result.",
    boardH: "Evidence board",
    boardSub: "Record what an investigation actually found and who or what the clue relates to. Association alone does not establish guilt.",
    addClue: "Add clue", whyH: "Why this suspect",
    nextH: "Check next",
    nextSub: "Clues ranked by their expected reduction in uncertainty. A recommendation does not imply any suspect is guilty.",
    trailH: "Before and after", trailSub: "A before-and-after view recalculated from each prefix of the current observations.",
    netH: "The network",
    netSub: "The configured Bayesian model links culprit hypotheses to evidence and recorded observations. Solid paths show informative observations.",
    how1: "<strong style=\"color:var(--ink)\">Model-based estimates.</strong> Scenario-defined priors and conditional probability tables determine how likely each observation is under each suspect hypothesis. The app recalculates the posterior from the complete set of active observations. Shared-latent dependency groups are marginalized jointly instead of treating related clues as independent.",
    how2: "These results are estimates from the configured model, not definitive proof. Suspect associations are context only; the recorded observation and model determine its effect.",
    editClue: "Edit clue", clueTextLbl: "Clue description", contextLbl: "Relevant context",
    delClue: "Delete clue", cancel: "Cancel", saveClue: "Save clue",
    editSus: "Edit suspect", addSus: "Add suspect", nameLbl: "Name", roleLbl: "Role or motive",
    delSus: "Remove suspect", saveSus: "Save suspect",
    caseTitleLbl: "Case title", briefLbl: "Brief", saveCase: "Save case",
    confirmReset: "Reset this case to its original suspects and clues? Your edits will be lost.",
    addSusFirst: "Add suspects first.", clueNeedsText: "Describe the clue before saving.",
    susNeedsName: "Give the suspect a name.", needOneSus: "A case needs at least one suspect.",
    noSus: "No suspects yet", noSusHint: "Add someone to the lineup",
    mood0: "No evidence checked yet, so this is just your prior.",
    mood1: "The field is still wide open.",
    mood2: "A lead is forming, but it isn’t safe to accuse.",
    mood3: "A strong lead, {x}× likelier than the next suspect.",
    mood4: "The evidence points firmly at one person.",
    resultLabel: n => `Current model results · ${n} informative observations`,
    likelyCulprit: "<b>{p}%</b> model-estimated probability.",
    edit: "Edit", editName: "Edit {name}", priorPct: "Prior {p}%", priorFor: "Prior weight for {name}",
    noClues: "No clues on the board. Add a clue description; Bayesian results require scenario-defined likelihoods.",
    exhibit: "Exhibit {x}",
    caseAgainst: "The case against {name}",
    whyNoSus: "Add a suspect to see how the evidence bears on them.",
    whyNoObs: "Record a factual observation to see its modeled impact for this suspect.",
    allChecked: "Every clue has been investigated.", addForTips: "Add modeled clues to get suggestions.",
    bits: "{x} bits",
    trailEmpty: "No modeled observations yet. The comparison updates as you record findings.",
    priorsOnly: "Before evidence",
    littleChange: "Little change",
    fact: "fact", lowFound: "found", lowNotFound: "not found", lowUnchecked: "unchecked",
    report: "{x} report", reportAria: "Exhibit {x} report: {s}. Activate to change.",
    culprit: "Culprit", growNet: "Add a clue to grow the network.",
    netAria: "Bayesian network with {n} evidence clues",
    modelDisclaimer: "A model-based estimate, not definitive proof of guilt.",
    modelErrorTitle: "Results unavailable: check the scenario model",
    modelUnavailable: "Reliable results are unavailable until the scenario model is complete and valid.",
    unavailable: "Unavailable", beforeAfter: "Prior {before}% → now {after}% ({delta} pp)",
    rank: "Rank {n}", notExamined: "Not examined", observationLabel: "Factual observation",
    associationLabel: "Associated with (context only)", associationUnknown: "Unknown / not established",
    associationNote: "Choosing a suspect association does not increase their guilt probability.",
    clueModelMissing: "This clue has no configured likelihoods, so it cannot affect Bayesian results.",
    observationImpact: "For {name}, this observation {direction} the estimate by {points} percentage points versus excluding it.",
    increased: "increased", decreased: "decreased", unchanged: "did not change",
    outcome_match: "Match", outcome_noMatch: "No match", outcome_partial: "Partial match",
    outcome_uncertain: "Uncertain", outcome_inconclusive: "Inconclusive", outcome_unknown: "Not examined",
    evidenceH: "Evidence in the model", evidenceSub: "All currently recorded observations, including uncertain or inconclusive results.",
    evidenceEmpty: "No observations recorded.", associatedWith: "Associated with: {names}",
    usedInCalculation: "Used in calculation", neutralObservation: "Neutral; not used in calculation",
    removeObservation: "Remove", whySub: "How each recorded observation changed this suspect’s model-based estimate.",
    noModelSuggestions: "No uninvestigated clue has a valid model for a useful recommendation.",
    suggestionNote: "May reduce uncertainty; it does not imply guilt.",
    stepEvidence: "After {n}: exhibit {x} — {outcome}",
    recalculatedFrom: "Recalculated from all {n} observations in this step.",
    newClueModelNote: "New clues need scenario-defined likelihoods before they can affect Bayesian results.",
    newSuspectModelNote: "Adding a suspect requires updating this case’s scenario model before results can be calculated."
  },
  bn: {
    appName: "রহস্যভেদ",
    brand: "রহস্যভেদ <span>/</span> বাংলাদেশের তদন্তের খাতা",
    langBtn: "English", langBtnLabel: "Switch to English",
    caseLbl: "মামলা", editCase: "মামলা সম্পাদনা", clearEv: "প্রমাণ মুছুন", resetCase: "মামলা রিসেট",
    lineupH: "সন্দেহভাজনদের তালিকা",
    lineupSub: "মডেল অনুযায়ী সম্ভাবনার ক্রমে সন্দেহভাজনদের দেখানো হয়েছে। কোনো সন্দেহভাজন বেছে নিলে রেকর্ড করা পর্যবেক্ষণ তার ফলকে কীভাবে প্রভাবিত করেছে দেখুন।",
    boardH: "প্রমাণের বোর্ড",
    boardSub: "তদন্তে আসলে কী পাওয়া গেছে এবং সূত্রটি কার বা কিসের সাথে সম্পর্কিত তা রেকর্ড করুন। সম্পর্ক চিহ্নিত করলেই অপরাধ প্রমাণ হয় না।",
    addClue: "সূত্র যোগ করুন", whyH: "কেন এই সন্দেহভাজন",
    nextH: "এরপর যাচাই করুন",
    nextSub: "অনিশ্চয়তা কমানোর প্রত্যাশিত ক্ষমতা অনুযায়ী সূত্র সাজানো হয়েছে। কোনো সুপারিশই কাউকে অপরাধী বলে না।",
    trailH: "আগে ও পরে", trailSub: "বর্তমান পর্যবেক্ষণগুলোর প্রতিটি ধাপ থেকে নতুন করে হিসাব করা তুলনা।",
    netH: "নেটওয়ার্ক",
    netSub: "কনফিগার করা বেইজীয় মডেল অপরাধী-অনুমান, প্রমাণ ও রেকর্ড করা পর্যবেক্ষণকে যুক্ত করে। তথ্যবহুল পর্যবেক্ষণের পথগুলো পূর্ণ রেখায় দেখানো হয়।",
    how1: "<strong style=\"color:var(--ink)\">মডেলভিত্তিক অনুমান।</strong> দৃশ্যপট-নির্ধারিত পূর্ব-সম্ভাবনা এবং শর্তাধীন সম্ভাবনা-সারণি নির্ধারণ করে প্রতিটি সন্দেহভাজনের ক্ষেত্রে পর্যবেক্ষণ কতটা সম্ভাব্য। অ্যাপটি সক্রিয় পর্যবেক্ষণের সম্পূর্ণ সেট থেকে ফল পুনরায় হিসাব করে। একই উৎসের সূত্রগুলো স্বাধীন ধরে না নিয়ে যৌথভাবে হিসাব করা হয়।",
    how2: "এগুলো কনফিগার করা মডেলের অনুমান, নিশ্চিত প্রমাণ নয়। সন্দেহভাজনের সাথে সূত্রের সম্পর্ক শুধু প্রসঙ্গ; পর্যবেক্ষণ এবং মডেলই ফল নির্ধারণ করে।",
    editClue: "সূত্র সম্পাদনা", clueTextLbl: "সূত্রের বিবরণ", contextLbl: "প্রাসঙ্গিক প্রেক্ষাপট",
    delClue: "সূত্র মুছুন", cancel: "বাতিল", saveClue: "সূত্র সংরক্ষণ",
    editSus: "সন্দেহভাজন সম্পাদনা", addSus: "সন্দেহভাজন যোগ করুন", nameLbl: "নাম", roleLbl: "ভূমিকা বা উদ্দেশ্য",
    delSus: "সন্দেহভাজন বাদ দিন", saveSus: "সন্দেহভাজন সংরক্ষণ",
    caseTitleLbl: "মামলার শিরোনাম", briefLbl: "বিবরণ", saveCase: "মামলা সংরক্ষণ",
    confirmReset: "এই মামলাটি মূল সন্দেহভাজন ও সূত্রে ফিরিয়ে নেবেন? আপনার সম্পাদনাগুলো হারিয়ে যাবে।",
    addSusFirst: "আগে সন্দেহভাজন যোগ করুন।", clueNeedsText: "সংরক্ষণের আগে সূত্রটি লিখুন।",
    susNeedsName: "সন্দেহভাজনের একটি নাম দিন।", needOneSus: "একটি মামলায় অন্তত একজন সন্দেহভাজন থাকতে হবে।",
    noSus: "এখনো কোনো সন্দেহভাজন নেই", noSusHint: "তালিকায় কাউকে যোগ করুন",
    mood0: "এখনো কোনো প্রমাণ যাচাই হয়নি, তাই এটি শুধু আপনার পূর্বধারণা।",
    mood1: "এখনো সবার দিকেই সন্দেহের সুযোগ খোলা।",
    mood2: "একটা সূত্র দানা বাঁধছে, তবে এখনই কাউকে দোষী বলা নিরাপদ নয়।",
    mood3: "জোরালো সন্দেহ: পরের সন্দেহভাজনের চেয়ে {x} গুণ বেশি সম্ভাব্য।",
    mood4: "প্রমাণ দৃঢ়ভাবে একজনের দিকেই ইঙ্গিত করছে।",
    resultLabel: n => `বর্তমান মডেল ফল · ${n}টি তথ্যবহুল পর্যবেক্ষণ`,
    likelyCulprit: "<b>{p}%</b> মডেল-অনুমিত সম্ভাবনা।",
    edit: "সম্পাদনা", editName: "{name} সম্পাদনা", priorPct: "পূর্ব {p}%", priorFor: "{name}-এর পূর্ব-ওজন",
    noClues: "বোর্ডে কোনো সূত্র নেই। সূত্রের বিবরণ যোগ করুন; বেইজীয় ফলের জন্য দৃশ্যপট-নির্ধারিত সম্ভাবনা দরকার।",
    exhibit: "আলামত {x}",
    caseAgainst: "{name}-এর বিরুদ্ধে প্রমাণ",
    whyNoSus: "প্রমাণ কার ওপর কেমন প্রভাব ফেলে দেখতে একজন সন্দেহভাজন যোগ করুন।",
    whyNoObs: "এই সন্দেহভাজনের ক্ষেত্রে মডেল করা প্রভাব দেখতে বাস্তব পর্যবেক্ষণ রেকর্ড করুন।",
    allChecked: "সব সূত্র তদন্ত করা হয়েছে।", addForTips: "পরামর্শ পেতে মডেল-যুক্ত সূত্র যোগ করুন।",
    bits: "{x} বিট",
    trailEmpty: "এখনো মডেলযুক্ত পর্যবেক্ষণ নেই। ফল রেকর্ড করলে তুলনাটি হালনাগাদ হবে।",
    priorsOnly: "প্রমাণের আগে",
    littleChange: "সামান্য পরিবর্তন",
    fact: "তথ্য", lowFound: "পাওয়া গেছে", lowNotFound: "পাওয়া যায়নি", lowUnchecked: "যাচাই হয়নি",
    report: "{x} রিপোর্ট", reportAria: "আলামত {x}-এর রিপোর্ট: {s}। বদলাতে চাপুন।",
    culprit: "অপরাধী", growNet: "নেটওয়ার্ক বাড়াতে একটি সূত্র যোগ করুন।",
    netAria: "{n}টি প্রমাণ-সূত্রসহ বেইজীয় নেটওয়ার্ক",
    modelDisclaimer: "মডেলভিত্তিক অনুমান, অপরাধের চূড়ান্ত প্রমাণ নয়।",
    modelErrorTitle: "ফল পাওয়া যাচ্ছে না: দৃশ্যপটের মডেল যাচাই করুন",
    modelUnavailable: "দৃশ্যপটের মডেল সম্পূর্ণ ও বৈধ না হওয়া পর্যন্ত নির্ভরযোগ্য ফল পাওয়া যাবে না।",
    unavailable: "পাওয়া যাচ্ছে না", beforeAfter: "পূর্বে {before}% → এখন {after}% ({delta} পয়েন্ট)",
    rank: "ক্রম {n}", notExamined: "যাচাই হয়নি", observationLabel: "বাস্তব পর্যবেক্ষণ",
    associationLabel: "সম্পর্কিত (শুধু প্রেক্ষাপট)", associationUnknown: "অজানা / প্রতিষ্ঠিত নয়",
    associationNote: "সন্দেহভাজনের সাথে সম্পর্ক বেছে নিলে তার অপরাধ-সম্ভাবনা বাড়ে না।",
    clueModelMissing: "এই সূত্রের জন্য সম্ভাবনা কনফিগার করা নেই, তাই এটি বেইজীয় ফলকে প্রভাবিত করতে পারে না।",
    observationImpact: "{name}-এর ক্ষেত্রে এই পর্যবেক্ষণটি বাদ দিলে অনুমান {points} শতাংশ-পয়েন্ট {direction} হতো।",
    increased: "বাড়ায়", decreased: "কমায়", unchanged: "বদলায়নি",
    outcome_match: "মিলেছে", outcome_noMatch: "মেলেনি", outcome_partial: "আংশিক মিল",
    outcome_uncertain: "অনিশ্চিত", outcome_inconclusive: "সিদ্ধান্তহীন", outcome_unknown: "যাচাই হয়নি",
    evidenceH: "মডেলে ব্যবহৃত প্রমাণ", evidenceSub: "বর্তমানে রেকর্ড করা সব পর্যবেক্ষণ, অনিশ্চিত বা সিদ্ধান্তহীন ফলসহ।",
    evidenceEmpty: "কোনো পর্যবেক্ষণ রেকর্ড করা হয়নি।", associatedWith: "সম্পর্কিত: {names}",
    usedInCalculation: "হিসাবে ব্যবহৃত", neutralObservation: "নিরপেক্ষ; হিসাবে ব্যবহৃত নয়",
    removeObservation: "সরান", whySub: "রেকর্ড করা প্রতিটি পর্যবেক্ষণ এই সন্দেহভাজনের মডেলভিত্তিক অনুমানকে কীভাবে বদলেছে।",
    noModelSuggestions: "কোনো অযাচাইকৃত সূত্রের বৈধ মডেল নেই, তাই সুপারিশ করা যাচ্ছে না।",
    suggestionNote: "অনিশ্চয়তা কমাতে পারে; কাউকে অপরাধী বলে না.",
    stepEvidence: "{n}-এর পরে: আলামত {x} — {outcome}",
    recalculatedFrom: "এই ধাপের সব {n}টি পর্যবেক্ষণ থেকে নতুন করে হিসাব।",
    newClueModelNote: "নতুন সূত্র বেইজীয় ফলকে প্রভাবিত করার আগে দৃশ্যপট-নির্ধারিত সম্ভাবনা প্রয়োজন।",
    newSuspectModelNote: "ফল হিসাবের আগে নতুন সন্দেহভাজন যোগ করলে এই মামলার দৃশ্যপট মডেলও হালনাগাদ করতে হবে।"
  }
};

export let lang = "en";
try { if (localStorage.getItem(LANG_KEY) === "bn") lang = "bn"; } catch (e) { /* storage unavailable */ }

export function setLang(l) {
  lang = l;
  try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* ignore */ }
}

/** Look up an interface string and fill {placeholders}. Values should already be formatted with num(). */
export function t(key, vars = {}) {
  const s = STRINGS[lang][key] ?? STRINGS.en[key];
  if (typeof s === "function") return s(vars.n);
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
/** Write a number (or numeric string) in Bangla digits when Bangla is on. */
export function num(x) {
  const s = String(x);
  return lang === "bn" ? s.replace(/[0-9]/g, (d) => BN_DIGITS[d]) : s;
}
export const P = (x) => num(pct(x));

const BN_LETTERS = "কখগঘচছজঝটঠডঢতথদধনপফবভমযরলশসহ";
/** Exhibit label: A, B, C… or ক, খ, গ… */
export const ex = (i) => (lang === "bn" ? letter(i, BN_LETTERS) : letter(i));

/* Preset text. A built-in case keeps its English text in storage; in Bangla mode we show the
   translation as long as the stored text still matches the original (i.e. the user hasn't edited it). */
const findById = (arr, id) => arr && arr.find((x) => x.id === id);
function local(stored, en, bn) {
  return lang === "bn" && bn != null && stored === en ? bn : stored;
}
const base = () => PRESETS[store.current];
const tr = () => PRESETS_BN[store.current] || {};

export const caseTitle = (c) => local(c.title, base()?.title, tr().title);
export const caseBrief = (c) => local(c.brief, base()?.brief, tr().brief);
export const susName = (s) => local(s.name, findById(base()?.suspects, s.id)?.name, tr().suspects?.[s.id]?.name);
export const susRole = (s) => local(s.role, findById(base()?.suspects, s.id)?.role, tr().suspects?.[s.id]?.role);
export const clueText = (cl) => local(cl.text, findById(base()?.clues, cl.id)?.text, tr().clues?.[cl.id]);

/** Name of a case for the case menu. */
export function caseName(key) {
  const names = lang === "bn" ? CASE_NAMES_BN : CASE_NAMES;
  if (key !== "blank") return names[key];
  const title = store.cases.blank.title;
  return title === PRESETS.blank.title || title === PRESETS_BN.blank.title ? names.blank : title;
}

/** Fill the static page text marked with data-i18n / data-i18n-html. */
export function applyStatic() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
  const b = document.getElementById("langBtn");
  b.setAttribute("aria-label", t("langBtnLabel"));
  b.lang = lang === "bn" ? "en" : "bn";
}
