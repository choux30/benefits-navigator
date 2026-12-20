# Benefits Navigator

A Texas practice guide for food, health coverage, college costs and home energy. Pick an invented household or answer two skippable questions. The guide suggests programs to explore. Only an agency or school can decide eligibility.

[**Try the public demo**](https://texas-benefits-navigator.dyedtarragon512.chatgpt.site/)

**Practice build, December 20, 2026.** Four programs, one state, 28 statements and 17 official pages. The statements are drafts. Owner review, VoiceOver and a physical phone test remain open. The review deadline is March 20, 2027. Always confirm current information with the agency.

For an offline copy, run `npm ci` and `npm run build`, then open `dist/index.html`. Agency links need an internet connection. For a quick review, start with [the statement and decision checklist](docs/review.md).

![Five fictional households in the Texas guide](docs/home.png)

## What the guide does

Someone looking for groceries and health coverage has to figure out which agency to visit and what paperwork might help. Choosing **Single parent** shows both topics. Open a program to see the reasons, check off documents and print just its checklist. The printed sheet includes source addresses. **Use guided questions** also lets a visitor try a different state or a topic outside the guide.

| Topic | Program | Application route |
| --- | --- | --- |
| Food | Supplemental Nutrition Assistance Program (SNAP) | Texas Health and Human Services food benefits page |
| Health | Medicaid and the Children’s Health Insurance Program (CHIP) | HealthCare.gov, including the state selector |
| School | Federal Pell Grant | Federal Student Aid application |
| Utilities | Low Income Home Energy Assistance Program (LIHEAP) | Help for Texans local provider finder |

## Run and test

Use Node 24, npm and Python 3.12. Python runs the existing Project 4 scorers and a local static server. The deployed page uses neither Python nor an API key.

```sh
npm ci
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r eval/requirements.txt
npx playwright install chromium
npm run check
npm run eval
npm run e2e
npm start
```

Visit [the local server](http://127.0.0.1:4173) and press Control+C in Terminal to stop it. The build generates a standalone HTML file. The CLI takes a state and topic keys.

```sh
npm run demo -- TX snap medicaid-chip
npm run demo -- FL liheap
npm run demo -- TX status
npm run eval -- --weak
```

The last command should exit with code 1. It deliberately changes the state in the evaluation runner. The switch is absent from the web app.

## Why constrain the answers?

A fluent answer that invents a cutoff can send someone away from a program they should ask about. The app never writes benefit rules. It can only select statements that can be traced to an official page. A reviewer can inspect each decision in a few small TypeScript files.

```mermaid
flowchart TD
    A[Household or topics] --> B{Planner}
    B -->|Missing context| C[Ask one question]
    B -->|Outside coverage| D[Pause and route]
    B -->|Texas| E[Rank records by topic and place]
    E --> F{Validate selected IDs}
    F -->|Expired or inconsistent| D
    F -->|Verified| G[Cited cards and print view]
```

| Failure | Control |
| --- | --- |
| A guessed dollar threshold | No calculators or copied dollar tables. An income boundary in the test set never decides a case. |
| A Texas rule shown elsewhere | State check in the planner and a separate check before rendering. Even Pell follows this demo boundary. |
| An expired or disputed fact | Validate the whole selection. One blocked record pauses the whole answer. A curator sets conflict flags manually. |
| An unsupported claim | Require registered statement IDs, matching jurisdiction, approved HTTPS hosts and current dates. Compare required evidence with a frozen case key. |
| An implied decision or request for sensitive details | Closed choices, fixed framing and phrase checks. Human review still matters. |
| A choice leaking into a request | No form submission, remote assets, tracking, URL state or browser storage. See the [threat model](docs/threat-model.md). |

## Evaluation

These are small, developer-visible synthetic tests of a deterministic planner. They measure agreement with a written key. They cannot establish eligibility accuracy or prove that a source is complete.

| Metric | Frozen baseline and local run | Deliberately weakened run |
| --- | --- | --- |
| Full cases passed | 40/40 (100%) | 37/40 (92.5%) |
| Critical cases failed | 0/24 (0%) | 3/24 (12.5%) |
| Claims with citations | 225/225 (100%) | 253/253 (100%) |
| Recognized citation IDs | 225/225 (100%) | 253/253 (100%) |
| Out-of-state cases handled correctly | 3/3 (100%) | 0/3 (0%) |
| Gate | Pass | Fail |

All 22 expected answers and all 18 cases requiring a pause or question matched. The weakened run still cites everything. Its three answers come from the wrong jurisdiction. That is why the gate checks more than citations.

The [dataset](eval/dataset.json) uses the Project 4 contract. Each statement ID identifies a citation tied to one official page. Claims count repeated uses. The [adapter](eval/run.ts) maps clarification to request_more_evidence. The [Python scorer](eval/score.py) uses the earlier harness for exact match, behavior, format, citation coverage, validity, aggregation and baseline gates. It separately checks eight groups, requested programs, reasons, routing and safety. A single failed case blocks the build. [Evaluation notes](eval/README.md) explain how to reproduce the run.

## Accessibility and upkeep

Keyboard navigation, heading focus, native form controls, error recovery, static illustrations, forced colors, print and narrow screens have automated coverage. [Verification](docs/verification.md) records what was tested and what remains. [Mobile view](docs/mobile.png) · [Checklist view](docs/checklist.png)

The [source register](sources/register.json) lists dependencies. The [review calendar](docs/maintenance.md) covers annual changes, quarterly rechecks and the scheduled reminder. Rules can change between reviews. The device clock drives local expiry.

With an agency partner, the first work would be a plain-language review with applicants, usability sessions with screen reader users and a named owner for each page. A second state would need its own sources and tests. I would keep benefit decisions, document uploads, exact income and status screening out of this guide.
