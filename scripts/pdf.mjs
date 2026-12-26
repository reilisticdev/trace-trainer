// Builds docs/trace-trainer-entry.pdf, the eight-page version for judges: `pnpm pdf`. Needs playwright-cli.
import { exec } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
const repo = fileURLToPath(new URL('../', import.meta.url)).replaceAll('\\', '/'), gh = 'https://github.com/reilisticdev/trace-trainer', app = 'https://trace-trainer.vercel.app'
// The demo video on YouTube.
const video = 'https://youtu.be/q7rWVLgSZMQ'
const b64 = (p) => readFileSync(p).toString('base64')
const font = (w) => b64(`${repo}node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-${w}-normal.woff2`)
const shots = Object.fromEntries(['1-trace-table', '2-not-sure', '3-follow-up', '4-named', '5-retest-passed', '6-two-runs'].map((n) => [n[0], `data:image/png;base64,${b64(`${repo}docs/screenshots/${n}.png`)}`]))
shots.teachers = `data:image/png;base64,${b64(`${repo}docs/devpost-images/5-for-teachers.png`)}`
// A 375 px wide phone capture from y1 to y2, at w mm wide.
const part = (s, y1, y2, w, alt) => `<div class="crop" style="width:${w}mm;height:${(((y2 - y1) / 375) * w).toFixed(2)}mm"><img src="${shots[s]}" alt="${alt}" style="width:${w}mm;margin-top:${(-(y1 / 375) * w).toFixed(2)}mm"></div>`
// A window on a 750 px wide screenshot, starting y px down.
const crop = (n, y, w, h, alt) => `<div class="crop" style="width:${w}mm;height:${h}mm"><img src="${shots[n]}" alt="${alt}" style="width:${w}mm;margin-top:${-(y / 750) * w}mm"></div>`
const a = (href, text) => `<a href="${href}">${text}</a>`
const doc = (f, t) => a(`${gh}/blob/main/docs/${f}.md`, t)
let n = 0
const page = (body, cls = '') => `<section class="page ${cls}">${body}<footer><span>Trace trainer, ConstructEd 2026</span><span>${++n}</span></footer></section>`

const cells = [...'14/07/2026'].map((c, i) => `<td class="${i >= 3 && i < 8 ? 'in' : ''}"><b>${c}</b><small>${i + 1}</small></td>`).join('')
const bad = new Set([0, 1, 2, 3, 4])
const dots = Array.from({ length: 438 }, (_, i) => { const x = (i % 40) * 4.1 + 2, y = Math.floor(i / 40) * 4.1 + 2; return bad.has(i) ? `<circle cx="${x}" cy="${y}" r="1.55" fill="#b3121d"/>` : `<circle cx="${x}" cy="${y}" r="1.2" fill="#b9c4d6"/>` }).join('')

const html = [
page(`<h1>Trace trainer</h1><p class="tag">Find out <b>why</b> your Delphi trace went wrong. Then watch your idea run.</p>
<div class="cover"><div class="side">
<p>A trace practice app for South African matric (Grade 12) IT learners. When a wrong answer is repeated and fits one wrong idea, it asks a short question. If that fits too, it runs the idea beside Delphi. If not, it says it is not sure.</p>
<ul class="links"><li><b>Try it</b>${a(app, 'trace-trainer.vercel.app')}<span>Press "Try an example mistake".</span></li><li><b>Watch it</b>${a(video, video.replace('https://', ''))}<span>With voice and captions</span></li><li><b>Read the code</b>${a(gh, 'github.com/reilisticdev/<wbr>trace-trainer')}</li></ul>
<h3>Where to look</h3><table class="map"><tr><th>Judged on</th><th>Page</th></tr><tr><td>Problem</td><td>${a('#problem', '3')}</td></tr><tr><td>Originality</td><td>${a('#new', '4')} and ${a('#ideas', '5')}</td></tr><tr><td>Prototype</td><td>${a('#walk', '2')} and ${a('#built', '7')}</td></tr><tr><td>Evaluation and planning</td><td>${a('#check', '6')} and ${a('#plan', '7')}</td></tr></table>
<p class="honest"><b>No learner has tested the app yet.</b> Every result here is automated or simulated, and says so.</p></div>
<div class="phone">${part(6, 0, 740, 87.6, 'Two runs of one program. At line 4 Delphi skips the loop body, and the wrong idea runs line 5')}</div></div>`, 'front'),

page(`<h2 id="walk">One wrong row, followed to the end</h2><p class="lead">Line 4 asks whether 2 &lt;= 1. That is False, so line 5 should not run. Suppose a learner taps line 5 anyway.</p>
<div class="steps">
<figure>${part(1, 0, 430, 81, 'The program. Line 3 sets iCount to 2, and line 4 is a while loop that checks iCount <= iNum')}<figcaption><b>1. Trace on a phone.</b> Tap the line that runs next, then give its result. The table fills in below the code.</figcaption></figure>
<figure>${part(3, 310, 740, 81, 'The wrong entry 11 circled in red above a three-line question')}<figcaption><b>2. The same mistake twice.</b> It fits exactly one idea, so a three-line question tests that idea. Only then is it named.</figcaption></figure>
<figure>${part(6, 340, 740, 81, 'The runs split here. Your idea runs line 5. Delphi skips it, because the condition will be False')}<figcaption><b>3. Watch the idea run.</b> Both runs step along until they split, and the app says why. One prints 11, 13, 19. Delphi prints 10, 12, 18.</figcaption></figure>
<figure>${part(5, 340, 740, 81, 'Retest passed, on a different snippet')}<figcaption><b>4. It comes back.</b> Later, a different snippet checks for the same idea. Get every step that could show it right first time, and the app says so.</figcaption></figure></div>`),

page(`<h2 id="problem">A cross says that you are wrong, not why</h2>
<p class="lead">In the ${a('https://www.education.gov.za/LinkClick.aspx?fileticket=sRNTjUv9-6E%3d&tabid=5193&portalid=0&mid=13720', 'November 2024 Grade 12 IT Paper 2')}, question 5.1.1 asks which code takes the month out of a date. The wrong option is <code>copy(sDate,4,5)</code>.</p>
<div class="exam"><table class="chars"><tr>${cells}</tr></table>
<div class="two"><div><h3>What the learner expects</h3><p>Start at 4, stop at 5.</p><p class="big no">07</p></div><div><h3>What Delphi gives</h3><p>Start at 4, take 5 characters.</p><p class="big ok">07/20</p></div></div><p class="note">My own example date. The right code is <code>copy(sDate,4,2)</code>. ${a(`${app}/#idea-copy-end-position`, 'See the same mistake in the app')}. One 1-mark question shows the mistake is plausible, not that it is common.</p></div>
<p>A learner who holds that idea can keep getting such questions wrong, and marking the answer wrong does not show them the idea. A trace table has the same gap: it shows <i>where</i> you went wrong, not <i>which belief</i> took you there.</p>
<h3>What the evidence supports</h3><ul><li><b>Novices struggle to read code.</b> In a seven-country study of university students, 23% of the 556 given all twelve questions scored 4 or less (${a('https://doi.org/10.1145/1041624.1041673', 'Lister et al., 2004')}).</li><li><b>Tracing is examined.</b> I checked eight IT Paper 2s, November 2022 to May/June 2026, from the Department of Basic Education (DBE), which sets the national exams. The newest has a six-mark trace table in Delphi. Two from 2023 have trace tables drawn from flowcharts, and the other five all have smaller code-reading questions (${doc('research', 'notes')}).</li><li><b>School learners hold wrong ideas about code too.</b> A study of 145 children aged 7 to 17 found common ones in Scratch (${a('https://doi.org/10.1145/3230977.3230995', 'Swidan et al., 2018')}).</li></ul>
<h3>What it does not</h3><p>None of this measures matric learners tracing Delphi, and I found no official figures that do. So I make no claim about how many learners this affects.</p>
<h3>Who it is for</h3><p>A learner practising alone on a phone, with nobody to ask "what were you thinking?" And their teacher, who gets one printable page of the same five ideas.</p>`),

page(`<h2 id="new">What is new, and what is not</h2>
<table class="grid"><tr><th>Already known</th><th>What this adds</th></tr>
<tr><td>BUGGY diagnosed the faulty rule behind a wrong arithmetic answer in ${a('https://doi.org/10.1207/s15516709cog0202_4', '1978')}.</td><td>The same idea for Delphi tracing, as South African learners are examined on it.</td></tr>
<tr><td>${a('https://doi.org/10.1145/3649823', 'Lu and Krishnamurthi (2024)')} ran code the way a student with a wrong idea expects it to run, to sort university students' answers. They suggested letting students step through such a run, and Lu's ${a('https://lukuangchen.github.io/dissertation.pdf', '2025 dissertation')} describes a view that contrasts a correct trace with an incorrect one.</td><td>The learner's <i>own</i> diagnosed idea runs beside Delphi, to the line where they part. I found no tool that does this for school-level Delphi.</td></tr>
<tr><td>In a study of ${a('https://www.aft.org/node/11050', '181 science teachers')}, classes learned more when the teacher knew both the subject and the common wrong answer. A link, not a cause, and not about programming.</td><td>One page for teachers: five ideas, a question to ask the class about each, and which answer points to the idea. No devices needed.</td></tr>
<tr><td>The three free trace table tools I tried mark or count cells. None named the mistaken idea in my quick test (${doc('research', 'notes')}).</td><td>A question that tests an idea before it is named, and a second check on another snippet. On a phone, offline.</td></tr></table>
<div class="restraint"><div><h3>It knows when to say nothing</h3><p>A wrong diagnosis teaches the wrong lesson. The app names nothing when the evidence is:</p><ul><li>a single True or False</li><li>a value one out</li><li>a value copied from the table</li><li>an answer that also fits another idea or a slip</li></ul><p>It says it is not sure, and still gives the right row.</p></div>${crop(2, 1100, 82, 41.5, 'The app saying: Not quite. I am not sure why. The right row: line 7 runs, and the output is 10')}</div>
<h3>What was hard</h3><p>Trace tables were rarer in the papers than I expected, so finding the misunderstanding became the point. Simulated AI reviews then found that a slip could be called a belief, and "Retest passed" could appear too early. Both are fixed.</p>`),

page(`<h2 id="ideas">Five wrong ideas, and a page for teachers</h2><p class="lead">The app looks for five beliefs, across six snippets. Support for each is thin. This is what I found.</p><table class="grid wide"><tr><th>Belief</th><th>Support so far</th></tr><tr><td>The third number in <code>copy</code> is where to stop</td><td>A DBE paper offers it as a wrong option</td></tr><tr><td>A <code>while</code> loop always runs at least once</td><td>${a('https://doi.org/10.3390/computers12100192', '4 students in a study of 67')} did this; its loop questions had 63 and 47 answers</td></tr><tr><td>The total starts again on every pass</td><td>${a('https://progmiscon.org/misconceptions/Scratch/ResetStateEachLoopIteration/', 'Close match')} for Scratch. One school study found it in 0 of 57 learners. Another's figure looks like a rate for all wrong answers, so I don't use it</td></tr><tr><td><code>DIV</code> and <code>MOD</code> are the other way round</td><td>${a('https://www.cambridgeinternational.org/Images/673617-june-2024-examiner-report.pdf', 'Cambridge examiners, 2024')}: <code>MOD</code> used for <code>DIV</code></td></tr><tr><td>The <code>for</code> loop stops before its last value</td><td>Hypothesis; no direct support found</td></tr></table><p><b>I found no rate I could rely on among school learners for any of the five.</b> The classroom study on page 7 would have to confirm them all.</p>
<div class="restraint sheet"><img src="${shots.teachers}" alt="The page for teachers. Each of the five ideas has a short program, a question with three answers, which answer is right and which one points to the idea"><div><h3>One page, no devices</h3><p>A teacher writes a question on the board. Learners hold up one, two or three fingers. The page says which answer points to the idea, and what to say.</p><p>It is made from the same data as the app, so the two cannot disagree. On a screen, each idea has a link that runs it.</p><p>A learner can also copy a short summary to share. They see every word first. It has no name or mark, and the app sends nothing.</p></div></div>`),

page(`<h2 id="check">Is a slip ever taken for a wrong idea?</h2>
<p class="lead">A slip is a careless mistake: a typo, a wrong tap, a skipped row. I simulated 438 at steps where the app could suspect a belief. Five brought up a follow-up question they should not have.</p>
<svg class="dots" viewBox="0 0 166 46" role="img" aria-label="438 dots, 5 of them red">${dots}</svg><p class="key"><i class="r"></i>5 led to a follow-up question (1.1%)<i class="g"></i>433 did not</p>
<p>Three of the five are tapping "Program ends" too early, at the three steps where the for-loop belief predicts that tap. Only the follow-up question can tell them apart, and the belief is named only if it is answered the believer's way.</p>
<h3>Everything I checked</h3><table class="grid tight"><tr><th>Question</th><th>Result</th></tr>
<tr><td>Do the traces match real code?</td><td>All six snippets match Free Pascal 3.2.2 in Delphi mode, step for step. This is not Embarcadero Delphi.</td></tr>
<tr><td>Could one belief be mistaken for another?</td><td>Not among these five. At the step where each first shows up, no other gives the same answer.</td></tr>
<tr><td>Are the two runs right?</td><td>Yes, for all 12 snippet and belief pairs, line by line, against a second, separately written version.</td></tr>
<tr><td>What about whole traces, written by AI "students"?</td><td>Of 24, 8 had no mistake. In 6, the app asked the follow-up for the belief the AI was described as having, never for a different one. In 10 it said "not sure".</td></tr>
<tr><td>Is it accessible?</td><td>No violations found by automated checks on 14 screen states. A mistake-free trace works by keyboard alone.</td></tr>
<tr><td>Does it work offline?</td><td>Yes, on phone and desktop sizes, with the network cut.</td></tr></table>
<div class="limit"><b>Read these carefully.</b> The slips are ones I thought of. The AI traces used only three of the five beliefs, and two of the four AI personas were described in words close to them, so a match shows the wiring works, not that the diagnosis is accurate. A screen reader and a real low-end Android phone have not been tried. I have no evidence yet that anyone learns more by using it.</div>`),

page(`<h2 id="plan">The next test is with learners</h2><p class="lead">One or two Grade 11 or 12 classes, ideally 20 to 40 learners, with approval from the school and, where needed, the province, and guardians' consent for anyone under 18. Learners must agree too, may stop at any time, and results never count for marks.</p>
<ol class="time"><li><b>Is the diagnosis right?</b><span>8 to 10 learners think aloud. Two people judge what each believed before seeing what the app named.</span></li><li><b>Before</b><span>A 15-minute paper trace test on all five beliefs, marked by a teacher who has not seen the app.</span></li><li><b>Does it help?</b><span>Split at random. Half use the app. Half trace the same programs on paper with a teacher's feedback. A matched test compares them. Then they swap.</span></li><li><b>Did it last?</b><span>The first form again, two weeks after the swap.</span></li></ol>
<p><b>If those two people agree with the app on fewer than 8 in 10 named beliefs, I fix the diagnosis before testing anything else.</b> Teachers check the wording and I test on low-end phones first. The ${doc('study-kit', 'study kit')} has the tests, marking key, coding sheet and timeline. No school has agreed to it yet. A group this size can expose problems, not prove a gain, and I will report null results. After that come more snippets and beliefs, grounded in what learners write.</p>
<h2 id="built" class="second">Built for a phone with no data to spare</h2>
<div class="facts"><div><b>136 KB</b>to download, 354 KB stored. Then it works offline.</div><div><b>0</b>accounts, back ends or AI models at runtime. Same input, same diagnosis.</div><div><b>233</b>unit tests, plus nine sets of browser checks.</div></div>
<p>Each snippet is a small program that works out the right answer, each believer's answer and the likely slips ahead of time. The app only compares.</p>
<div class="limit"><b>How AI was used.</b> I am a university IT student. I set the problem and constraints and made the go and no-go decisions. An AI coding assistant (Claude Code) did much of the work under that direction: research, code, tests, the simulated evaluation, the demo video and drafts of this text. The video's voice is a computer voice (Kokoro). "Council" reviews and "students" mentioned in the repository are AI simulations, never people. The app itself uses no AI.</div>`),

page(`<h2>The numbers behind page 6</h2><p>Simulated, not user testing. Each slip was entered twice, at every step of all six snippets. That is the worst case: a real learner may correct it at "Try that step again".</p>
<table class="grid num"><tr><th>Kind of slip</th><th>Tried</th><th>Where a belief is possible</th><th>Wrongly suspected</th><th>Rate</th></tr>
<tr><td>Tapped "Program ends" by mistake</td><td>78</td><td>25</td><td>3</td><td>12.0%</td></tr><tr><td>Typing slip</td><td>627</td><td>221</td><td>2</td><td>0.9%</td></tr><tr><td>Tapped the wrong line</td><td>373</td><td>114</td><td>0</td><td>0.0%</td></tr><tr><td>Copied another value from the table</td><td>132</td><td>51</td><td>0</td><td>0.0%</td></tr><tr><td>Skipped a row</td><td>78</td><td>25</td><td>0</td><td>0.0%</td></tr><tr><td>Wrong True or False</td><td>14</td><td>2</td><td>0</td><td>0.0%</td></tr><tr class="sum"><td>All</td><td>1302</td><td>438</td><td>5</td><td>1.1%</td></tr></table>
<p>Full tables: ${doc('evaluation', 'evaluation')}, ${doc('evaluation-slips', 'slip stress test')}, ${doc('evaluation-personas', 'AI persona replay')}. Compiler checks: ${a(`${gh}/blob/main/tests/pascal/README.md`, 'Free Pascal evidence')}.</p>
<h2 class="second">Sources</h2><ul class="src">
<li>Department of Basic Education. ${a('https://www.education.gov.za/LinkClick.aspx?fileticket=sRNTjUv9-6E%3d&tabid=5193&portalid=0&mid=13720', 'Information Technology Paper 2, November 2024')}, question 5.1.1.</li>
<li>Brown, J. S. and Burton, R. R. (1978). Diagnostic models for procedural bugs in basic mathematical skills. <i>Cognitive Science</i> 2(2). ${a('https://doi.org/10.1207/s15516709cog0202_4', 'doi:10.1207/s15516709cog0202_4')}</li>
<li>Lister, R. et al. (2004). A multi-national study of reading and tracing skills in novice programmers. <i>SIGCSE Bulletin</i> 36(4). ${a('https://doi.org/10.1145/1041624.1041673', 'doi:10.1145/1041624.1041673')}</li>
<li>Lu, K.-C. and Krishnamurthi, S. (2024). Identifying and correcting programming language behavior misconceptions. OOPSLA. ${a('https://doi.org/10.1145/3649823', 'doi:10.1145/3649823')}. Also Lu's 2025 PhD of the same title, ${a('https://lukuangchen.github.io/dissertation.pdf', 'Brown University')}.</li>
<li>Ma, L. et al. (2008). Using cognitive conflict and visualisation to improve mental models held by novice programmers. SIGCSE. ${a('https://doi.org/10.1145/1352135.1352253', 'doi:10.1145/1352135.1352253')}. The reason for running the learner's idea. An initial study, not about tracing, Delphi or this app.</li>
<li>Swidan, A., Hermans, F. and Smit, M. (2018). Programming misconceptions for school students. ICER. ${a('https://doi.org/10.1145/3230977.3230995', 'doi:10.1145/3230977.3230995')}</li>
<li>Sadler, P. M. and Sonnert, G. (2016). Understanding misconceptions. <i>American Educator</i>, Spring 2016. ${a('https://www.aft.org/node/11050', 'aft.org')}. The reason for the teacher page. Volunteers teaching school science.</li>
<li>Sychev, O. and Denisov, M. (2023). <i>Computers</i> 12(10), 192. ${a('https://doi.org/10.3390/computers12100192', 'doi:10.3390/computers12100192')}</li>
<li>Sekiya, T. and Yamaguchi, K. (2013). Tracing quiz set to identify novices' programming misconceptions. Koli Calling. ${a('https://doi.org/10.1145/2526968.2526978', 'doi:10.1145/2526968.2526978')}</li></ul>
<p>What I read of each, and what it does not show, is in the ${doc('evidence', 'evidence notes')}.</p>`),
].join('')

const document_ = `<!doctype html><html lang="en-ZA"><meta charset="utf-8"><title>Trace trainer: entry for ConstructEd 2026</title><style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${font(400)});font-weight:400}@font-face{font-family:A;src:url(data:font/woff2;base64,${font(700)});font-weight:700}
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:11.5pt/1.52 A;color:#14213d}
.page{position:relative;width:210mm;height:297mm;padding:19mm 19mm 0 25mm;overflow:hidden;break-after:page}.page:last-child{break-after:auto}.page::before{content:"";position:absolute;left:17mm;top:0;bottom:0;border-left:.35mm solid #e59aa0}
footer{position:absolute;left:25mm;right:19mm;bottom:9mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#52607a}
h1{font-size:60pt;line-height:1;margin:0}h2{font-size:23pt;line-height:1.15;margin:0 0 3.5mm}h2.second{margin-top:7mm}h3{font-size:14pt;margin:7mm 0 1.5mm}p{margin:0 0 2.7mm}.lead{font-size:13.5pt;line-height:1.45;margin-bottom:5mm}
a{color:#1d4ed8;text-decoration:none}code{font:.93em Consolas,monospace;background:#eef2f8;padding:0 .25em;white-space:nowrap}ul,ol{margin:0 0 3mm;padding-left:5mm}li{margin-bottom:1.2mm}
.tag{font-size:21pt;line-height:1.3;margin:5mm 0 11mm;max-width:155mm}.tag b{color:#1d4ed8}
.cover{display:flex;gap:9mm}.side{width:65mm;padding:1mm 0}.links{list-style:none;padding:0;margin:5mm 0}.links li{margin:0 0 3.5mm}.links b,.links a,.links span{display:block}.links a{font-size:11.5pt}
.map{border-collapse:collapse;width:100%}.map td{border-top:.25mm solid #9aa7ba;padding:1.4mm 0}.map th{text-align:left;padding:0 0 1.4mm}.map td+td,.map th+th{text-align:right;white-space:nowrap}.honest{margin-top:6mm;border:.4mm solid #b3121d;padding:2.5mm 3mm}
.phone{width:92mm;height:179mm;flex:none;border:2.2mm solid #14213d;border-radius:9mm;overflow:hidden;background:#fff;padding-top:1.5mm}.phone .crop{border:0}
.crop{overflow:hidden;border:.3mm solid #9aa7ba;background:#fff}.crop img{display:block}.steps{display:grid;grid-template-columns:81mm 81mm;gap:6mm 4mm}figure{margin:0}figcaption{margin-top:2.5mm;padding-right:3mm;font-size:11.5pt;line-height:1.42}
.exam{background:#eef2f8;padding:9mm 7mm 5mm;margin:0 0 7mm}.chars{border-collapse:collapse;margin:0 auto 4mm}.chars td{width:14.5mm;height:19mm;text-align:center;border:.3mm solid #9aa7ba;background:#fff}.chars b{display:block;font:700 21pt/1.2 Consolas,monospace}.chars small{font-size:8.5pt;color:#52607a}.chars .in{background:#ffe66d}
.two{display:grid;grid-template-columns:1fr 1fr;gap:8mm;text-align:center}.two h3{margin:0}.two p{margin:0}.big{font:700 34pt/1.3 Consolas,monospace!important}.ok{color:#1d4ed8}.no{color:#b3121d}.note{font-size:9pt;margin:3mm 0 0;text-align:center}
.grid{border-collapse:collapse;width:100%;font-size:11pt;line-height:1.42;margin:0 0 4mm}.grid th,.grid td{border:.25mm solid #9aa7ba;padding:1.7mm 2.4mm;text-align:left;vertical-align:top;width:50%}.grid th{background:#eef2f8}.num td,.num th{width:auto}.tight{font-size:10pt}.tight td,.tight th{width:35%;padding:1.4mm 2.4mm}.tight td+td,.tight th+th{width:65%}.num td+td,.num th+th{text-align:right}.sum td{font-weight:700}.wide td,.wide th{width:49%}.wide td+td,.wide th+th{width:51%}
.restraint{display:flex;gap:7mm;align-items:center;margin:2mm 0 0}.restraint h3{margin-top:2mm}.restraint .crop{flex:none}
.dots{display:block;width:166mm}.key{font-size:10pt;margin:1mm 0 4mm}.key i{display:inline-block;width:3mm;height:3mm;border-radius:50%;margin-right:1.5mm}.r{background:#b3121d}.g{background:#b9c4d6;margin-left:6mm}
.limit{border:.35mm solid #14213d;padding:3.4mm 4mm;font-size:10.5pt;line-height:1.45}
.time{list-style:none;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:0 0 5mm;border-top:.8mm solid #1d4ed8}.time li{padding-top:3mm;position:relative}.time li::before{content:"";position:absolute;top:-2.1mm;left:0;width:3.4mm;height:3.4mm;border-radius:50%;background:#1d4ed8}.time b,.time span{display:block}.time span{font-size:11pt;line-height:1.42;margin-top:1mm}
.facts{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin:0 0 5mm}.facts b{display:block;font-size:31pt;line-height:1.2;color:#1d4ed8}.src{font-size:10pt;line-height:1.42}.src li{margin-bottom:1.3mm}
.sheet{align-items:flex-start;margin-top:6mm}.sheet img{width:100mm;border:.3mm solid #9aa7ba}.sheet h3{margin-top:0}
</style>${html}</html>`

// playwright-cli opens web addresses, not files, so serve the page to it for a moment.
const server = createServer((_, res) => res.setHeader('content-type', 'text/html; charset=utf-8').end(document_)).listen(8765, '127.0.0.1')
mkdirSync(`${repo}.playwright-cli`, { recursive: true })
writeFileSync(`${repo}.playwright-cli/pdf.js`, `async page => { await page.goto('http://127.0.0.1:8765/'); await page.evaluate(() => document.fonts.ready); const spare = await page.evaluate(() => [...document.querySelectorAll('.page')].map(p => Math.round((p.querySelector('footer').getBoundingClientRect().top - Math.max(...[...p.querySelectorAll(':scope > *:not(footer)')].map(e => e.getBoundingClientRect().bottom))) / 3.78))); await page.pdf({ path: 'docs/trace-trainer-entry.pdf', printBackground: true, preferCSSPageSize: true, outline: true, tagged: true }); return spare; }`)
const cli = (args) => new Promise((done) => exec(`playwright-cli -s=pdf ${args}`, { cwd: repo }, (_, out) => done(out)))
await cli('open about:blank')
const out = await cli('run-code --filename=.playwright-cli/pdf.js')
await cli('close')
server.close()
const spare = JSON.parse(out.match(/### Result\r?\n(.*)/)?.[1] ?? 'null')
if (!spare) throw new Error(out.slice(0, 600))
console.log(`docs/trace-trainer-entry.pdf: ${spare.length} pages, mm spare on each: ${spare.join(', ')}`)
if (spare.some((mm) => mm < 0)) throw new Error('A page is too full')
