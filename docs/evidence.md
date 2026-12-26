# Evidence for the write-up (checked 22 Dec 2026, corrected 26 Dec)

## The main example: the DBE's own distractor

In [November 2024 IT Paper 2](https://www.education.gov.za/LinkClick.aspx?fileticket=sRNTjUv9-6E%3d&tabid=5193&portalid=0&mid=13720),
question 5.1.1 asks which code extracts the month from a `dd/mm/yyyy` string:

- A. `copy(sDate,4,5)` reads the third number as where to stop. This is the belief our app diagnoses.
- B. `copy(sDate,4,2)` is correct.

What it shows: examiners anticipate this mistake. What it does not show: how many learners make it,
or that it is examined often. It is one 1-mark item.

## Prior work on diagnosing bugs

Brown, J. S. and Burton, R. R. (1978). Diagnostic models for procedural bugs in basic mathematical
skills. *Cognitive Science* 2(2), 155-192. [doi:10.1207/s15516709cog0202_4](https://doi.org/10.1207/s15516709cog0202_4)

Checked against bibliographic records, not the full text. It diagnoses arithmetic bugs. We claim an
application of the idea to Delphi tracing, not the invention.

## Prior work on misconceptions in programming

- Lu, K.-C. and Krishnamurthi, S. (2024). Identifying and correcting programming language behavior
  misconceptions. OOPSLA. [doi:10.1145/3649823](https://doi.org/10.1145/3649823). Section 7.1 read: they built
  "misinterpreters", interpreters for a misconception, to classify answers. The closest relative of our
  engine. Their tutor also uses refutation texts. University students, not Delphi. Section 12 (p. 24) suggests
  showing students a program stepping through a misinterpreter and having them find where it diverges, which is
  close to our "your idea, run".
- Lu, K.-C. (2025). *Identifying and Correcting Programming Language Behavior Misconceptions*. PhD, Brown University.
  [Relevant pages read](https://lukuangchen.github.io/dissertation.pdf) on 26 Dec. Printed p. 19: some of the tutor's explanations link
  to a version of its tracer "that contrasts the correct trace with an incorrect one". Section 6.3.2 suggests asking
  students to compare two traces. We have not seen that view running. So running a wrong idea beside the real program
  is **not** claimed as new, only doing so for the learner's own diagnosed idea in school-level Delphi.
- Pozzan, G. et al. (2025). On the use of tracing to diagnose misconceptions about iteration. ISSEP 2025, 139-152.
  [doi:10.1007/978-3-032-01222-7_11](https://doi.org/10.1007/978-3-032-01222-7_11). The page would not load, so it is cited
  only for what its title says. A search summary mentions 35 fifth-graders. Read it before the classroom study.
- Swidan, A., Hermans, F. and Smit, M. (2018). Programming misconceptions for school students. ICER.
  [doi:10.1145/3230977.3230995](https://doi.org/10.1145/3230977.3230995). Abstract read: 145 participants aged 7 to 17, Scratch, 11 known
  misconceptions. The three most common were about the order of statements, a variable holding one value, and
  waiting for input. None is one of our five.
- Johnson, W. L. and Soloway, E. (1985). PROUST: knowledge-based program understanding.
  [doi:10.1109/tse.1985.232210](https://doi.org/10.1109/tse.1985.232210). Abstract read: it analyses Pascal written by novices.
- Sekiya, T. and Yamaguchi, K. (2013). Tracing quiz set to identify novices' programming misconceptions.
  Koli Calling, 87-95. [doi:10.1145/2526968.2526978](https://doi.org/10.1145/2526968.2526978). Bibliographic
  record only, so it is cited only for what its title says.
- Ma, L. et al. (2008). Using cognitive conflict and visualisation to improve mental models held by novice
  programmers. SIGCSE, 342-346. [doi:10.1145/1352135.1352253](https://doi.org/10.1145/1352135.1352253).
  [Abstract read](https://strathprints.strath.ac.uk/id/eprint/32524): visualisation, alone or with cognitive
  conflict, helped with value assignment; the combination did better on the harder topic of reference
  assignment. Described as an initial study. It motivates "your idea, run". It is not evidence that our
  feature works.

## DBE NSC diagnostic reports: no IT coverage

The [DBE reports page](https://www.education.gov.za/Resources/Reports.aspx) lists three books each for
2024 and 2025. None of the six contains the words "Information Technology". They say nothing about IT learners
or tracing, so the write-up does not use them for that.

## Status of each belief

| Belief | Status |
|---|---|
| The third number in copy is where to stop | A DBE paper offers it as a wrong option (see above) |
| A while loop always runs at least once | Recorded in 4 of 67 first-year university students. No rate for school learners |
| The total starts again on every pass | Near match for Scratch, and one school study that looked for it found none |
| The for loop stops before its last value | Hypothesis. No support found for this exact belief |
| DIV and MOD are swapped | Weak support, one direction only: MOD used for DIV |

## How common are they? (searched 22 Dec 2026)

**No source found gives a rate among school learners for any of the five.** What was found:

- **While runs first.** Sychev and Denisov (2023), *Computers* 12(10), 192,
  [doi:10.3390/computers12100192](https://doi.org/10.3390/computers12100192), web full text read. Of 67 first-year
  students in Russia, 4 started the first pass of a precondition loop without testing it. The loop questions had
  63 and 47 respondents, so the write-up gives no percentage.
- **Reset on every pass.** progmiscon.org,
  [ResetStateEachLoopIteration](https://progmiscon.org/misconceptions/Scratch/ResetStateEachLoopIteration/) (Scratch),
  entry read, originals not. Each pass is thought to start from the state before the loop. It cites Hartmann et al.
  (2022), where 0 of 57 pupils made the error, and Grover and Basu (2017), whose "more than 96%" looks like an
  overall wrong-answer rate. The write-up says so and does not use it.
- **Third number in copy.** Cambridge 9618 examiner report, June 2023, Paper 22 Q8(a)
  ([mirror copy](https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/9618_s23_er.pdf)):
  candidates often gave the whole string's length as the third parameter of `MID`. That fits an end-position
  reading, but the examiner gives no cause, so it is our inference. Not used in the write-up.
- **DIV and MOD.** [Cambridge 9618 examiner report, June 2024](https://www.cambridgeinternational.org/Images/673617-june-2024-examiner-report.pdf),
  Paper 23 Q6(a): MOD instead of DIV is listed as a common error. No numbers, and not the reverse swap.
- **Not read.** *Prevalence of Programming Misconceptions in Primary School Students*
  ([doi:10.1145/3699538.3699568](https://doi.org/10.1145/3699538.3699568)) and Pozzan et al. (2025) may hold rates for young
  learners. Neither page would open.
- **For stops early.** Nothing on this exact belief. Nearby:
  [Scapin and Mirolo (2020)](https://ceur-ws.org/Vol-2755/paper4.pdf), 164 Italian high-school students counting a
  while loop's passes, 15.2% said 2 where 3 was right. The authors suggest some were computing slips.

## Why a page for teachers

Sadler, P. M. and Sonnert, G. (2016). Understanding misconceptions. *American Educator*, Spring 2016,
[read in full](https://www.aft.org/node/11050). From 9,556 students of 181 middle school physical science teachers:

- Teachers identified the most common wrong answer on 42.7% of the items that had one (about 5 of 12).
- On those items, students made medium gains when the teacher had both high subject knowledge and high knowledge
  of the common wrong answers. Otherwise gains were low.
- Limits the authors state: volunteers, correlational, and no gain for the 27% of students weak in reading and
  mathematics. It is not about programming, Delphi or South Africa. It motivates the page. It is not evidence that
  the page works.

## Research on tracing misconceptions

From Sorva, J. (2012), *Visual program simulation in introductory programming education*, section 3.4
([copy read, first 123 pages only](https://drlabratory.github.io/training-course/uploads/2012/08/sorva-thesis-1.pdf)).
Reported there, originals not read by us:

- Kaczmarczyk et al. (2010): while loops and code tracing are two of four misconception themes.
- Samurçay (1989): variable initialisation is hard for beginners.
- Sleeman et al. (1986): errors with variables and control flow in code comprehension tests.

This table covers Sorva and the DBE papers only. Newer findings are above.

| Our belief | Support found |
|---|---|
| A while loop runs before it checks | Area only (while loops) |
| The total starts again on every pass | Area only (variables, initialisation) |
| The for loop stops before its last value | None found. Stated only as a hypothesis |
| DIV and MOD are swapped | The DBE papers show MOD is examined |
| The third number in copy is where to stop | DBE Nov 2024 Paper 2 Q5.1.1 offers `copy(sDate,4,5)` as the wrong option for extracting the month, which is this reading. It shows examiners anticipate it, not how common it is |

The appendix catalogue, which may name these precisely, was not available.

## One opinion, not data

[ITWeb, 13 Jan 2026](https://www.itweb.co.za/article/sas-matric-it-learners-passing-but-not-mastering-subjects/lwrKx73YLr5qmg1o):
researcher Jacqui Muller says learners "are not yet mastering their ability to identify, dissect and
solve problems to the level that is required". It is one researcher's view, and is not used in
the write-up. The article's candidate figures look garbled.

## Lister et al. (2004): novices are weak at reading and tracing code

Lister, R. et al. (2004). A multi-national study of reading and tracing skills in novice programmers.
*SIGCSE Bulletin* 36(4), 119-150. [doi:10.1145/1041624.1041673](https://doi.org/10.1145/1041624.1041673),
[free copy read](https://www.cs.auckland.ac.nz/~j-hamer/ITiCSE04-wg.pdf).

From the abstract: students from seven countries predicted the outcome of short code and completed
near-complete code. "Many students were weak at these tasks, especially the latter task" (completion).

Its limits: these were university novices, not South African matric or Delphi students, and
the weaker task was completion, not tracing.

Figures from the full text, for the 556 students given all twelve multiple-choice questions. The
questions mix both tasks, so these are not tracing-only scores:

- 23% (127 students) scored 4 or lower out of 12; 27% scored 10 to 12 (Table 3.1, p. 121).
- Question 2, a predict-the-result question, was answered correctly by 65% of those who attempted it (p. 122).

## DBE examination reports: no IT enrolment or pass rates found

Read the DBE National Senior Certificate Examination Reports for 2023, 2024 and 2025
([2025](https://www.education.gov.za/LinkClick.aspx?fileticket=QYzQZg_JK_U%3D&tabid=1442&portalid=0&mid=8130)).
Their subject tables cover selected subjects, and Information Technology is not among them.

Also checked the
[2024 School Subject Report](https://www.education.gov.za/LinkClick.aspx?fileticket=HIXM2qYfTPQ%3d&tabid=92&portalid=0&mid=4359)
(741 pages, read on 22 Dec 2026, then deleted). It never mentions Information Technology.
**No official IT enrolment or pass-rate figure was found, so the write-up states none.**

## Strongest evidence so far

Our own reading of 8 DBE papers (research.md): explicit trace tables in 3, smaller code-reading items in the other five.
