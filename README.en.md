<img src="docs/readme/banner_en.png" width="100%" alt="evolution-garden — Garden of Evolution, a neural-network artificial life simulator. Solo personal project, Jun – Dec 2026, built with an AI coding tool (Claude), one HTML file. 137-weight brain (12 inputs · 9 hidden · 2 outputs, no training); 84 – 172 generations (5 seeds × 60,000 ticks, 0 extinctions); 12 core tests pass (node --test, run on 2026-12-24)">

<div align="center">

![JavaScript](https://img.shields.io/badge/JavaScript-no_external_libraries-F7DF1E?logo=javascript&logoColor=black) ![Canvas](https://img.shields.io/badge/Canvas-2D-E34F26?logo=html5&logoColor=white) ![File](https://img.shields.io/badge/file-one_index.html-555555) ![Node.js](https://img.shields.io/badge/Node.js-12_built--in_tests-339933?logo=nodedotjs&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-deployed-222222?logo=github&logoColor=white)

**Live demo → [moriochoradio.github.io/evolution-garden](https://moriochoradio.github.io/evolution-garden/)**

[한국어](README.md) | **English**

</div>

> [!IMPORTANT]
> A solo personal project that began as a test of how much a generative AI model can build on its own. The code and docs were made with an AI coding tool (Claude); what I did and what AI did are listed [below](#work-split-with-ai). It is a simulation running on simplified rules, not a research model of real organisms, and every run turns out differently.

## At a glance

<table>
<tr><th width="130" align="left">Intent</th><td>Test how much a generative AI model can build on its own, using a topic whose answer cannot be fixed in advance (artificial life)</td></tr>
<tr><th align="left">Period · Team</th><td>Jun – Dec 2026 · solo · began as an AI model experiment (13 commits, made on 6 separate dates)</td></tr>
<tr><th align="left">Stack</th><td>JavaScript (no external libraries) · Canvas 2D · one HTML file · Node.js built-in test runner · GitHub Pages</td></tr>
<tr><th align="left">My role</th><td><b>Chose the topic (artificial life) and the constraints (one file · no build · no external libraries) and handed them to an AI coding tool, ran and checked the results before accepting them, deployed to GitHub Pages</b></td></tr>
<tr><th align="left">Key results</th><td>Creatures whose brain is a <b>137-weight</b> neural network (12 inputs · 9 hidden · 2 outputs) carry on over generations by mutation and selection only, with no training<br>5 random seeds (starting conditions) × 60,000 ticks (a tick is one simulation step; about 17 minutes at 1× speed): <b>0 extinctions · 84 – 172 generations</b>, split into herbivores and carnivores in 4 of 5 runs (re-run on 2026-12-24)<br><b>12 automated tests</b> of the simulation core (the part without the screen) pass — in tests that run one fixed seed for 6,000 ticks, the share heading toward food goes from around 25% to over 50%, and the current generation eats more than 2× the first generation in a duel</td></tr>
</table>

<p align="center">
<a href="#1-why-i-built-it">Why I built it</a> ·
<a href="#2-what-it-does">What it does</a> ·
<a href="#3-how-i-built-it">How I built it</a> ·
<a href="#4-results-and-limits">Results and limits</a> ·
<a href="#5-review">Review</a> ·
<a href="#code-and-running-it">Code and running it</a>
</p>

## 1. Why I built it

The starting point was a model experiment, not a simulator. I wanted to test how much the Claude (Fable) model can build on its own, and picked artificial life because even the maker cannot know what will appear on screen. The aim was to give rules and watch rather than design behavior, and the program is built on the three points below.

| Problem | Today | This project |
|---|---|---|
| **A&nbsp;preset&nbsp;answer** | Give a reward or a goal and you get the behavior the maker defined | No reward function and no training. Survivors reproduce, and only mutations enter the child's brain |
| **Splitting&nbsp;species** | If herbivores and carnivores are built separately, the split is a built-in feature, not something that happened by itself | Diet is one gene between 0 and 1, and carcasses are an in-between food. Whether a split happens is only known by running it |
| **Showing&nbsp;it** | If it needs installing or building, the result is hard to show to others | One HTML file. Open the link or double-click the file |

## 2. What it does

Open the link for the first time and 80 creatures with random brains are released into the garden (later visits resume the garden saved in the browser). As generations pass, a group that heads toward food spreads, and in some gardens a carnivore group splits off from the herbivores.

<img src="docs/readme/screens_en.png" width="100%" alt="Four real screens of the deployed site (captured 2026-12-24, the UI is in Korean). 1 Garden and evolution panel: generation 149, 138 blue herbivores and 120 red carnivores, the status line says herbivores and carnivores live together, 68% of herbivores heading toward food, population history below. 2 Watching one creature: a generation-149 carnivore with 22 descendants and 6 hunts, what it senses, the signals in its brain, its turn and speed. 3 Duel with the first generation: on the same 36 food items the first generation ate 5 and the current one 35. 4 Diet distribution: bars split into two clusters, plant-only and meat-only">

<p align="center"><sub>A garden where herbivores and carnivores had split was picked for the shot (after fast-forwarding about 89,000 ticks). The duel is the result of the second press of the button.</sub></p>

| User | What they can do |
|---|---|
| **Someone watching** | Run at 1 · 3 · 8 · 25× and read the one-sentence status, the population graph, the diet distribution and the four changes to watch for |
| **Someone following one creature** | Click a creature to see what it senses and how it moves, which brain connections are firing, and what it inherited. When it dies, continue with a descendant |
| **Someone intervening** | Scatter food · lightning · famine · feast · mutation experiments, duel with the first generation, save and open a JSON file (the browser also autosaves) |

## 3. How I built it

Inside the single `index.html`, part 1 (simulation core) and part 2 (screen) are kept apart. The core also runs in Node.js without a screen, so results can be checked after running tens of thousands of ticks with a fixed random seed.

```mermaid
flowchart LR
    R[Topic · constraints set<br/>artificial life · one file] --> A[80 random brains<br/>137 weights]
    A --> B[Sense<br/>food · neighbor → 12 inputs]
    B --> C[Brain<br/>12 → 9 → 2]
    C --> D[Move · eat · hunt<br/>die of hunger or age]
    D --> E[Reproduce<br/>mutate brain · body · diet]
    E --> B
    D --> F[Screen<br/>Canvas 2D · graphs · inspector]
    D --> T[Core tests<br/>12 in Node.js]
    F --> P[Run and check · deploy<br/>GitHub Pages]
    classDef mine fill:#FFFFFF,stroke:#C8322B,stroke-width:3px,color:#C8322B
    classDef plain fill:#FFFFFF,stroke:#9AA0A8,stroke-width:1px,color:#2B3038
    class R,P mine
    class A,B,C,D,E,F,T plain
```

<p align="center"><sub>Thick red border = steps I decided and checked · gray = parts made with the AI coding tool (Claude)</sub></p>

### Work split with AI

| | Work |
|---|---|
| **AI&nbsp;coding&nbsp;tools** | Core (genes · neural network · food-chain rules) and screen code, save-file validation, three screen redesigns, 12 core tests, the docs (Korean and English README), and on 2026-12-24 the re-run of the long runs, the comparison with the deployed file and the duel-button check. 11 of 13 commits carry a Claude co-author line (the first two do not) |
| **Me** | Chose the topic (artificial life) and the constraints (one file · no build · no external libraries), ran and checked what AI made before accepting it, deployed to GitHub Pages |

<table>
<tr><th width="90" align="left">Situation</th><td>Until 2026-12-23 (before commit <code>e338dfa</code>) the README said a 60,000-tick long run showed "average movement speed up 3×", and that a Lotka-Volterra oscillation appears, where more predators mean fewer herbivores and then starving predators.</td></tr>
<tr><th align="left">Action</th><td>Commit <code>e338dfa</code> of 2026-12-23 (done with the AI coding tool) replaced the descriptions that did not hold with values measured on five seeds run for 60,000 ticks each. The 12 core tests came in with commit <code>a69fb88</code> on the same day.</td></tr>
<tr><th align="left">Result</th><td>Speed varied from 1.3× to 3.2× by garden (as measured then), so "3×" was removed, and the description of herbivore and carnivore counts was changed from following each other with a delay to moving in opposite directions at almost the same time. Re-running seeds 1 – 5 on 2026-12-24 gave the same <b>84 – 172 generations · 0 extinctions · split in 4 of 5</b>.</td></tr>
</table>

## 4. Results and limits

| Item | Result |
|---|---|
| Finding&nbsp;food | The share of herbivores facing food starts around 25%, the level of random movement, and is **over 50%** after 6,000 ticks (one fixed seed, core test) |
| Duel&nbsp;with&nbsp;first&nbsp;generation | 5 creatures each on the same 36 food items in the same spots. Close at the start (within the test's bounds of 0.6 – 1.7×); after 6,000 ticks the current generation eats **more than 2×** (one fixed seed, total of 20 duels, core test) |
| Long&nbsp;runs | 5 seeds × 60,000 ticks: **0 extinctions · 84 – 172 generations**, split into herbivores and carnivores in 4 of 5, share heading toward food at the end 59 – 76% (re-run on 2026-12-24). Split = at least 10 carnivores, with herbivores and carnivores each at 10% or more, held for 900 ticks (the rule in the code) |
| Save&nbsp;files | Saving and reopening gives the same world; 5 kinds of broken file are rejected without touching the current world (core test) |
| Tests&nbsp;·&nbsp;deploy | `node --test`: **12 pass** (Node 24, 2026-12-24). All 7 GitHub Pages builds succeeded, and the deployed file matches the repository (checked 2026-12-24) |

> [!WARNING]
> **Limits** — This is a simulation on simplified rules, not a model of real organisms, and counting a diet of 0.45 or more as a carnivore is an arbitrary threshold. Long runs were measured on 5 seeds only, with the default auto-restock on, which brings in random creatures when fewer than 25 remain (one run dropped to 22). That script is not in the repository; the repository's tests watch food finding and duels only up to 6,000 ticks, and no CI runs them. On screen, the first press of the duel button after opening the page uses teams picked when the page loaded, so it must be pressed again to see the current generation (confirmed on the deployed site, 2026-12-24).

## 5. Review

In December 2026, working with the AI coding tool, the screen was redesigned three times and 12 core tests were added, and along the way two descriptions in the README (3× speed · Lotka-Volterra oscillation) were **rewritten to match a re-measurement**. A script for the long runs and a setup that runs the tests automatically are still missing from the repository.

**If I did it again**, I would put the measuring script in the repository before writing any description, so that anyone can reproduce the same numbers.

## Code and running it

| Location | Contents |
|---|---|
| [`index.html`](index.html) | The whole program (2,243 lines). Part 1 simulation core (genes · neural network · food chain · saving), part 2 screen (Canvas 2D · graphs · panels) |
| [`tests/core.test.js`](tests/core.test.js) | 12 core tests (rules unchanged from the earlier version · save files · duel · history) |
| [`og.png`](og.png) | Preview image shown when the link is shared |

```bash
git clone https://github.com/MoriochoRadio/evolution-garden.git
cd evolution-garden
start index.html                 # Windows. Use open on macOS, xdg-open on Linux
node --test tests/core.test.js   # 12 core tests
```

A browser is all it needs; there is nothing to install, build or configure. The tests need Node.js (checked on Node 24, no extra packages).

## More

| Document | Contents |
|---|---|
| [Full&nbsp;project&nbsp;notes](docs/프로젝트_기록.md) | The entire previous README (why I built it · what you can see · technical choices Q&A · structure · verification, in Korean) |
| [Technical&nbsp;choices&nbsp;Q&A](docs/프로젝트_기록.md#왜-이렇게-만들었나--기술-선택-qa) | Why one file · 137 weights · no training · no hard-coded species (in Korean) |
| [Mindlings](https://github.com/MoriochoRadio/mindlings) | A repository that takes the same theme (neural networks + natural selection) in another direction with Godot 4 |

<sub>No external data (every value is generated at run time) · only the Pretendard font is loaded from a CDN (falls back to a system font) · a simplified simulation, not a biological model · the previous README says MIT, but there is no LICENSE file yet</sub>
