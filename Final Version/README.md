# Mystery Solver

A Bayesian-network detective's casebook. Record factual clue observations and the app recalculates model-based suspect probabilities. The interface also shows how observations affect the estimates and recommends modeled clues that may reduce uncertainty.

Results are estimates from scenario-defined probabilities, not proof of guilt. Associating evidence with a suspect is contextual and never directly changes their probability.

The built-in cases are set in Bangladesh. The interface is available in English and Bangla; the language choice is remembered.

## Run it in VS Code

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

The local Vite server opens at http://localhost:5173.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run inference and model validation tests |
| `npm run build` | Build a static site into `dist/` |
| `npm run preview` | Preview the production build |

## Project layout

```
mystery-solver/
├── index.html
├── src/
│   ├── main.js           Investigation interactions and dialogs
│   ├── render.js         Results, evidence, suggestions and network UI
│   ├── bayes.js          Model validation and Bayesian inference
│   ├── store.js          Case state and localStorage persistence
│   ├── util.js
│   ├── i18n.js           English/Bangla interface text
│   ├── styles.css
│   └── data/
│       ├── cases.js      Scenario descriptions and Bayesian model configuration
│       └── cases.bn.js   Bangla scenario translations
├── tests/bayes.test.js
└── vite.config.js
```

## Investigation and model behavior

- Each clue records an observation such as **Match** or **No match**. **Uncertain**, **Inconclusive**, and **Not examined** are neutral unless the scenario explicitly models them.
- Clue-to-suspect associations are saved as context only; they are not treated as proof or guilt evidence.
- The posterior is recalculated from the entire active observation set after every edit or removal. It never incrementally adjusts a previously displayed percentage.
- Scenario priors and conditional probability tables are configuration, not investigation controls. Model distributions are validated and invalid or incomplete models display an error instead of misleading results.
- Independent clue likelihoods are multiplied. If clues share a source or underlying fact, define them in a shared-latent dependency group so the source is marginalized jointly instead of double-counted as independent evidence.
- Next-clue suggestions rank modeled, undiscovered clues by expected entropy reduction. A recommendation may reduce uncertainty; it does not predict guilt.

The built-in case authoring helper converts each clue's hidden-fact probability and source reliability into normalized **Match** / **No match** conditional likelihoods stored in `scenario.model`. These values are never displayed as user-adjustable investigation controls.

Adding or editing a clue in the interface changes its description and context only. A new clue must also receive scenario-defined likelihoods in `src/data/cases.js` before an informative observation can be used in Bayesian results. Missing model configuration is explicitly reported.

For custom model configuration, `model.priors` is a normalized suspect-probability map, and `model.evidence[clueId].outcomes` maps each observation outcome to its probability under every suspect; for each suspect, the outcome probabilities must sum to 1. For dependent clues, use a `model.dependencies` group with `clues`, shared `states`, `stateLikelihoods` (shared-state probabilities per suspect), and `observationLikelihoods[clueId][state][outcome][suspectId]`. Each state/outcome table is validated and normalized before inference.

When adding a scenario, also add its Bangla translation to `src/data/cases.bn.js`. The test suite checks model validity and translation coverage.
