# Trace trainer: find out why your Delphi trace went wrong

A trace practice app for South African matric IT learners. When a trace goes wrong it stops at that entry,
asks one short question, and names the wrong idea behind the mistake, or says it is not sure. Then it runs
the whole program *as if that idea were true*, beside what Delphi really prints.

- **Try it:** https://trace-trainer.vercel.app. Press **Try an example mistake** to see the whole idea in
  two taps, with no Delphi needed.
- **Code:** https://github.com/reilisticdev/trace-trainer

![The trace table filling in on a phone](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/screenshots/1-trace-table.png)

## The problem

In the [November 2024 Grade 12 IT Paper 2](https://www.education.gov.za/LinkClick.aspx?fileticket=sRNTjUv9-6E%3d&tabid=5193&portalid=0&mid=13720), question 5.1.1 asks which code takes the month out of a
`dd/mm/yyyy` date. One of the two options is `copy(sDate,4,5)`. That is what you would write if you thought
the third number in `copy` says where to stop. It actually says how many characters to take.

A learner who holds that idea can keep getting such questions wrong, and a cross next to the answer does
not tell them why. The same is true of a trace table: it can show *where* you went wrong, not *which
belief* took you there.

I started with a plain trace table trainer, but explicit trace tables appeared in only three of the eight
DBE IT Paper 2s I checked (2022 to 2026), two of them from flowcharts ([my notes](https://github.com/reilisticdev/trace-trainer/blob/main/docs/research.md)). Smaller
code-tracing questions like the one above were in most of the others. So the table became the way in, and
finding the misunderstanding became the point.

That novices struggle to read code is documented. In a study of students from seven countries, many were
weak at predicting what short code does and at completing it; of 556 students given all twelve questions,
23% scored 4 or less ([Lister et al., 2004](https://doi.org/10.1145/1041624.1041673)). Those were university students, the questions mixed
both tasks, and completion was the weaker one, so this does not show how matric learners trace Delphi.

I found no official figures on Grade 12 IT enrolment or pass rates, and the DBE diagnostic reports do not
cover IT, so I make no claim about how many learners this affects.

## What it does

1. The learner taps the line that runs next, then answers what it changes. The table fills in row by row,
   with one value per executed line, like the DBE's own memo.
2. A wrong entry gets one chance to try the step again, without saying which part is wrong.
3. If the same answer comes back and it fits exactly one belief, a three-line question tests that belief.
4. The app names the idea only if the learner also answers that question the believer's way.
5. It then runs their idea on the whole program. A learner who thinks a `while` loop runs once before it
   checks sees that the program would print 11, 13, 19, when it really prints 10, 12, 18. Mixing up `DIV` and
   `MOD` in another snippet gives a program that would never finish.
6. A confirmed belief is tested again on a different snippet. Get it right there and the app says so.
7. Every correction shows the working, such as "iTotal is 15 (12 + 3)", even when the app is not sure why.

![A wrong entry circled, with the follow-up question](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/screenshots/3-follow-up.png)
![The named belief and why](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/screenshots/4-named.png)

Five beliefs, across six snippets. For the first, an exam paper shows that examiners expect the mistake. The
rest are hypotheses, and a classroom study would have to confirm them all ([evidence](https://github.com/reilisticdev/trace-trainer/blob/main/docs/evidence.md)):

- **The third number in `copy` is where to stop**: A DBE paper offers it as a wrong option
- **A `while` loop runs once before it checks**: Hypothesis; research names while loops as a problem area
- **The total starts again on every pass**: Hypothesis; research names variables as a problem area
- **The `for` loop stops before its last value**: Hypothesis
- **`DIV` and `MOD` are the other way round**: Hypothesis

## What is new, and what is not

Diagnosing the faulty rule behind a wrong answer is an old idea: Brown and Burton's BUGGY did it for
arithmetic in [1978](https://doi.org/10.1207/s15516709cog0202_4). In programming, Sekiya and Yamaguchi published a [tracing quiz set](https://doi.org/10.1145/2526968.2526978) to
identify misconceptions in 2013, and [Lu and Krishnamurthi](https://doi.org/10.1145/3649823) (2024) built "misinterpreters", which run
code under a misconception, to classify university students' answers.

This project puts that kind of engine in the learner's hands. Instead of only classifying the answer, it
shows the learner their own idea running to the end. Setting a wrong idea against what really happens is
called cognitive conflict. Combined with visualisation, it helped novices build better mental models of
assignment in an [initial study](https://doi.org/10.1145/1352135.1352253). That study was not about tracing, Delphi or this app.

The rest of what is new is the setting: Delphi tracing as South African learners are examined on it, on a
phone, with no server.

I tried three free trace table tools ([notes](https://github.com/reilisticdev/trace-trainer/blob/main/docs/research.md)). One, [TraceTablePractice](https://tracetablepractice.netlify.app/), marks every
cell and shows expected against actual; in my test it said "Well done!" with a wrong final output. The
other two counted correct cells. In that quick test none of the three named the mistaken idea, and I
found no Delphi tool.

The part I care most about is restraint. A diagnosis that is wrong teaches the wrong lesson, so the app
names nothing when the evidence is a single True or False, a value one out, a value copied from elsewhere
in the table, or anything two explanations fit.

![An unexplained mistake: the app says it is not sure](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/screenshots/2-not-sure.png)

## How it is built

- **Phone first, like an answer book:** your entries in blue, corrections circled in red.
- **Offline:** an installable web app, about 140 KB to download and 330 KB stored, for learners who cannot
  count on data. No account, and a trace in progress survives a reload.
- **No interpreter and no AI model at runtime:** each snippet is a small hand-written program that
  generates the right answer, each believer's answer and the likely slips ahead of time. The app only
  compares. The same input always gets the same diagnosis.
- **Checked against a compiler:** every step of all six snippets matches Free Pascal 3.2.2 in Delphi mode
  ([evidence](https://github.com/reilisticdev/trace-trainer/blob/main/tests/pascal/README.md)). This is not Embarcadero Delphi.
- **Accessible:** automated checks found no violations on nine screen states, and a full trace works by
  keyboard alone.

Reviews during the build found the app could call a simple slip a belief: skipping a row, being one out,
or copying the wrong value. Each is now blocked and has a test.

## Evaluation

**No person has tested this app yet.** Everything here is automated or simulated ([details](https://github.com/reilisticdev/trace-trainer/blob/main/docs/evaluation.md)).

- **Could one belief be mistaken for another?**: Not at the first step where it shows up, for any of the five (unit tests)
- **Do ordinary slips look like beliefs?**: Of 439 simulated slips at steps where a belief is possible, 5 (1.1%) brought up its follow-up question. Three of them are an early "Program ends"
- **What happens with traces written by AI "students"?**: In 24 traces, 8 had no mistake. The app picked out the belief the AI had been told to hold 6 times, never a different one, and said "not sure" 10 times
- **Is "your idea, run" right?**: Yes, for all 12 snippet and belief pairs, against versions written separately by hand
- **Does the live site work offline?**: Yes, on phone and desktop sizes, with the network cut

Read these carefully. The slips are ones I thought of. Tapping "Program ends" too early brings up the
for-loop question in 3 of the 25 cases where it could, far more often than other slips. The persona traces
exercised only three of the five beliefs. Two of the four AI personas were described in words
close to the beliefs, so their matches show the wiring works, not that the diagnosis is accurate. A screen
reader and a real low-end Android phone have not been tried. I have **no evidence yet that anyone learns
more** by using it.

## Plan to evaluate with learners

With a school's permission and guardians' consent for anyone under 18:

1. **Before:** a 15-minute paper trace test covering all five beliefs, marked by a teacher who has not seen
   the app.
2. **Is the diagnosis right?** 8 to 10 learners use it while thinking aloud. Two people judge, for each
   stop, whether the learner really held the named belief.
3. **Does it help?** Half a class uses the app for two sessions while half traces on paper, then they swap,
   with matched tests between and two weeks later.
4. **Teacher review** of the snippets and wording for exam accuracy, and testing on low-end Android phones.
5. Report group sizes and null results. A class this size can expose problems but cannot prove a gain.

## What is next

More snippets and beliefs, grounded in what learners actually write; a way for a teacher to see which
ideas a class shares; and the classroom study above.

## How AI was used

I am a university IT student. I set the problem and constraints and made the go and no-go decisions. An AI
coding assistant (Claude Code) did much of the work under that direction: research, code, tests, the
simulated evaluation, the demo video and drafts of this text. "Council" reviews and "students" mentioned in the repository
are AI simulations, never people. The app itself uses no AI.
