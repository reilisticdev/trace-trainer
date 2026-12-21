# Trace trainer

Practise Delphi trace tables for South African matric IT, and find out *why* a trace went wrong. It stops
at the first wrong entry, asks a short follow-up question, and names the wrong idea only when the evidence
fits one, otherwise it says it is not sure.

**Live app:** https://trace-trainer.vercel.app (works offline after the first load)

![A wrong entry circled in red, with a short follow-up question](docs/screenshots/3-follow-up.png)

No human has tested it yet. See the [evaluation](docs/evaluation.md) and the [write-up](docs/writeup.md).

## How it works

Every snippet is a small hand-written TypeScript program (`scripts/snippets.ts`), not a Delphi
interpreter. For each step, the generator records the right answer, what a student holding each wrong
belief would write, and which ordinary slips are possible. The result is plain JSON that the app compares
against. There is no server, account or AI model at runtime.

| Folder | Holds |
|---|---|
| `scripts/` | Snippet programs, generator, simulated evaluation |
| `src/data/` | Generated snippets; beliefs and follow-up questions |
| `src/engine/` | Pure checking, session and retest logic |
| `src/components/` | React components |
| `tests/` | Unit tests, compiler outputs, browser tests, AI persona traces |
| `docs/` | Research, evidence, decisions, evaluation, write-up |

React, TypeScript, Vite, Tailwind, `vite-plugin-pwa`, Vitest.

## Run it

Needs Node 22.18 or newer and pnpm.

```
pnpm install
pnpm dev
```

## Test it

```
pnpm test        # engine, separability, false-diagnosis and compiler-output tests
pnpm evaluate    # simulated typing slips, writes docs/evaluation-slips.md
pnpm replay      # AI persona traces, writes docs/evaluation-personas.md
pnpm test:live   # phone and desktop check of the deployed app (needs playwright-cli and bash)
```

The browser tests in `tests/e2e/` each say at the top how to run them.

### Check the Delphi with Free Pascal

Each `tests/pascal/*.pas` prints the line number and value after every step. With Free Pascal 3.2.2:

```
fpc tests/pascal/running_total.pas
./tests/pascal/running_total
```

The output must equal `running_total.out`, and `pnpm test` checks that file against the app's steps.
These are Free Pascal runs in Delphi mode, not Embarcadero Delphi. See `tests/pascal/README.md`.

Built by a university IT student with AI assistance (Claude Code). Not affiliated with the DBE.
