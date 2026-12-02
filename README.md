# Mystery Solver

Mystery Solver is a browser-based fictional mystery investigation
application that uses Bayesian inference to estimate the probability of
each suspect being the culprit based on the evidence marked by the user.

The basic version includes three predefined mystery scenarios set in
Bangladesh, along with an option to create a blank case.

## Features

-   **Predefined mystery cases**
    -   *Monsoon at Shonali Tea Estate* --- a suspected poisoning in
        Srimangal.
    -   *The Gold of Shankhari Bazar* --- a gold theft in Old Dhaka.
    -   *Death on the Night Launch to Barishal* --- a suspicious death
        aboard a launch travelling from Sadarghat to Barishal.
-   **Blank case creation** for adding a custom mystery.
-   **Suspect management:** add, edit, and remove suspects, including
    their names, roles or motives, and prior weights.
-   **Clue management:** add, edit, and delete clues.
-   **Evidence tracking:** mark each clue as found, not found, or
    unchecked.
-   **Automatic Bayesian updates:** suspect probabilities are
    recalculated when evidence states change.
-   **Suspect ranking:** view suspects ordered by their calculated
    probability of being the culprit.
-   **"Why this suspect" analysis:** view how checked clues support or
    weaken the selected suspect using likelihood ratios.
-   **"Check next" recommendations:** rank unchecked clues by expected
    information gain, estimating which clue may reduce uncertainty the
    most.
-   **Reasoning trail:** review how the probability distribution changes
    as clues are marked.
-   **Bayesian network visualization:** view the relationship between
    the culprit, hidden facts, and reported evidence.
-   **English and Bangla interface:** switch languages using the
    language control. The language choice is remembered.
-   **Local progress saving:** case progress is stored in the browser's
    `localStorage`.
-   **Reset and clear controls:** clear the evidence states or reset the
    current case to its original preset.

## How the Bayesian Inference Works

The basic version models each clue using the following structure:

``` text
Culprit → Hidden Fact → Report
```

For each suspect and clue:

-   `p[s]` represents the probability that the underlying fact is true
    if suspect `s` is the culprit.
-   `rel` represents the reliability of the source reporting the clue.
-   A true fact is reported with probability `rel`; a false fact is
    reported with probability `1 - rel`.

The hidden fact is summed out to calculate the probability of observing
a report:

``` text
P(report found | suspect s) = rel × p + (1 - rel) × (1 - p)
```

When a clue is marked as found or not found, the application uses its
likelihood to update the suspect probabilities through Bayes' rule. The
resulting posterior probabilities are normalized so that they sum to 1.

The inference engine also calculates:

-   **Entropy:** the uncertainty across the current suspect probability
    distribution.
-   **Expected information gain:** the expected reduction in entropy if
    an unchecked clue is investigated.
-   **Likelihood ratio:** how strongly an observed clue supports the
    selected suspect compared with the other suspects, weighted by their
    prior probabilities.

In this basic implementation, each clue contributes an individual
likelihood to the culprit hypothesis. The hidden fact for each clue is
summed out, and the posterior is calculated by combining the likelihoods
of all clues that have been marked found or not found.

## Technology

-   **HTML5** --- application structure and dialogs.
-   **CSS3** --- layout, styling, and light/dark themes.
-   **JavaScript (ES modules)** --- application logic and Bayesian
    inference.
-   **Vite** --- local development server and production build tool.
-   **Node.js built-in test runner** --- unit tests for the inference
    engine.

The project does not use a separate backend or database in this basic
version. Investigation progress is stored locally in the user's browser.

## Getting Started

### Requirements

-   [Node.js](https://nodejs.org/) version 18 or newer.
-   npm, which is included with Node.js.

### Installation

1.  Extract the project ZIP file.

2.  Open the `mystery-solver` folder in a terminal or in Visual Studio
    Code.

3.  Install the project dependencies:

    ``` bash
    npm install
    ```

4.  Start the development server:

    ``` bash
    npm run dev
    ```

5.  Open the local URL printed by Vite in the terminal. By default, it
    is:

    ``` text
    http://localhost:5173
    ```

### Available Commands

  -----------------------------------------------------------------------
  Command                             Description
  ----------------------------------- -----------------------------------
  `npm install`                       Install project dependencies.

  `npm run dev`                       Start the Vite development server.

  `npm test`                          Run the Bayesian inference unit
                                      tests.

  `npm run build`                     Build the production version into
                                      the `dist/` folder.

  `npm run preview`                   Preview the production build
                                      locally.
  -----------------------------------------------------------------------

## Project Structure

``` text
mystery-solver/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── src/
│   ├── main.js
│   ├── render.js
│   ├── bayes.js
│   ├── store.js
│   ├── util.js
│   ├── i18n.js
│   ├── styles.css
│   └── data/
│       ├── cases.js
│       └── cases.bn.js
├── tests/
│   └── bayes.test.js
└── .vscode/
```

### Main Files

  -----------------------------------------------------------------------
  File                                Purpose
  ----------------------------------- -----------------------------------
  `index.html`                        Main page markup, interface
                                      sections, and dialogs.

  `src/main.js`                       Application entry point, event
                                      handling, dialogs, and user
                                      interactions.

  `src/render.js`                     Renders the case information,
                                      suspects, clues, results, reasoning
                                      panels, and Bayesian network.

  `src/bayes.js`                      Bayesian inference functions,
                                      including priors, likelihoods,
                                      posterior probabilities, entropy,
                                      information gain, and likelihood
                                      ratios.

  `src/store.js`                      Manages the current case and saves
                                      case progress to browser
                                      `localStorage`.

  `src/util.js`                       Shared utility functions.

  `src/i18n.js`                       English/Bangla interface
                                      translations and language-related
                                      helpers.

  `src/data/cases.js`                 Definitions and Bayesian parameters
                                      for the built-in mystery cases.

  `src/data/cases.bn.js`              Bangla translations of the built-in
                                      case text.

  `src/styles.css`                    Application styling, including
                                      themes and responsive layout.

  `tests/bayes.test.js`               Unit tests for the Bayesian
                                      inference engine and case data.
  -----------------------------------------------------------------------

## Running the Tests

Run:

``` bash
npm test
```

The tests cover prior normalization, likelihood calculations, Bayesian
updates, posterior probability normalization, entropy, information gain,
likelihood ratios, built-in case data validation, Bangla translations,
and exhibit lettering.

## Current Implementation Notes

-   The built-in cases contain predefined suspect prior weights and clue
    parameters.
-   The current interface allows users to edit suspect prior weights.
-   The clue editor allows users to edit source reliability and the
    likelihood-related value for each suspect.
-   Users mark a clue as found or not found; unchecked clues do not
    affect the posterior calculation.
-   The current inference model treats clue likelihood contributions as
    independent when combining checked evidence.
-   Saved progress is browser-specific because it uses `localStorage`;
    it is not synchronized between devices or users.
-   The application is a fictional mystery-solving project and its
    probabilities are outputs of the configured model, not real-world
    determinations of guilt.

