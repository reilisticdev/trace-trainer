# Evaluation

**No human has tested this app.** Everything below is automated or simulated.

| Question | How it was checked | Result |
|---|---|---|
| Do the traces match real code? | Compiled in Free Pascal, Delphi mode (`tests/pascal/`) | All 6 snippets match step for step |
| Can each belief be told apart? | Unit tests: unique among the beliefs, and the slips we modelled, where it first shows. One exception: an early "Program ends" matches the for-loop belief | All 5 beliefs, on 2 or 3 snippets each |
| Are the two runs right? | `tests/beliefs.test.ts` and `tests/runs.test.ts`: each belief written a second time, separately, as ordinary code | All 12 snippet and belief pairs match line by line, and all differ from the real output |
| Do the runs split where they should? | `tests/split.test.ts` | In all 12, the split is at the row a learner with that belief would have entered |
| Can both runs always be seen? | `tests/e2e/split-run.js`: 36 runs at 320, 375 and 1366px, including fast and repeated taps | Both markers in view at 326 of 330 steps. At the other 4, all at 320px, the lines are too far apart to fit and the panel names both. The last comparison cannot be skipped by a double tap |
| Are slips mistaken for beliefs? | [Slip stress test](evaluation-slips.md), simulated | At steps where a belief is possible, 5 of 438 slips (1.1%) led to its follow-up question |
| Do written traces lead to sensible names? | [Persona replay](evaluation-personas.md), 4 AI personas, 24 traces | Asked the follow-up for the described belief 6 times, for another 0 times, 10 "not sure", 8 with no mistake |
| Does the screen agree with the engine? | `tests/e2e/persona-flow.js` plays the persona traces in the browser | Same verdict at all 16 stops |
| Accessibility | `tests/e2e/a11y.js`: axe on 14 screen states, one keyboard-only trace | No violations; focus never lost or hidden in 23 steps |
| Large text and wrong taps | `tests/e2e/answer-panel.js`: 200% text at 320 and 375px, an undone line choice, empty answers | Nothing cut off in the answer panel |
| Links to one idea | `tests/e2e/ideas.js`: opens each of the five ideas from the teacher page and plays it | All five name the idea and reach the split, and the learner's own saved trace is untouched |
| AI review (simulated) | Several rounds of AI reviewers, on the live site and on the files | Found a wrong follow-up question, double taps counting twice, false "Retest passed" messages and layout faults, since fixed. Retests are checked by `tests/e2e/offline-retest.js` |
| Does it work on a phone and offline? | `tests/e2e/` at 375px; `pnpm test:live` on the live site at phone and desktop sizes | No sideways scroll or console errors; loads with the network off |
| How big is it? | Live site, measured 22 Dec 2026 | About 136 KB to download with every offline file, 354 KB stored |

Automated checks find only part of the accessibility problems. Not yet done: a screen reader, a real
low-end Android phone, and any evidence of learning.

## Known weaknesses

The five slips that still lead to a follow-up question (listed in [evaluation-slips.md](evaluation-slips.md)):

- Tapping "Program ends" early twice looks like "the for loop stops early" (3 of them: every step where that
  belief predicts the tap). We kept it:
  ignoring that tap would leave the belief impossible to detect in the current snippets.
- Two typing slips in "Adding digits", at steps 7 and 8, look like DIV and MOD swapped. The belief is
  normally caught earlier, at step 4.

A retest passes at the last step that could catch the belief, if it is answered correctly first time. If the
learner gives that belief's answer on the way, even once, even if nothing was named, it stays queued for another snippet.

The student sees a belief's name only if they then answer its follow-up question the believer's way. No
test measures how students answer it. A mistake we did not model gets "not sure why".

## Classroom evaluation plan, after the hackathon

Not run. The materials are in the [study kit](study-kit.md): two matched tests, a marking key, a coding sheet and a
timeline. It needs a school's permission, and consent from guardians for learners under 18.

1. **Who:** one or two Grade 11 or 12 IT classes, ideally 20 to 40 learners, with approval from the school and,
   where needed, the provincial education department, and guardians' consent for anyone under 18. Learners must
   agree too, may stop at any time, and results never count for marks.
2. **Teachers and phones first:** two teachers check the items and wording, and the app is tried on low-end Android
   phones.
3. **Diagnosis check:** 8 to 10 learners use the app while saying their thinking aloud. For each stop,
   two people write down what the learner believed before they see what the app named. These learners do not join
   the learning check. Report precision, and how often it said "not sure" when both raters had seen one of the five
   beliefs. If they agree with the app on fewer than 8 in 10 named beliefs, fix the diagnosis first.
4. **Before:** a 15-minute paper trace test with items for all five beliefs. The teacher marks it without
   seeing the app.
5. **Learning check:** learners are split at random. Half use the app for two sessions. Half trace the same programs
   on paper, with a teacher marking and explaining, so both halves get feedback. A matched test on new programs
   compares the halves, then they swap.
6. **Lasting check:** the first form again, two weeks after the swap. Both halves have used the app by then, so it shows
   what lasts, not app against paper.
7. **Report:** every number with its group size, including null results. A class this size can show a
   problem with the diagnosis but cannot prove a learning gain.
