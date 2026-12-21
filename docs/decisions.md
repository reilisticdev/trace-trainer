# Decisions

## 22 Dec 2026

- Trace tables appear in only 3 of 8 DBE Paper 2s checked (see research.md). That met the agreed stop
  condition. Decision: keep Delphi, change the product from a trace table trainer to mistake diagnosis.
  Python rejected: that space has more tools.
- No human testers. Evaluation is separability tests, simulated AI personas, and Playwright audits,
  all labelled as simulated, plus a classroom evaluation plan for after the hackathon.
- Demo video: automated recording, no voice or camera.
- Start with 5 beliefs and 6 snippets; 8 is the stretch goal.
- One static three-line probe per belief and a simple retest queue.
- Entry is "tap the next line, then type what changed". This stops skipped rows breaking alignment.
- The student checks a wrong answer once before any diagnosis, to catch typos.
- The 2026 memo writes `iLoop = 4` after a `for` loop. Delphi leaves it undefined, so it is optional.
- Code lives in C:\dev\Personal\trace-trainer, on `main`.

## Council on the idea (simulated reviewers, not user testing)

Counted as the day 1 council. Next: end of day 4.

| Seat | Worst flaw | Fix | Decision |
|---|---|---|---|
| Judge | Whole-table matching is brittle | Follow through; publish a separation matrix | Diagnose first wrong step only; matrix to do |
| Teacher | One wrong table does not identify one belief | Diagnose only unique matches | Adopted |
| Student | Six columns on a phone; typo read as a belief | One row at a time; check typos | Adopted |
| Engineer | A skipped row shifts everything | Compare from the first divergence | Adopted |

## Open

- The three beliefs so far (for stops early, total resets, while runs first) are not yet backed by research.
- Persona simulations must not be shown the belief rules, must include unmodelled errors and typos, and
  must report the false-diagnosis rate.
