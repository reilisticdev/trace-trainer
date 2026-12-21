# Evidence for the write-up (checked 22 Dec 2026)

## Lead with this: the DBE's own distractor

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
  engine. Their tutor also uses refutation texts. University students, not Delphi.
- Sekiya, T. and Yamaguchi, K. (2013). Tracing quiz set to identify novices' programming misconceptions.
  Koli Calling, 87-95. [doi:10.1145/2526968.2526978](https://doi.org/10.1145/2526968.2526978). Bibliographic
  record only, so cite it only for what its title says.
- Ma, L. et al. (2008). Using cognitive conflict and visualisation to improve mental models held by novice
  programmers. SIGCSE, 342-346. [doi:10.1145/1352135.1352253](https://doi.org/10.1145/1352135.1352253).
  [Abstract read](https://strathprints.strath.ac.uk/id/eprint/32524): visualisation, alone or with cognitive
  conflict, helped with value assignment; the combination did better on the harder topic of reference
  assignment. Described as an initial study. It motivates "your idea, run". It is not evidence that our
  feature works.

## DBE NSC diagnostic reports: no IT coverage

The [DBE reports page](https://www.education.gov.za/Resources/Reports.aspx) lists three books each for
2024 and 2025. None of the six contains the words "Information Technology". **Do not cite them as
evidence about IT learners or tracing.** They cannot be used for that.

## Status of each belief

| Belief | Status |
|---|---|
| The third number in copy is where to stop | A DBE paper offers it as a wrong option (see above) |
| A while loop runs before it checks | Hypothesis. Research names while loops as a problem area only |
| The total starts again on every pass | Hypothesis. Research names variables as a problem area only |
| The for loop stops before its last value | Hypothesis. No support found |
| DIV and MOD are swapped | Hypothesis. No support found that learners swap them |

## Research on tracing misconceptions

From Sorva, J. (2012), *Visual program simulation in introductory programming education*, section 3.4
([copy read, first 123 pages only](https://drlabratory.github.io/training-course/uploads/2012/08/sorva-thesis-1.pdf)).
Reported there, originals not read by us:

- Kaczmarczyk et al. (2010): while loops and code tracing are two of four misconception themes.
- Samurçay (1989): variable initialisation is hard for beginners.
- Sleeman et al. (1986): errors with variables and control flow in code comprehension tests.

| Our belief | Support found |
|---|---|
| A while loop runs before it checks | Area only (while loops) |
| The total starts again on every pass | Area only (variables, initialisation) |
| The for loop stops before its last value | None found. Keep only as a stated hypothesis |
| DIV and MOD are swapped | The DBE papers show MOD is examined. No evidence found that learners swap the two |
| The third number in copy is where to stop | DBE Nov 2024 Paper 2 Q5.1.1 offers `copy(sDate,4,5)` as the wrong option for extracting the month, which is this reading. It shows examiners anticipate it, not how common it is |

The appendix catalogue, which may name these precisely, was not available. The Chiodini et al. (2021)
misconception inventory had no match that we found.

## One opinion, not data

[ITWeb, 13 Jan 2026](https://www.itweb.co.za/article/sas-matric-it-learners-passing-but-not-mastering-subjects/lwrKx73YLr5qmg1o):
researcher Jacqui Muller says learners "are not yet mastering their ability to identify, dissect and
solve problems to the level that is required". Cite only as one researcher's view. Do not use the
article's candidate figures; they look garbled.

## Lister et al. (2004): novices are weak at reading and tracing code

Lister, R. et al. (2004). A multi-national study of reading and tracing skills in novice programmers.
*SIGCSE Bulletin* 36(4), 119-150. [doi:10.1145/1041624.1041673](https://doi.org/10.1145/1041624.1041673),
[free copy read](https://www.cs.auckland.ac.nz/~j-hamer/ITiCSE04-wg.pdf).

From the abstract: students from seven countries predicted the outcome of short code and completed
near-complete code. "Many students were weak at these tasks, especially the latter task" (completion).

Do not overstate it. These were university novices, not South African matric or Delphi students, and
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
**We have no official IT enrolment or pass-rate figure. The write-up must not state one.**

## Strongest evidence so far

Our own reading of 8 DBE papers (research.md): explicit trace tables in 3, smaller tracing items in most
of the others.
