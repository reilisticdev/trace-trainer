# Step 1 research (checked 22 Dec 2026)

## Hackathon rules

Sources: [overview](https://constructed-2026.devpost.com/), [rules](https://constructed-2026.devpost.com/rules)

- Deadline: 29 Dec 2026 07:45 GMT+2 (rules page: 28 Dec 11:45 PM CST).
- Students only, 13+, all countries except standard exceptions.
- Only the project write-up is required. Public repo, prototype link and demo video are suggested "if possible".
- Projects started before the submission period are allowed.
- Weights (described as approximate): problem 30, originality 25, solution/prototype 25, evaluation and planning 20.
- "Understand and Diagnose" theme names misconception classifiers. Themes are not scored.
- No AI-use rule seen on either page.

## Official DBE IT Paper 2 (all out of 150)

| Session | Explicit trace table | Paper | Memo |
|---|---|---|---|
| May/June 2023 | Yes, flowchart, 6 marks | [P2](https://www.education.gov.za/LinkClick.aspx?fileticket=drkN_-c2fjc%3d&tabid=4504&portalid=0&mid=12313) | [memo](https://www.education.gov.za/LinkClick.aspx?fileticket=4UWOXQhl6VU%3d&tabid=4504&portalid=0&mid=12313) |
| Nov 2022 | No | [P2](https://www.education.gov.za/LinkClick.aspx?fileticket=QlbGS1YXLiw%3d&tabid=3294&portalid=0&mid=10982) | not fetched |
| Nov 2023 | Yes, flowchart, 4 marks | [P2](https://www.education.gov.za/LinkClick.aspx?fileticket=yxOYcbvs5iI%3d&tabid=4682&portalid=0&mid=12677) | [memo](https://www.education.gov.za/LinkClick.aspx?fileticket=XK7NURaGxtY%3d&tabid=4682&portalid=0&mid=12677) |
| May/June 2024 | No | [P2](https://www.education.gov.za/LinkClick.aspx?fileticket=s9TUjHUZu6M%3d&tabid=4933&portalid=0&mid=13143) | not fetched |
| Nov 2024 | No | [P2](https://www.education.gov.za/LinkClick.aspx?fileticket=sRNTjUv9-6E%3d&tabid=5193&portalid=0&mid=13720) | [memo](https://www.education.gov.za/LinkClick.aspx?fileticket=7UmIpNkEHpw%3d&tabid=5193&portalid=0&mid=13720) |
| May/June 2025 | No | [P2](https://www.education.gov.za/LinkClick.aspx?fileticket=eWoRWA2sOWQ%3d&tabid=5475&portalid=0&mid=14241) | [memo](https://www.education.gov.za/LinkClick.aspx?fileticket=16pSvHH5LAA%3d&tabid=5475&portalid=0&mid=14241) |
| Nov 2025 | No | [P2](https://www.education.gov.za/LinkClick.aspx?fileticket=ZsHAdWdQu08%3d&tabid=5742&portalid=0&mid=14842) | [memo](https://www.education.gov.za/LinkClick.aspx?fileticket=0J8BUZWhfKw%3d&tabid=5742&portalid=0&mid=14842) |
| May/June 2026 | Yes, Delphi, 6 marks | [P2](https://www.education.gov.za/LinkClick.aspx?fileticket=2mY9uzKQom4%3d&tabid=5956&portalid=0&mid=15138) | [memo](https://www.education.gov.za/LinkClick.aspx?fileticket=YRY6lRMgRUQ%3d&tabid=5956&portalid=0&mid=15138) |

No Nov 2026 paper was listed on the DBE past-papers page.

Method: text extracted with `pdftotext`; searched for "trace", "dry run" and "desk check"; code sections read for most papers. Provincial prelims and IEB papers were not checked.

### Format

- 2026 memo columns: Line No., sOut, iLoop, iCnt, condition, Output. One row per executed line, only the changed value filled in, conditions written out ("2 <> 1 True").
- 2026 memo shows iLoop = 4 after the `for` loop. In Delphi the loop variable is undefined after a `for` loop, so the app needs a stated convention.
- Nov 2023 memo awards marks per column.

### Other code-reading items (no table)

- Nov 2022: value of an expression with `MOD` and division (1.1.5); whether statements are valid (5.2).
- May/June 2024: `Trunc` + `Floor` value; questions on a sort routine.
- Nov 2024: value after a nested loop; `copy()` arguments; boolean expression with `MOD`.
- May/June 2025: array contents after one shuffle iteration.
- Nov 2025: `CEIL`/`TRUNC` values; which assignment lines are invalid.

## Competing tools

| Tool | What it did with a wrong answer (tested in Chrome) |
|---|---|
| [TraceTablePractice](https://tracetablepractice.netlify.app/) (OCR pseudocode, [source](https://github.com/domluther/TraceTablePractice)) | Per cell, "Expected c = 8, got 9". Says "Well done!" at 90% with a wrong final output. |
| [compscitutoring](https://compscitutoring.com/tools/trace-table) | "0/12 correct" with correct/incorrect/blank key. No mistake named that I saw. |
| [101computing](https://www.101computing.net/trace-table-challenge/) | "5 out of 20 cells correct". No mistake named that I saw. |

pycodeit.com could not be loaded. Searches found no Delphi or South African trace tool.

## Added later on 22 Dec

- May/June 2026 Q5.1 is another code-reading item: a stray `;` after `for` (2 marks) and the value shown after it (1 mark).
- The 2026 memo page, viewed as an image, gives one tick per column, Line No. included (6 marks).
