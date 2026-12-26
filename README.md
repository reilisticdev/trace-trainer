# Trace trainer

[![Checks](https://github.com/reilisticdev/trace-trainer/actions/workflows/checks.yml/badge.svg)](https://github.com/reilisticdev/trace-trainer/actions/workflows/checks.yml)

Trace practice for South African matric IT learners that works out *why* a Delphi trace went wrong. When a
mistake fits one wrong idea, it checks that idea with a short question, then runs that idea beside Delphi,
one step at a time, to the line where the two split.

**[Open the app](https://trace-trainer.vercel.app)** and press **Try an example mistake**. Two taps
name the idea and a third starts the two runs. You don't need to know Delphi. Or
**[watch the video](https://youtu.be/q7rWVLgSZMQ)**, under two minutes, with a voice and captions.

![Two runs of one program. At line 4 Delphi skips the loop body, and the learner's idea runs it](docs/devpost-images/4-two-runs.png)

| Follow-up question | The idea, named | Retest passed |
|---|---|---|
| ![Wrong entry circled, with a short question](docs/screenshots/3-follow-up.png) | ![The named idea and why it is wrong](docs/screenshots/4-named.png) | ![Retest passed, on a different snippet](docs/screenshots/5-retest-passed.png) |

**Teachers:** [one page to print](https://trace-trainer.vercel.app/#teachers), with a question for each of the five ideas.

No learner has tested it yet. See the [evaluation](docs/evaluation.md) for what has and has not been checked.

## How it works

Each snippet is a small TypeScript program in `scripts/snippets.ts`, not a Delphi interpreter.
Ahead of time, a generator works out for every step the right answer, the answer each wrong idea would
give, and the ordinary slips that could look like one. It also runs each program from start to finish under
each wrong idea. The app only compares against the resulting JSON, so it works offline with no back end,
account or AI model, and the same answer always gets the same diagnosis.

It says "I'm not sure why" when the evidence is weak: a lone True or False, a value one out, a value copied
from the table, or an answer that also fits another idea or a slip it checks for. One exception: an early "Program ends" fits both a
slip and the for-loop idea, so there only the follow-up question decides.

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
pnpm video          # films the demo from the app, frame by frame, with a voice and captions. Set APP_URL to the app to film
pnpm pdf            # the version for judges, docs/trace-trainer-entry.pdf
```

The two browser commands, the video and the PDF need `playwright-cli`. The video also needs
`ffmpeg` and an offline voice model (see `scripts/video/make.ts`). After changing a snippet, run `pnpm traces`.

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
