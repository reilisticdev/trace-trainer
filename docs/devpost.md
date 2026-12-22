# Trace trainer: find out why your Delphi trace went wrong

A trace practice app for South African matric (Grade 12) IT learners. If you give the same wrong answer twice and
it fits one wrong idea, the app asks a short question. If your answer fits that idea too, it names the idea and runs
the program twice, side by side: once *as if that idea were true*, and once as Delphi runs it. You see the exact line
where the two runs split, and why. If nothing fits, it says it is not sure.

- **Try it:** https://trace-trainer.vercel.app. Press **Try an example mistake**. Two taps name
  the idea and a third starts the two runs. You don't need to know Delphi.
- **Watch it:** https://youtu.be/q7rWVLgSZMQ, under two minutes, with a voice and captions.
- **Code:** https://github.com/reilisticdev/trace-trainer

![Two runs of one program. At line 4 Delphi skips the loop body, and the learner's idea runs it](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/devpost-images/4-two-runs.png)

![The program and its trace table, filling in on a phone. A wrong entry circled, with the follow-up question](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/devpost-images/1-trace-and-question.png)

## The problem

In the [November 2024 Grade 12 IT Paper 2](https://www.education.gov.za/LinkClick.aspx?fileticket=sRNTjUv9-6E%3d&tabid=5193&portalid=0&mid=13720), question 5.1.1 asks which code takes the month out of a
`dd/mm/yyyy` date. One of the two options is `copy(sDate,4,5)`. That is what you would write if you thought
the third number in `copy` says where to stop. It actually says how many characters to take.

A learner who holds that idea can keep getting such questions wrong, and a cross next to the answer does
not tell them why. The same is true of a trace table: it can show *where* you went wrong, not *which
belief* took you there. This is for a learner practising alone on a phone, with nobody
to ask "what were you thinking?"

Tracing is examined. I checked eight IT Paper 2s from the Department of Basic Education (DBE), which sets
the national exams, from 2022 to 2026. The newest I found published, May/June 2026, has a six-mark trace table in Delphi. Two
from 2023 have trace tables drawn from flowcharts. Four of the other five have smaller code-reading questions
([my notes](https://github.com/reilisticdev/trace-trainer/blob/main/docs/research.md)).

That novices struggle to read code is documented. In a seven-country study, many students were
weak at predicting what short code does and at completing it; 23% of the 556 given all twelve questions
scored 4 or less ([Lister et al., 2004](https://doi.org/10.1145/1041624.1041673)). Those were university students, the questions mixed
both tasks, and completion was the weaker one, so this does not show how matric learners trace Delphi.

I found no official figures on Grade 12 IT enrolment or pass rates, and the DBE's 2024 and 2025
diagnostic reports do not cover IT, so I make no claim about how many learners this affects.

## What it does

1. The learner taps the line that runs next, then gives its result. The table fills in row by row,
   with one value per executed line, like the DBE's May/June 2026 memo.
2. A wrong entry gets one chance to try the step again, without saying which part is wrong.
3. If the same answer comes back and it fits exactly one belief, a three-line question tests that belief.
4. The app names the idea only if the learner also answers that question the believer's way.
5. **It then runs their idea beside Delphi.** Two markers move through the same code, one step at a time. For a
   learner who thinks a `while` loop always runs at least once, the markers split at line 4: Delphi checks the
   condition first and skips the body, and their idea goes in. One run prints 11, 13, 19. The other prints
   10, 12, 18. Mixing up `DIV` and `MOD` in another snippet gives a run that never finishes.
6. A confirmed belief is tested again on a different snippet. Get it right there and the app says so.
7. After every stop the right row is filled in, even when the app is not sure why. When it is not sure, it also
   says the right row in words, with any working, such as "iTotal is 15 (12 + 3)".
8. **For teachers**, one printable page has all five ideas, each with a question to put on the board and the answer
   that points to the idea. It needs no devices. A learner can also copy a short summary to share. They see every
   word first, it has no name or mark, and the app sends nothing.

![The page for teachers: five ideas, a question for each, and which answer points to the idea](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/devpost-images/5-for-teachers.png)

![The named belief and why, with a button to watch it run. Retest passed, on a different snippet](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/devpost-images/2-named-and-retest.png)

Five beliefs, across six snippets. Published work records one of them in a few university students, and mistakes
close to two of the others. I found no rate I could rely on among school learners for any of the five, so a classroom
study would have to confirm them all ([evidence](https://github.com/reilisticdev/trace-trainer/blob/main/docs/evidence.md)):

- **The third number in `copy` is where to stop:** A DBE paper offers it as a wrong option
- **A `while` loop always runs at least once:** [4 students in a study of 67 first-years](https://doi.org/10.3390/computers12100192) in Russia did this. Its loop questions had 63 and 47 answers
- **The total starts again on every pass:** A [close match](https://progmiscon.org/misconceptions/Scratch/ResetStateEachLoopIteration/) is listed for Scratch. Of the two school studies it cites, one found it in 0 of 57 learners. The other's figure looks like a rate for all wrong answers, so I don't use it
- **`DIV` and `MOD` are the other way round:** A [2024 Cambridge examiner report](https://www.cambridgeinternational.org/Images/673617-june-2024-examiner-report.pdf) lists `MOD` used for `DIV` as a common error
- **The `for` loop stops before its last value:** Hypothesis. I found no direct support

## What is new, and what is not

Diagnosing the faulty rule behind a wrong answer is an old idea: Brown and Burton's BUGGY did it for
arithmetic in [1978](https://doi.org/10.1207/s15516709cog0202_4). In programming, Sekiya and Yamaguchi published a [tracing quiz set](https://doi.org/10.1145/2526968.2526978) to
identify misconceptions in 2013, and [Lu and Krishnamurthi](https://doi.org/10.1145/3649823) (2024) built "misinterpreters", which run
code under a misconception, to classify university students' answers. Their tutor also
corrects students with short texts that state the wrong idea and explain why it is wrong.

This project puts that kind of engine in the learner's hands. The learner steps through their own idea and Delphi
together, to the line where they part. Setting a wrong idea against what really happens is
called cognitive conflict. Combined with visualisation, it helped novices build better mental models of
assignment in an [initial study](https://doi.org/10.1145/1352135.1352253). That study was not about tracing, Delphi or this app.

The teacher page has a reason too: in a study of [181 science teachers](https://www.aft.org/node/11050), classes learned more where the
teacher knew both the subject and the common wrong answer. It shows a link, not a cause, and is not about programming.

The rest of what is new is the setting: Delphi tracing as South African learners are examined on it, on a
phone, offline.

I tried three free trace table tools ([notes](https://github.com/reilisticdev/trace-trainer/blob/main/docs/research.md)). One, [TraceTablePractice](https://tracetablepractice.netlify.app/), marks every
cell and shows expected against actual; in my test it said "Well done!" with a wrong final output. The
other two counted correct cells. In that quick test none of the three named the mistaken idea, and I
found no Delphi tool.

The part I care most about is restraint. A diagnosis that is wrong teaches the wrong lesson, so the app
names nothing when the evidence is a single True or False, a value one out, a value copied from elsewhere
in the table, an answer that fits two ideas, or one that fits an idea and a slip it checks for. An early "Program ends"
is the exception: there it asks first.

![An unexplained mistake: the app says it is not sure](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/devpost-images/3-not-sure.png)

## How it is built

- **Phone first, like an answer book:** your entries in blue, mistakes circled in red.
- **Offline:** an installable web app, about 136 KB to download and 354 KB stored, for learners who cannot
  count on data. No account, and a trace in progress survives a reload.
- **No interpreter and no AI model at runtime:** each snippet is a small program that
  generates the right answer, each believer's answer and the likely slips ahead of time. The app only
  compares. The same input always gets the same diagnosis.
- **Checked against a compiler:** every step of all six snippets matches Free Pascal 3.2.2 in Delphi mode
  ([evidence](https://github.com/reilisticdev/trace-trainer/blob/main/tests/pascal/README.md)). This is not Embarcadero Delphi.
- **Accessible:** automated checks found no violations on 13 screen states, and a mistake-free trace works
  by keyboard alone. It follows the device's reduced-motion setting, and nothing in the answer panel is cut off at
  200% text.

## What was hard

I started with a plain trace table trainer. Then I found trace tables in only three of the eight papers. So
the table became the way in, and finding the misunderstanding became the point.

Simulated AI reviews during the build found the app could call a simple slip a belief: skipping a row, being one out,
or copying the wrong value. Each is now blocked and has a test.

## Evaluation

**No person has tested this app yet.** Everything here is automated or simulated ([details](https://github.com/reilisticdev/trace-trainer/blob/main/docs/evaluation.md)).

- **Could one belief be mistaken for another?** Not among these five. At the step where each first shows up, no other gives the same answer (unit tests)
- **Is a slip (a typo, a wrong tap, a skipped row) mistaken for a belief?** Of 439 simulated slips at steps where a belief is possible, 5 (1.1%) brought up its follow-up question. Three of them are an early "Program ends"
- **What happens with traces written by AI "students"?** In 24 traces, 8 had no mistake. In 6, the app asked the follow-up question for the belief the AI had been told to hold, and never for a different one. In 10 it said "not sure"
- **Are the two runs right?** Yes, for all 12 snippet and belief pairs, line by line, against a second, separately written version
- **Does the live site work offline?** Yes, on phone and desktop sizes, with the network cut

Read these carefully. The slips are ones I thought of. Tapping "Program ends" too early brings up the
for-loop question at all three steps where that belief predicts it. The app cannot tell the two apart there
without asking. The persona traces
exercised only three of the five beliefs. Two of the four AI personas were described in words
close to the beliefs, so their matches show the wiring works, not that the diagnosis is accurate. A screen
reader and a real low-end Android phone have not been tried. I have **no evidence yet that anyone learns
more** by using it.

## Plan to evaluate with learners

The [study kit](https://github.com/reilisticdev/trace-trainer/blob/main/docs/study-kit.md) is ready: two matched tests with a marking key, a coding sheet for the raters, a
week-by-week timeline, and the one main result, decided in advance. No school has agreed to it yet.

With one or two Grade 11 or 12 classes, ideally 20 to 40 learners, with approval from the school and,
where needed, the provincial education department, and guardians' consent for anyone under 18. Learners must agree
too, may stop at any time, and results never count for marks:

1. **Teachers and phones first.** Two teachers check the snippets and wording for exam accuracy, and I test on low-end
   Android phones.
2. **Is the diagnosis right?** 8 to 10 learners use it while thinking aloud. For each stop, two people judge what
   the learner believed before they see what the app named, including stops where it was not sure, so missed ideas
   are counted too. These learners do not join the rest. If the two agree with the app on fewer than 8 in 10 named
   beliefs, I fix the diagnosis before testing anything else.
3. **Before:** a 15-minute paper trace test covering all five beliefs, marked by a teacher who has not seen
   the app.
4. **Does it help?** Learners are split at random. Half use the app for two sessions. Half trace the same programs
   on paper, with a teacher marking and explaining, so both halves get feedback. A matched test on new programs
   compares the halves, then they swap.
5. **Did it last?** The first test form again, two weeks after the swap. By then both halves have used the app, so it
   checks what lasts, not app against paper.
6. **Honest reporting** of group sizes and null results. A class this size can expose problems but cannot prove a gain.

After that come more snippets and beliefs, grounded in what learners actually write.


## How AI was used

I am a university IT student. I set the problem and constraints and made the go and no-go decisions. An AI
coding assistant (Claude Code) did much of the work under that direction: research, code, tests, the
simulated evaluation, the demo video and drafts of this text. The video's voice is a computer voice
(Kokoro). "Council" reviews and "students" mentioned in the repository
are AI simulations, never people. The app itself uses no AI.
