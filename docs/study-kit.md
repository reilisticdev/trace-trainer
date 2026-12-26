# Study kit for the classroom evaluation

Ready to use, but **not used yet**. No school has agreed to it. It needs approval from the school and, where needed, the
provincial education department, and consent from guardians and learners. Learners may stop at any time, and results
never count for marks.

## Timeline, counted from approval

| Week | What happens | Who |
|---|---|---|
| 0 | Two teachers check the items and this kit. Test on low-end Android phones | Teachers, me |
| 1 | Think-aloud check of the diagnosis | 8 to 10 learners, two raters |
| 2 | Decide: carry on only if the diagnosis passes (see below) | Me, raters |
| 3 | Pre-test, 15 minutes | Everyone in the class study |
| 3 and 4 | Two sessions of 30 minutes: app, or paper with a teacher marking and explaining | Two halves, split at random |
| 4 | Post-test, 15 minutes. **This is the main result** | Everyone |
| 5 | The halves swap | Everyone |
| 6 and 7 | Nothing. A gap of two weeks | |
| 8 | Delayed test, using the first form again. It shows what lasts, not app against paper | Everyone |

## What counts as success, decided now

- **Main result:** the difference between the halves in marks out of 5 on the post-test, allowing for the pre-test.
  Reported with group sizes and a range, whatever it shows. A class of 20 to 40 can expose problems. It cannot prove a gain.
- **Diagnosis check, before anything else:** the raters agree with at least 8 in 10 of the ideas the app named. If not, I fix
  the diagnosis first and stop there. If the app names fewer than 10 ideas in total, the check is undecided and I add
  learners. Raters work from a recording, paused before the app responds.
- **Also reported:** how often the app said "not sure" when the raters agreed on one of the five ideas (missed), and how many
  post-test answers were the believer's answer.

## The two test forms

Half the class gets form A first and half gets form B first. Learners write the final value of each variable asked for,
and one sentence on how they got it. No computer.

| Item | Form A | Form B |
|---|---|---|
| 1 | `iMarks := 50;`<br>`while iMarks < 50 do`<br>`  iMarks := iMarks + 10;`<br>What is `iMarks`? | `iStock := 8;`<br>`while iStock > 8 do`<br>`  iStock := iStock - 3;`<br>What is `iStock`? |
| 2 | `iSum := 0;`<br>`for i := 2 to 4 do`<br>`  iSum := iSum + i;`<br>What is `iSum`? | `iSum := 0;`<br>`for i := 3 to 5 do`<br>`  iSum := iSum + i;`<br>What is `iSum`? |
| 3 | `iTotal := 4;`<br>`for i := 1 to 3 do`<br>`  iTotal := iTotal + 2;`<br>What is `iTotal`? | `iTotal := 5;`<br>`for i := 1 to 4 do`<br>`  iTotal := iTotal + 3;`<br>What is `iTotal`? |
| 4 | `iA := 23 DIV 7;`<br>`iB := 23 MOD 7;`<br>What are `iA` and `iB`? | `iA := 38 DIV 6;`<br>`iB := 38 MOD 6;`<br>What are `iA` and `iB`? |
| 5 | `sWord := 'PLANET';`<br>`sPart := copy(sWord, 2, 3);`<br>What is `sPart`? | `sWord := 'GARDENS';`<br>`sPart := copy(sWord, 3, 4);`<br>What is `sPart`? |

## Marking key

One mark for a right answer. Write B next to a believer's answer. For item 4 both values must be right.
The marker does not know which half a learner was in.
The right answers were [compiled in Free Pascal](../tests/pascal/study_kit.pas), and
[a test](../tests/study-kit.test.ts) checks both answer columns.

| Item | Idea it tests | A: right | A: believer | B: right | B: believer |
|---|---|---|---|---|---|
| 1 | A while loop always runs at least once | 50 | 60 | 8 | 5 |
| 2 | The for loop stops before its last value | 9 | 5 | 12 | 7 |
| 3 | The total starts again on every pass | 10 | 6 | 17 | 8 |
| 4 | DIV and MOD are the other way round | 3 2 | 2 3 | 6 2 | 2 6 |
| 5 | The third number in copy is where to stop | LAN | LA | RDEN | RD |

## Coding sheet for the think-aloud check

The learner uses the app and says what they are thinking. **Each rater fills in the first three columns alone, before seeing
what the app said.** These learners do not join the class study.

| Stop | What the learner said, in their words | Rater's code | What the app said | Agree? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |

Codes: **1** to **5** for the ideas in the marking key, **S** slip (they knew better), **O** another wrong idea, **?** cannot
tell. Every stop is coded, including those where the app was not sure.

- **Precision** = stops where the app named an idea and the raters coded the same one ÷ stops where the app named an idea.
- **Missed** = stops where both raters coded the same idea from 1 to 5 and the app was not sure ÷ all stops they coded that way.
- Report how often the two raters agreed with each other before any discussion.
