# COMP 1112 — Java OOP Learning Platform

A lightweight, web-based learning platform for the Işık University **COMP 1112 — Object Oriented Programming** course. It combines a graded quiz (multiple-choice, fill-in-the-blank, true/false) with **coding challenges** that compile and run real Java in the browser through a built-in **Monaco** editor.


## Features

1. **Hardcoded question bank** — `src/data/questions.json` contains every question extracted from the course `questions.docx`, plus additional Java-focused questions generated to match the same academic style and difficulty.
2. **In-browser IDE + execution** — Coding challenges use the Monaco editor (`@monaco-editor/react`). Submitted Java is compiled and run via the free public **[Piston](https://github.com/engineer-man/piston) API** (`emkc.org`, no key required). Output is compared against the expected result.
3. **Scoring** — Points are awarded for correct MCQ/fill/TF answers and for coding challenges whose output matches. A final summary screen shows the total, percentage, letter grade, and a per-question breakdown.
4. **Stack** — React 18 + Vite. Clean, academic UI. No backend required.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Build a static bundle:

```bash
npm run build
npm run preview
```

> Coding challenges and the Monaco editor need internet access (Piston API + Monaco CDN loader). The quiz questions work fully offline.

## Question schema (`src/data/questions.json`)

| Field | Applies to | Meaning |
|-------|-----------|---------|
| `type` | all | `mcq` \| `fill` \| `truefalse` \| `coding` |
| `topic`, `points`, `source` | all | metadata (`source`: `extracted` or `generated`) |
| `options`, `answer` (index) | `mcq` | choices and correct index |
| `answer` (bool) | `truefalse` | correct value |
| `answer` (string[]), `blanks`, `lenient` | `fill` | accepted answers; number of blanks |
| `starterCode`, `expectedOutput` | `coding` | editor seed + expected stdout |
| `code`, `explanation` | optional | code snippet to display; post-answer rationale |

To swap the execution backend for a private sandbox, edit `runJava()` in `src/lib/piston.js` to POST to your own route.

## Project layout

```
src/
  data/questions.json     # the hardcoded question bank
  lib/piston.js           # Java execution (Piston) + output normalisation
  lib/grading.js          # answer checking for non-coding types
  components/QuestionCard.jsx
  components/CodingCard.jsx
  App.jsx                 # flow, scoring, results
```
