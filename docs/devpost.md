# Trace trainer: find out why your Delphi trace went wrong

A trace practice app for South African matric (Grade 12) IT learners. If you repeat a wrong answer and it fits one wrong
idea, the app asks a short question. If that fits too, it names the idea and runs the program twice, side by side: once
*as if the idea were true*, and once as Delphi runs it. You see the exact line where the two split, and why. If nothing
fits, it says it is not sure.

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
**[See that same mistake in the app](https://trace-trainer.vercel.app/#idea-copy-end-position)**: one tap names it, a second
runs it.

A learner who holds that idea can keep getting such questions wrong, and a cross next to the answer does
not tell them why. A trace table has the same gap: it can show *where* you went wrong, not *which belief* took you
there. This app is for a learner practising alone on a phone, with nobody to ask "what were you thinking?"

- **Tracing is examined.** I checked eight IT Paper 2s from the Department of Basic Education (DBE), which sets the
  national exams, from November 2022 to May/June 2026. The newest has a six-mark trace table in Delphi, two from 2023
  have trace tables drawn from flowcharts, and the other five all have smaller code-reading questions
  ([my notes](https://github.com/reilisticdev/trace-trainer/blob/main/docs/research.md)).
- **Novices struggle to read code.** In a seven-country study of university students, 23% of the 556 given all twelve
  questions on predicting and completing short code scored 4 or less ([Lister et al., 2004](https://doi.org/10.1145/1041624.1041673)).
- **School learners hold wrong ideas about code too.** A study of 145 children aged 7 to 17 found common ones in
  Scratch, such as about the order in which statements run ([Swidan et al., 2018](https://doi.org/10.1145/3230977.3230995)). Its three commonest are not among my
  five.

None of this measures matric learners tracing Delphi. I found no official figures that do, so I make no claim about how
many this affects.

## What it does

1. The learner taps the line that runs next, then gives its result. The table fills in one row per executed line, like
   the DBE's May/June 2026 memo.
2. A wrong entry gets one more try, without saying which part is wrong.
3. If the same answer comes back and it fits exactly one belief, a three-line question tests that belief. The app
   names the idea only if the learner answers that the believer's way too.
4. **It then runs their idea beside Delphi**, one step at a time, to the line where the two split. For a learner who
   thinks a `while` loop always runs at least once, that is line 4: Delphi checks the condition first and skips the
   body, and their idea goes in. One run prints 11, 13, 19. The other prints 10, 12, 18.
5. The idea is tested again on a different snippet. The app says they passed only if they never give that idea's
   answer on the way, and get the last step that could show it right first time.
6. When it is not sure, it says so, and gives the right row with its working, such as "iTotal is 15 (12 + 3)".
7. **For teachers**, one printable page has all five ideas, each with a question for the board, the answer that points
   to the idea, and a link that runs it. A learner can also copy a short summary to share. It has no name or mark, and the app sends
   nothing.

![The page for teachers: five ideas, a question for each, and which answer points to the idea](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/devpost-images/5-for-teachers.png)

![The named belief and why, with a button to watch it run. Retest passed, on a different snippet](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/devpost-images/2-named-and-retest.png)

Five beliefs, across six snippets. In the sources I could read, I found no rate I could rely on among school learners for any
of them, so a classroom study would have to confirm them all ([evidence](https://github.com/reilisticdev/trace-trainer/blob/main/docs/evidence.md)):

- **The third number in `copy` is where to stop:** A DBE paper offers it as a wrong option
- **A `while` loop always runs at least once:** [4 students in a study of 67 first-years](https://doi.org/10.3390/computers12100192) in Russia did this. Its loop questions had 63 and 47 answers
- **The total starts again on every pass:** A [close match](https://progmiscon.org/misconceptions/Scratch/ResetStateEachLoopIteration/) is listed for Scratch. Of the two school studies it cites, one found it in 0 of 57 learners. The other's figure looks like a rate for all wrong answers, so I don't use it
- **`DIV` and `MOD` are the other way round:** A [2024 Cambridge examiner report](https://www.cambridgeinternational.org/Images/673617-june-2024-examiner-report.pdf) lists `MOD` used for `DIV` as a common error
- **The `for` loop stops before its last value:** Hypothesis. I found no direct support

## What is new, and what is not

**Not new.** [BUGGY](https://doi.org/10.1207/s15516709cog0202_4) (1978) diagnosed the faulty rule behind a wrong arithmetic answer, and
[PROUST](https://doi.org/10.1109/tse.1985.232210) (1985) analysed novices' Pascal programs. Tracing has been used to find misconceptions, in a
[2013 quiz set](https://doi.org/10.1145/2526968.2526978) and a [2025 study of iteration](https://doi.org/10.1007/978-3-032-01222-7_11) (I could open only
their records, not the papers). The closest work is by Lu and Krishnamurthi. Their
[2024 paper](https://doi.org/10.1145/3649823) built "misinterpreters", which run code under a misconception, to classify university students'
answers, and suggested letting students step through one to find where it goes wrong. Lu's
[2025 dissertation](https://lukuangchen.github.io/dissertation.pdf) says some of their tutor's explanations link to a view that contrasts a correct trace with an incorrect one.

**What I have not found elsewhere** is this for school-level Delphi, or these parts together:

- The learner's *own* diagnosed idea runs beside the real program, row by row, to the line where they split.
- A question tests the idea before the app names it, and a different program tests it again later.
- It is built for a phone, offline, with one row per executed line, as in the DBE's 2026 memo.

I tried three free trace table tools ([notes](https://github.com/reilisticdev/trace-trainer/blob/main/docs/research.md)). They mark or count cells. In that quick test none named
the mistaken idea, and I found no Delphi tool. Why I chose two runs side by side, and a page for teachers, is in the
[evidence notes](https://github.com/reilisticdev/trace-trainer/blob/main/docs/evidence.md).

**The part I care most about is restraint.** A wrong diagnosis teaches the wrong lesson. The app names nothing when the
evidence is a single True or False, a value one out, a value copied from elsewhere in the table, or an answer that also
fits another idea or a slip it checks for. One exception: an early "Program ends" fits both a slip and the for-loop
idea, so there only the follow-up question decides.

![An unexplained mistake: the app says it is not sure](https://raw.githubusercontent.com/reilisticdev/trace-trainer/main/docs/devpost-images/3-not-sure.png)

## How it is built

- **Offline and small:** an installable web app, about 137 KB to download and 358 KB stored, for learners who cannot
  count on data. No account, and a trace in progress survives a reload.
- **No interpreter and no AI model at runtime:** each snippet is a small program that generates the right answer, each
  believer's answer and the likely slips ahead of time. The app only compares, so the same input always gets the same
  diagnosis.
- **Checked against a compiler:** every step of all six snippets matches Free Pascal 3.2.2 in Delphi mode
  ([evidence](https://github.com/reilisticdev/trace-trainer/blob/main/tests/pascal/README.md)). This is not Embarcadero Delphi.
- **Accessible:** automated checks found no violations on 14 screen states, and a mistake-free trace works by keyboard
  alone.

**What was hard.** I started with a plain trace table trainer, then found trace tables in only three of the eight papers. So the
table became the way in, and finding the misunderstanding became the point. Then simulated AI reviews found that the app could
call a simple slip a belief, and could say "Retest passed" too early. Both are fixed and tested.

## Evaluation

**No person has tested this app yet.** Everything here is automated or simulated ([details](https://github.com/reilisticdev/trace-trainer/blob/main/docs/evaluation.md)).

- **Could one belief be mistaken for another?** Not among these five. At the step where each first shows up, no other gives the same answer (unit tests)
- **Is a slip (a typo, a wrong tap, a skipped row) mistaken for a belief?** Of 438 simulated slips at steps where a belief is possible, 5 (1.1%) brought up its follow-up question. Three of them are an early "Program ends"
- **What happens with traces written by AI "students"?** In 24 traces, 8 had no mistake. In 6, the app asked the follow-up question for the belief the AI was described as having, and never for a different one. In 10 it said "not sure"
- **Are the two runs right?** Yes, for all 12 snippet and belief pairs, line by line, against a second, separately written version
- **Does the live site work offline?** Yes, on phone and desktop sizes, with the network cut

The limits matter. The slips are ones I thought of. The AI traces exercised only three of the five beliefs, and two of
the four AI personas were described in words close to them, so their matches show the wiring works, not that the
diagnosis is accurate. The 1.1% also hides one weak spot: 3 of the 25 early
"Program ends" taps (12%) brought up the for-loop question. A screen reader and a real low-end Android phone have not been tried. I have **no evidence yet that anyone learns more** by using it.

## Plan to evaluate with learners

The [study kit](https://github.com/reilisticdev/trace-trainer/blob/main/docs/study-kit.md) is ready: two matched tests, a marking key, a coding sheet for the raters, a timeline, and
one main result decided in advance. It needs one or two Grade 11 or 12 classes, ideally 20 to 40 learners, approval from
the school and, where needed, the province, and guardians' consent for anyone under 18. Learners may stop at any time, and
results never count for marks. No school has agreed to it yet.

1. **Teachers and phones first.** Two teachers check the snippets and wording, and I test on low-end Android phones.
2. **Is the diagnosis right?** 8 to 10 learners use it while thinking aloud. Two people judge what each one believed
   before they see what the app named, including stops where it was not sure. If they agree with the app on fewer than
   8 in 10 named beliefs, I fix the diagnosis before testing anything else.
3. **Does it help?** Other learners take a paper trace test on all five beliefs, then are split at random. Half use the app for two
   sessions. Half trace the same programs on paper, with a teacher marking and explaining. A matched test on new
   programs compares the halves, then they swap.
4. **Did it last?** The first test form again, two weeks after the swap.
5. **Honest reporting** of group sizes and null results. A class this size can expose problems but cannot prove a gain.

After that come more snippets and beliefs, grounded in what learners actually write. An array loop with an `if` is first.

## How AI was used

I am a university IT student. I set the problem and constraints and made the go and no-go decisions. An AI
coding assistant (Claude Code) did much of the work under that direction: research, code, tests, the
simulated evaluation, the demo video and drafts of this text. The video's voice is a computer voice
(Kokoro). "Council" reviews and "students" mentioned in the repository
are AI simulations, never people. The app itself uses no AI.
