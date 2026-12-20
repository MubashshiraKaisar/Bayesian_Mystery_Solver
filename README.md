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

Mystery Solver represents the investigation using a Bayesian model:

**Culprit → Hidden Fact → Reported Evidence**

Each suspect represents a possible hypothesis about who is responsible.

### Prior Probability

Every suspect has a predefined prior weight. These weights are normalized to obtain the initial probability distribution.

\[
P(H=s)=\frac{w_s}{\sum_j w_j}
\]

Where:

- \(H=s\) represents the hypothesis that suspect \(s\) is responsible.
- \(w_s\) represents the prior weight assigned to that suspect.

### Likelihood Calculation

Each clue has a hidden-fact probability for every suspect and a source reliability value.

The probability of observing a Match is calculated as:

\[
P(Match\mid H=s)=rp+(1-r)(1-p)
\]

Where:

- \(r\) = reliability of the evidence source.
- \(p\) = probability of the underlying hidden fact for the suspect.

The No Match likelihood is the complement of the Match likelihood.

### Posterior Probability

When informative evidence is recorded, the application updates the probability of each suspect using Bayes' theorem.

For independent clues:

\[
P(H=s\mid E)\propto P(H=s)\prod_i P(E_i\mid H=s)
\]

The resulting probabilities are normalized so that their total equals 1.

The engine performs calculations in the log domain and uses log-sum-exp normalization to reduce numerical underflow.

### Entropy and Information Gain

The engine also calculates entropy to measure uncertainty across the current suspect probability distribution.

Expected Information Gain estimates how much uncertainty is expected to decrease if a particular clue is investigated.

\[
IG=H(\text{current})-\sum_o P(o)H(\text{after }o)
\]

This value is used to recommend which clue may be most useful to investigate next.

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
mystery-solver-Final-Version/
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

- Noshin Nawar
- Mubashshira Kaisar
- Shangida Islam Lamiya
- Afsanul Haque
- Mohua Binte Hossain
- Md Shihabul Alam Shihab
- Md. Thaminuzzaman

*Note: Include only the actual project team members in the final repository. The presentation and project report should use the same finalized team list.*

---

**Mystery Solver — Evidence in, Probabilities Out.**
