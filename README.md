# Mystery Solver
### An Interactive Bayesian Inference-Based Mystery Investigation System

Mystery Solver is a browser-based application that uses **Bayesian inference** to investigate fictional mystery scenarios. It calculates and updates the probability of each suspect being responsible as users record observations about the available clues.

Instead of allowing users to manually increase or decrease a suspect's guilt percentage, Mystery Solver uses predefined prior probabilities, clue likelihoods, and source reliability values to calculate the results automatically.

The project was developed for the **CSE440 course, Section 1, Group 8, North South University**.

---

## Features

### 1. Predefined Mystery Cases

The application includes three fictional mystery scenarios based in Bangladesh:

- **Monsoon at Shonali Tea Estate** – A suspected poisoning incident in Srimangal (7 clues).
- **The Shankhari Bazar Gold** – A gold theft investigation in Old Dhaka (8 clues).
- **Death on the Night Launch to Barishal** – A suspicious death aboard a launch travelling from Sadarghat to Barishal (7 clues).

Each predefined case contains five suspects. The application also provides a blank case template for creating custom investigations.

### 2. Automatic Bayesian Probability Calculation

Suspect probabilities are calculated automatically using Bayesian inference.

Users cannot manually adjust guilt percentages. Instead, they record observations about the available clues, and the engine recalculates the posterior probabilities based on the active evidence.

### 3. Evidence Observation States

Users can record different observation states for each clue:

- **Match:** The observation matches the expected evidence.
- **No Match:** The observation does not match the expected evidence.
- **Unknown:** No information is available.
- **Uncertain:** The observation cannot be confirmed.
- **Inconclusive:** The evidence does not provide a clear result.

Match and No Match update the posterior probabilities. Unknown, Uncertain, and Inconclusive are treated as neutral states and do not affect the calculation.

Associating a clue with a suspect provides investigation context only. It does not directly change the suspect's probability.

### 4. Suspect Ranking and Probability Visualization

The application displays suspects in ranked order based on their calculated posterior probabilities.

Read-only probability bars allow users to compare each suspect's initial prior probability with their current probability after considering the evidence.

### 5. Evidence-Based Explanations

Mystery Solver provides explanations alongside the calculated results:

- **Why This Suspect:** Explains how individual clues support or weaken a suspect.
- **Reasoning Trail:** Shows how the probability distribution changes as evidence is added or removed.
- **Bayesian Network View:** Visualizes the relationship between the culprit hypothesis, clues, and observation states.

### 6. Next-Clue Recommendation

The application uses **Expected Information Gain** to rank undiscovered clues.

This feature estimates which clue is expected to reduce uncertainty about the suspects the most, helping users decide what evidence to investigate next.

### 7. Handling Dependent Clues

The inference engine supports shared hidden-state dependency groups.

This helps prevent related clues from being treated as completely independent when they share an underlying source or event. The engine marginalizes over the shared hidden state when calculating the combined likelihood.

The dependency-group functionality is implemented and tested, although the current predefined cases use independent clues.

### 8. English and Bangla Support

The application provides both English and Bangla interface support, allowing users to switch between languages.

### 9. Local Progress Storage

Investigation progress is saved in the browser using `localStorage`, allowing users to continue their work in the same browser.

Progress is not synchronized across different devices or users.

---

## How Bayesian Inference Works

The Mystery Solver uses Bayesian inference to evaluate the available evidence and automatically update the probability of each suspect being guilty.

### 1. Initial Suspect Probabilities (Prior Probability)

At the beginning of an investigation, each suspect is assigned an initial probability based on their predefined weight. These probabilities represent the starting point before any evidence is considered. The system normalizes the weights so that the total probability across all suspects equals 100%.

### 2. Evidence Evaluation (Likelihood)

When a user records an observation, the system evaluates how likely that observation is under each suspect hypothesis. The calculation considers:

- Source Reliability: How trustworthy the evidence source is.

- Hidden-Fact Probability: How likely the underlying fact is to be true under a particular suspect hypothesis.

- The system also accounts for unreliable sources when evaluating evidence.

- A Match and a No Match provide informative evidence, while Unknown, Uncertain, and Inconclusive observations are treated as neutral.

### 3. Automatic Probability Updates (Posterior Probability)

After an informative observation is recorded, the Bayesian engine combines the initial suspect probabilities with the likelihood of the observed evidence. It then automatically recalculates and normalizes the probabilities of all suspects. As more evidence is recorded, the suspect rankings can change based on the accumulated observations.

### 4. Next-Clue Recommendation (Information Gain)

The system uses Information Gain to determine which available clue could be the most useful to investigate next. It estimates how much uncertainty about the suspects is expected to decrease after considering the possible outcomes of a clue. A clue with higher expected Information Gain is generally more useful because it is expected to provide more insight into the investigation.

*The application recommends the available clue with the highest expected Information Gain.*
---

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure and interface elements |
| CSS3 | Styling, responsive layout, and themes |
| JavaScript (ES Modules) | Application logic and Bayesian inference |
| Vite | Development server and production build tool |
| Node.js Test Runner | Automated unit testing |

The application does not require a separate backend or database in its current implementation.

---

## Getting Started

### Requirements

- Node.js version 18 or newer
- npm (included with Node.js)
- A modern web browser

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
```

2. Open the project directory:

```bash
cd mystery-solver
```

3. Install the dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in the terminal. By default:

```text
http://localhost:5173
```

---

## Available Commands

| Command | Description |
|---|---|
| `npm install` | Installs project dependencies |
| `npm run dev` | Starts the Vite development server |
| `npm test` | Runs the automated Bayesian inference tests |
| `npm run build` | Creates the production build in the `dist/` directory |
| `npm run preview` | Previews the production build locally |

---

## Project Structure

```text
Final Version/
│
├── .vscode/
│   ├── extensions.json
│   ├── launch.json
│   ├── settings.json
│   └── tasks.json
│
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── vite.config.js
│
├── src/
│   ├── bayes.js
│   ├── i18n.js
│   ├── main.js
│   ├── render.js
│   ├── store.js
│   ├── styles.css
│   ├── util.js
│   │
│   └── data/
│       ├── cases.js
│       └── cases.bn.js
│
└── tests/
    └── bayes.test.js
```

### Main Files and Their Responsibilities

| File | Description |
|---|---|
| `index.html` | Main HTML page and application interface structure |
| `src/main.js` | Application entry point, event handling, and user interactions |
| `src/render.js` | Renders suspects, clues, probability results, explanations, and network visualization |
| `src/bayes.js` | Bayesian inference engine, posterior calculations, entropy, information gain, and likelihood calculations |
| `src/store.js` | Manages the current investigation and browser local storage |
| `src/util.js` | Shared utility functions |
| `src/i18n.js` | English and Bangla language support |
| `src/data/cases.js` | Predefined mystery cases and their Bayesian model parameters |
| `src/data/cases.bn.js` | Bangla translations of the predefined cases |
| `src/styles.css` | Application styling, layout, and themes |
| `tests/bayes.test.js` | Automated tests for the Bayesian inference engine |

---

## Testing and Validation

The project includes automated unit tests using Node.js's built-in test runner.

Run the test suite with:

```bash
npm test
```

The test suite contains **11 tests**, covering areas such as:

- Prior probability normalization.
- Likelihood calculations.
- Bayesian posterior updates.
- Posterior probability normalization.
- Entropy and expected information gain.
- Likelihood ratios.
- Built-in case data validation.
- Bangla translation validation.
- Evidence association and neutral observation behavior.
- Dependency-group inference.

All 11 tests passed during project verification.

---

## Limitations

Although Mystery Solver demonstrates Bayesian reasoning through interactive fictional investigations, it has some limitations:

- The prior probabilities and clue parameters are manually authored for fictional scenarios. They are not derived from real forensic datasets.
- The predefined cases currently treat clues as independent.
- Investigation progress is stored in browser `localStorage` and is not synchronized between devices.
- The calculated probabilities depend on the quality and assumptions of the configured Bayesian model.

**Mystery Solver is an academic demonstration of Bayesian inference, not a real-world forensic or criminal investigation tool.** Its probabilities should not be interpreted as actual determinations of guilt.

---

## Future Improvements

Potential improvements include:

- Configuring dependent-clue groups in the predefined mystery cases.
- Adding case export and import functionality.
- Developing a guided Bayesian model-authoring tool.
- Improving custom case creation and model configuration.
- Exploring additional ways to visualize evidence relationships and investigation results.

---

## Academic Information

**Course:** CSE440  
**Section:** 1  
**Group:** 8  
**Department:** Computer Science and Engineering  
**Institution:** North South University  
**Location:** Dhaka, Bangladesh

### Project Team

- Mubashshira Kaisar, ID: 2221070042
- Shangida Islam Lamiya, ID: 2121940642
- Afsanul Haque, ID: 2132329642
- Mohua Binte Hossain, ID: 2211168042

---

**Mystery Solver — Evidence in, Probabilities Out.**
