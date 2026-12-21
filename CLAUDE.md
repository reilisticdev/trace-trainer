# Trace trainer

Solo hackathon entry for ConstructEd 2026. Delphi trace practice that works out which wrong belief
produced a mistake. Offline PWA. No backend, accounts, runtime LLM or Delphi interpreter.

Deadline 29 Dec 2026 07:45 SAST. Freeze 28 Dec 18:00 SAST. Later: Syntax Hacks, 17 Jan 2027 5pm EST.
Judging: problem 30, originality 25, prototype 25, evaluation and planning 20.

## Commands
- `pnpm dev`, `pnpm build`, `pnpm test`, `pnpm test:browser`, `pnpm test:live`
- `pnpm traces` regenerates `src/data/snippets.json` from `scripts/snippets.ts`. Never hand-edit it.

## Layout
- `scripts/` snippet programs and generator
- `src/data/` generated snippets, hand-written beliefs and probes
- `src/engine/` pure checking and session logic
- `src/components/` small React components
- `tests/` Vitest; `tests/pascal/` compiler evidence
- `docs/` research, evidence, evaluation, decisions, write-up (`devpost.md` is generated from it)

## Rules
- Correctness, tests and evaluation are never cut.
- Name a belief only when the student repeats the answer and exactly one rule predicts it. Else "not sure why".
  A lone True/False or a value one out is never evidence.
- Every snippet needs a compiler check, and every belief must be uniquely separable on it.
- One row per executed numbered line, only the changed value filled, as in DBE memos.
- Do not claim "marks like DBE". Original snippets only; never copy exam code.
- Write-up: every claim has a link or our own data. Simulations are labelled simulated, never user testing.
- Disclose AI assistance. Honest, dated commits.
- Ask before publishing (push, deploy, Devpost), installs over 200 MB, deleting outside the project,
  messaging anyone, accepting terms or spending money. The user types all passwords and codes.
- Casing: sentence case.
