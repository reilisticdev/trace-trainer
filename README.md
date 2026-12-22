# Trace trainer

[![Checks](https://github.com/reilisticdev/trace-trainer/actions/workflows/checks.yml/badge.svg)](https://github.com/reilisticdev/trace-trainer/actions/workflows/checks.yml)

Trace practice for South African matric IT learners that works out *why* a Delphi trace went wrong. When a
mistake fits one wrong idea, it checks that idea with a short question, then runs the whole program as if
the idea were true, beside what Delphi really prints.

**[Open the app](https://trace-trainer.vercel.app)** and press **Try an example mistake**. It takes two
taps and needs no Delphi.

| Trace | Follow-up question | Your idea, run |
|---|---|---|
| ![Trace table filling in](docs/screenshots/1-trace-table.png) | ![Wrong entry circled, with a short question](docs/screenshots/3-follow-up.png) | ![The named mix-up, with what it would print beside what Delphi prints](docs/screenshots/4-named.png) |

No learner has tested it yet. See the [evaluation](docs/evaluation.md) for what has and has not been checked.

## How it works

Each snippet is a small hand-written TypeScript program in `scripts/snippets.ts`, not a Delphi interpreter.
Ahead of time, a generator works out for every step the right answer, the answer each wrong idea would
give, and the ordinary slips that could look like one. It also runs each program from start to finish under
each wrong idea. The app only compares against the resulting JSON, so it works offline with no back end,
account or AI model, and the same answer always gets the same diagnosis.

It says "I'm not sure why" when the evidence is weak: a lone True or False, a value one out, a value copied
from the table, or anything two explanations fit.

| Folder | Holds |
|---|---|
| `scripts/` | Snippet programs, generator, simulated evaluation, browser test runner |
| `src/engine/` | Checking, session and retest logic, with no React |
| `src/components/` | Interface |
| `src/data/` | Generated snippets; wrong ideas and their follow-up questions |
| `tests/` | Unit tests, Free Pascal evidence, browser checks, AI persona traces |
| `docs/` | [Write-up](docs/writeup.md), [evaluation](docs/evaluation.md), [evidence](docs/evidence.md), [research](docs/research.md), [decisions](docs/decisions.md) |

Built with React, TypeScript, Vite, Tailwind CSS and Vitest.

## Run it

Needs Node 22.18 or newer and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev
```

## Check it

```sh
pnpm test           # engine, diagnosis rules, saved progress, compiled Pascal output
pnpm test:browser   # phone, laptop, keyboard, accessibility and offline checks
pnpm test:live      # the same flow against the deployed site
pnpm evaluate       # simulated slips, writes docs/evaluation-slips.md
pnpm replay         # AI persona traces, writes docs/evaluation-personas.md
pnpm video          # films the demo from the live app, frame by frame
```

The two browser commands and the video need `playwright-cli`, and the video also needs `ffmpeg`. After changing a snippet, run `pnpm traces`.

**Free Pascal.** Each `tests/pascal/*.pas` prints the line number and value after every step, and
`pnpm test` compares the saved output with the app's steps. To repeat it:

```sh
fpc tests/pascal/running_total.pas
./tests/pascal/running_total   # must match running_total.out
```

These runs use Free Pascal 3.2.2 in Delphi mode, not Embarcadero Delphi
([details](tests/pascal/README.md)).

## About

Made for [ConstructEd 2026](https://constructed-2026.devpost.com/) by a university IT student, with AI
assistance (Claude Code). Not affiliated with the Department of Basic Education.
