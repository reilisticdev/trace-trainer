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
- Code lives on `main`.

## Council on the idea (simulated reviewers, not user testing)

Counted as the day 1 council. Next: end of day 4.

| Seat | Worst flaw | Fix | Decision |
|---|---|---|---|
| Judge | Whole-table matching is brittle | Follow through; publish a separation matrix | Diagnose first wrong step only; matrix to do |
| Teacher | One wrong table does not identify one belief | Diagnose only unique matches | Adopted |
| Student | Six columns on a phone; typo read as a belief | One row at a time; check typos | Adopted |
| Engineer | A skipped row shifts everything | Compare from the first divergence | Adopted |

## Open

- Research backs the areas, not our exact rules (see evidence.md). DBE diagnostic reports do not cover IT.
- Persona simulations must not be shown the belief rules, must include unmodelled errors and typos, and
  must report the false-diagnosis rate.

## 22 Dec 2026, snippets 2-6

- Added beliefs: DIV and MOD swapped; the third number in copy is where to stop.
- A wrong True or False alone never names a belief. It is a coin flip.
- A value one out (number off by one, text one character short or long) never names a belief. Three
  snippet steps and two probes were changed so each belief's answer is further off than that.
- Six snippets, five beliefs, each named on at least one snippet at the first step where it shows.
- All five beliefs appear on at least two snippets, so the retest queue has somewhere to send a student.
- Copying another value from the table, and a dropped digit, now block naming. "Spare sweets" (times 14)
  and "Dividing down" (DIV 3) changed so their beliefs stay detectable.
- After each answer, keyboard focus moves to the last line that ran.
- Kept the five remaining false suspicions: the follow-up question already stands between each one and a
  name, and removing the "Program ends" cases would need new snippet endings and re-verification.
- 22 Dec: nine simulated reviewers (five on the live site, four on files), scoring before the fixes. Scores: judge 66 (files) and 67 (live) out of 100, teacher 7/10,
  student 6/10, engineer 7/10. Fixed: invalid while follow-up, missed diagnosis after a False check,
  double taps, small-phone layout, focus and screen-reader gaps, lost progress on snippet change, headers.
- Not done: a reason for each "not sure".
- 22 Dec: published to github.com/reilisticdev/trace-trainer and https://trace-trainer.vercel.app.
- Added "Try an example mistake", for people who do not know Delphi, and progress that survives a reload.
- Second council, on the live site: judge 74/100 (was 67), teacher 8/10 (was 7),
  student 7/10 (was 6), engineer 7/10. Scored before these fixes. Fixed: a
  false statement about `repeat … until`, no message when a retest was passed, the example being hard to
  follow without Delphi, browser checks that could not fail, and lost half-finished traces. Corrections now
  show the working. Known: one row of Spare sweets shows 7 beside 7 by coincidence.
- Added "your idea, run": the whole program under the named belief, beside its real output. One strong
  feature was chosen over several small ones. Prior art is credited in evidence.md.
- Code frozen after this. Only the submission itself and factual corrections from here.
- Reopened on 22 Dec for faults a final AI tester and engineer found: two ways to a false "Retest passed",
  a line choice that could not be undone, and text cut off at 200% size. Each fix has a browser check.

## 22 Dec 2026, improvements before the deadline

- Reopened again, at the entrant's request, with a week left. Work stayed on a `next` branch until
  every check had passed, then went live on 22 Dec with the new video, PDF and Devpost text.
- "Your idea, run" is now something to watch. Two markers step through the same code, one for the idea and one
  for Delphi, from the row where they split. Rows that run the same line are lined up, so an extra or missing
  pass shows as one run waiting. The runs are generated, and written a second time, separately, in `tests/runs.test.ts`.
- Three columns on a laptop, so a circled mistake sits beside its explanation. Numbered snippets replace the
  menu and show what is finished and what is due for a retest.
- Tips show for the first five rows and after a wrong try, then make way for the code. After line 1, no tip says which line
  runs, or what the answer is, since that would hide the mistake the app is looking for.
- Research found no measured rate for these five ideas among school learners. The write-up says so.
- Gaps considered with a researcher (22 Dec), and what was done:

  | Gap | Decision |
  |---|---|
  | Teachers cannot see which wrong ideas to expect | Built: a one-page guide at `#teachers`, printable, made from the app's own data |
  | A teacher cannot see what the app found | Built: a summary the learner can copy. No name, mark or date, and the app sends nothing |
  | "Not sure" gives no reason | Not built. A reason could sound like a diagnosis |
  | The learner never explains the correction | On the teacher page, as a question to ask. The app cannot check free text |
  | Tracing with no device | Partly: the teacher page works on paper. Printed snippets would lose the diagnosis |

- Simulated council on the new screens, scoring before these fixes: engineer 82, teacher 70, student 70 out of 100. Fixed: a double
  tap that skipped the ending, lost keyboard focus, long announcements, ticks that vanished, no reason given
  for a split, a tip that could hide the reset idea, and too much text once an idea was named.
- Third simulated round, with a new judge who had not seen the entry: engineer 93, student 90, teacher 86, judge 68. A
  fact-checker went through about 120 claims. The judge took most marks off because no learner has used the app, which
  no more building can fix. Done since: a study kit with matched tests, a marking key and a coding sheet; a fairer
  comparison (the paper half now gets feedback too); the example reaches the two runs whichever answer is tried; long
  tables stay on a laptop screen; and nine claims reworded to say less.

## 26 Dec 2026, last council round before the freeze

Six simulated reviewers, new to the entry, on the live version. Scores before these fixes, out of 100: judge 70, engineer 80,
teacher 82, student 82 (90 as a judge), design and accessibility 90. A redesign was considered and turned down: the
faults were specific, and the checks still passed.

- **"Retest passed" could come too early, or after a corrected mistake.** Two reviewers found it by different routes. It now
  passes at the last step that could show the idea, and one wrong try is enough to keep it queued.
- **The exam mistake was not in the demo.** Each idea now has a link that plays it, such as `#idea-copy-end-position`. The story links
  to it, and so does the teacher page. It leaves the learner's own trace alone.
- **An originality claim was too strong.** Lu and Krishnamurthi had suggested stepping through a misinterpreter, and Lu's 2025
  dissertation describes contrasting two traces. The write-up now says so.
- **A miscount.** All five papers without a trace table have a code-reading question, not four.
- **Content.** `'ORANGE'` and `'GARDEN'` ended where the right answer ended, so "copy takes the rest" also got them right. Now `'ORANGES'` and
  `'GARDENS'`. Some explanations use plainer words. A note says what the 2026 memo writes that the app does not.
- **Smaller:** large text no longer breaks the comparison, the page no longer jumps when an idea is named, conditions take focus,
  a number box refuses words, `010` counts as 10, and the retest badge restarts a finished snippet.
- **Second round on the fixes:** engineer 80, student 89 (88 as a judge), and another new judge 66. The engineer found two more ways to a
  false pass, so any answer that fits the idea now keeps it queued. The student found the exam example unclear, so each example
  has its own plain sentence and marks the line it is about. The judge put about 15 of the missing marks down to having no real
  learners or teachers, which will not change before the deadline.
- **Not done:** a reason for every "not sure" (it could sound like a diagnosis; `for` rows now give their range), browser Back closing
  the comparison, two tabs open at once, a new video for small wording changes, and an array snippet, which needs two snippets and new compiler
  checks.
