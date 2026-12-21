# Evaluation

**No human has tested this app.** Everything below is automated or simulated.

| Question | How it was checked | Result |
|---|---|---|
| Do the traces match real code? | Compiled in Free Pascal, Delphi mode (`tests/pascal/`) | All 6 snippets match step for step |
| Can each belief be told apart? | Unit tests: unique among beliefs and slips where it first shows | All 5 beliefs, on 2 or 3 snippets each |
| Are slips mistaken for beliefs? | [Slip stress test](evaluation-slips.md), 1,335 simulated slips | 10 false names (0.7%) |
| Do written traces lead to sensible names? | [Persona replay](evaluation-personas.md), 4 AI personas | 7 named as described, 0 others, 10 "not sure" |
| Does it work on a phone and offline? | `tests/e2e/`, 375px browser | No sideways scroll or console errors; loads with the network off |

Not yet done: accessibility audit, a real low-end Android phone, and any evidence of learning.

## Known weaknesses

- Tapping "Program ends" early twice is read as "the for loop stops early" (3 of 81 tries).
- One step in Halving reads some typing and copying slips as DIV and MOD swapped.
- The follow-up question is what separates a belief from a slip in these cases, and no test measures how
  students answer it.
- A student with a mistake we did not model gets "not sure why".

## Classroom evaluation plan, after the hackathon

Not run. It needs a school's permission, and consent from guardians for learners under 18.

1. **Who:** one or two Grade 11 or 12 IT classes, ideally 20 to 40 learners.
2. **Before:** a 15-minute paper trace test with items for all five beliefs. The teacher marks it without
   seeing the app.
3. **Diagnosis check:** 8 to 10 learners use the app while saying their thinking aloud. Two people code
   each stop: did the learner hold the belief the app named? Report precision, and how often it said
   "not sure".
4. **Learning check:** half the class uses the app for two sessions while half does ordinary paper tracing,
   then they swap. Both take a matched post-test between the halves and again two weeks later.
5. **Report:** every number with its group size, including null results. A class this size can show a
   problem with the diagnosis but cannot prove a learning gain.
