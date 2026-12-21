// One scene of the demo video, drawn frame by frame. scripts/video/make.ts fills in the capitals.
async outer => {
  const scene = '__SCENE__';
  const url = '__URL__';
  const size = { width: 1920, height: 1080 };
  // bypassCSP only lets this page draw its own captions around the live app.
  const context = await outer.context().browser().newContext({ viewport: size, bypassCSP: true, serviceWorkers: 'allow' });
  const page = await context.newPage();
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);

  const list = [];
  const snap = async seconds => {
    const file = `${scene}-${String(list.length).padStart(4, '0')}.jpg`;
    await page.screenshot({ path: `demo/frames/${file}`, type: 'jpeg', quality: 96 });
    list.push([file, seconds]);
  };
  const vars = values => page.evaluate(v => Object.entries(v).forEach(([k, x]) => document.documentElement.style.setProperty(k, x)), values);
  // Moves CSS variables from where they are to new numbers, at 30 frames a second.
  const at = {};
  const tween = async (seconds, to) => {
    const from = Object.fromEntries(Object.keys(to).map(k => [k, at[k] ?? 0]));
    const count = Math.max(1, Math.round(seconds * 30));
    for (let i = 1; i <= count; i++) {
      const p = i / count;
      const ease = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      await vars(Object.fromEntries(Object.keys(to).map(k => [k, String(from[k] + (to[k] - from[k]) * ease)])));
      await snap(1 / 30);
    }
    Object.assign(at, to);
  };
  const set = async values => { Object.assign(at, values); await vars(Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)]))); };
  const hold = seconds => snap(seconds);

  const draw = async body => {
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>
      @font-face{font-family:A;src:url(data:font/woff2;base64,__FONT400__);font-weight:400}
      @font-face{font-family:A;src:url(data:font/woff2;base64,__FONT700__);font-weight:700}
      *{box-sizing:border-box;margin:0}
      body{width:1920px;height:1080px;overflow:hidden;background:#fff;color:#14213d;font:400 38px/1.42 A}
      body::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(#fff 0 59px,#e6ecf5 59px 60px)}
      body::after{content:'';position:absolute;left:110px;top:0;bottom:0;width:3px;background:#f0b8bd}
      b{font-weight:700} .pen{color:#1d4ed8} .red{color:#b3121d}
      code{font-family:'Cascadia Mono',Consolas,monospace}
      .abs{position:absolute;z-index:1}
      .fade{opacity:var(--show,0);transform:translateY(calc((1 - var(--show,0)) * 18px))}
      h2{font-size:68px;line-height:1.12;font-weight:700;letter-spacing:-.5px;text-wrap:balance}
      #cap{left:170px;top:0;width:800px;height:1080px;display:flex;flex-direction:column;justify-content:center;gap:28px;opacity:var(--cap,0);transform:translateY(calc((1 - var(--cap,0)) * 14px))}
      #cap p{font-size:39px;text-wrap:pretty}
      #phone{left:1180px;top:32px;width:530px;height:1016px;border:12px solid #14213d;border-radius:54px;overflow:hidden;background:#fff;box-shadow:0 24px 60px rgba(20,33,61,.22);transform-origin:0 0;opacity:var(--phone,0);transform:translate(calc(var(--px,0) * 1px),calc(var(--py,0) * 1px)) scale(var(--ps,1))}
      #app{width:375px;height:735px;border:0;transform:scale(1.35);transform-origin:0 0}
      #tap{pointer-events:none;left:0;top:0;width:64px;height:64px;margin:-32px;border-radius:50%;background:rgba(29,78,216,.28);border:4px solid #1d4ed8;z-index:3;opacity:var(--tap,0);transform:translate(calc(var(--tx,1400) * 1px),calc(var(--ty,1100) * 1px)) scale(var(--ts,1))}
    </style>${body}`);
    await page.evaluate(() => document.fonts.ready);
  };
  const app = page.frameLocator('#app');
  // Shows the live app in the phone, starting from saved progress if given.
  const phone = async (progress, retests) => {
    await page.evaluate(([p, r]) => { localStorage.clear(); if (p) localStorage.setItem('trace-trainer.progress', JSON.stringify(p)); if (r) localStorage.setItem('trace-trainer.retests', JSON.stringify(r)); }, [progress, retests]);
    await draw(`<div id="cap" class="abs"><h2></h2><p></p></div><div id="phone" class="abs"><iframe id="app" src="${url}"></iframe></div><div id="tap" class="abs"></div>${scene === 'offline' ? '<div id="net" class="abs fade" style="left:170px;bottom:150px;background:#b3121d;color:#fff;font-weight:700;padding:14px 30px;border-radius:12px">Network off</div>' : ''}`);
    await app.locator('#snippet').waitFor();
    await hideBars();
    await set({ '--tx': 1450, '--ty': 1000, '--ps': 1, '--px': 0, '--py': 0, '--cap': 0 });
  };
  const hideBars = () => page.frames().at(-1).addStyleTag({ content: '::-webkit-scrollbar{display:none}' });
  const caption = async (title, text) => {
    if (at['--cap']) await tween(0.2, { '--cap': 0 });
    await page.evaluate(([t, p]) => { document.querySelector('#cap h2').innerHTML = t; document.querySelector('#cap p').innerHTML = p; }, [title, text]);
    await tween(0.35, { '--cap': 1 });
  };
  const tap = async (locator, move = 0.3) => {
    const box = await locator.boundingBox();
    const [x, y] = [box.x + Math.min(box.width / 2, 200), box.y + box.height / 2];
    await tween(move, { '--tx': x, '--ty': y, '--tap': 1, '--ts': 1 });
    await tween(0.1, { '--ts': 0.72 });
    await locator.click();
    await tween(0.13, { '--ts': 1 });
  };
  const line = (n, move) => tap(app.locator(`button[data-line="${n}"]`), move);
  const type = async (value, move, key = 0.13) => {
    for (const ch of value) { await app.locator('#value').press(ch); await snap(key); }
    await tap(app.getByRole('button', { name: 'Check', exact: true }), move);
  };
  const button = (name, move) => tap(app.getByRole('button', { name, exact: typeof name === 'string' }), move);

  const scenes = {
    async hook() {
      await draw(`<div class="abs" style="left:170px;top:215px;width:1600px">
        <p style="font-size:38px;opacity:var(--a,0)">Grade 12 IT Paper 2, November 2024. Which code takes the month out of 15/10/2024?</p>
        <p style="margin-top:56px;font-size:104px;line-height:1.2;opacity:var(--b,0)"><code>copy(sDate,4,<span style="position:relative">5<i style="position:absolute;inset:2px -11px 4px;border:7px solid #b3121d;border-radius:50%;opacity:var(--c,0);transform:scale(calc(1.5 - var(--c,0) * .5))"></i></span>)</code></p>
        <p style="margin-top:64px;font-size:56px;line-height:1.3;opacity:var(--d,0)">If you think the 5 says <b class="red">where to stop</b>, this looks right.</p>
        <p style="font-size:56px;line-height:1.3;opacity:var(--e,0)">It really says <b class="pen">how many characters to take</b>.</p>
        <p style="margin-top:72px;font-size:44px;opacity:var(--f,0)">A cross tells you the answer is wrong. It does not tell you why.</p></div>`);
      await tween(0.4, { '--a': 1 }); await hold(1.3);
      await tween(0.4, { '--b': 1 }); await hold(0.9);
      await tween(0.35, { '--c': 1 }); await tween(0.35, { '--d': 1 }); await hold(1.7);
      await tween(0.35, { '--e': 1 }); await hold(1.7);
      await tween(0.35, { '--f': 1 }); await hold(3);
    },
    async title() {
      await draw(`<div class="abs fade" style="left:170px;top:360px;width:1600px"><h2 style="font-size:132px">Trace trainer</h2><p style="font-size:58px;margin-top:24px">Find out <b class="pen">why</b> your Delphi trace went wrong.</p></div>`);
      await tween(0.45, { '--show': 1 }); await hold(2.4);
    },
    async trace() {
      await phone();
      await tween(0.4, { '--phone': 1 });
      await caption('Trace it like the exam', 'Tap the line that runs next, then answer what it changes. The trace table fills in as you go.');
      await hold(1.4);
      await line(1); await type('10', 0.2); await line(2, 0.25); await type('1', 0.2); await line(3, 0.25); await type('2', 0.2);
      await caption('Then a mistake', 'This learner goes into the while loop <b class="red">without checking its condition</b>.');
      await hold(1.2);
      await line(5); await type('11', 0.25);
      await caption('One more try', 'A typing slip gets a second chance.');
      await hold(1.3);
      await line(5); await type('11', 0.25);
      await tween(0.2, { '--tap': 0 });
      await caption('The same answer again', 'It fits exactly one wrong idea, so the app tests that idea with a three-line question.');
      await hold(3.4);
      await button('15', 0.4);
      await tween(0.2, { '--tap': 0 });
      await caption('Now it names the idea', 'Only when the question agrees.');
      await hold(2.2);
    },
    async idea() {
      await phone({ open: 'running-total', traces: { 'running-total': { stops: 1, session: { index: 3, recheck: { next: 5, value: '11' }, stopped: { entry: { next: 5, value: '11' } } } } } });
      await app.getByRole('button', { name: '15', exact: true }).click();
      await set({ '--phone': 1 });
      await caption('And runs it', 'The whole program, as if your idea were true, beside what Delphi really prints.');
      // Move in until the comparison table sits beside the caption.
      const table = await app.locator('table', { hasText: 'It really prints' }).boundingBox();
      const zoom = 1.62;
      const [cx, cy] = [table.x + table.width / 2, table.y + table.height / 2];
      await tween(0.8, { '--ps': zoom, '--px': 1405 - 1180 - (cx - 1180) * zoom, '--py': 540 - 32 - (cy - 32) * zoom });
      await hold(3.2);
      await caption('<span class="red">11, 13, 19</span><br><span class="pen">10, 12, 18</span>', 'Same code, two different outputs. Now you can see what the idea gets wrong.');
      await hold(3.2);
      await tween(0.5, { '--ps': 1, '--px': 0, '--py': 0 });
    },
    async honest() {
      await phone({ open: 'running-total', traces: { 'running-total': { stops: 1, session: { index: 4, recheck: { next: 7, value: '99' }, stopped: { entry: { next: 7, value: '99' } } } } } });
      await page.frames().at(-1).evaluate(() => document.querySelector('[data-wrong]').scrollIntoView({ block: 'center' }));
      await set({ '--phone': 1 });
      await caption('No guessing', 'If a mistake fits no idea, or could be a slip, it says <b>“I’m not sure why”</b> and shows the right row.');
      await hold(4);
    },
    async retest() {
      await phone({ open: 'running-total', traces: { 'running-total': { stops: 1, session: { index: 23 } } } }, [{ belief: 'while-runs-first', from: 'running-total' }]);
      await set({ '--phone': 1 });
      await caption('It comes back', 'A confirmed idea is tested again on a different program.');
      await hold(1.6);
      await button(/^Retest:/, 0.5);
      await tween(0.2, { '--tap': 0 });
      await hold(0.7);
      // Cut to the step in that program where the idea would show.
      await phone({ open: 'halving', traces: { halving: { stops: 0, session: { index: 10 } } } }, [{ belief: 'while-runs-first', from: 'running-total' }]);
      await app.locator('button[data-line="6"]').scrollIntoViewIfNeeded();
      await set({ '--phone': 1 });
      await caption('Got it this time?', 'Check the condition first, and the retest is passed.');
      await hold(0.6);
      await line(7, 0.4);
      await button('False', 0.35);
      await tween(0.2, { '--tap': 0 });
      await hold(3);
    },
    async offline() {
      const done = [[1, '472'], [2, '0'], [3, 'True'], [4, '2']];
      await phone({ open: 'digit-sum', traces: { 'digit-sum': { stops: 0, session: { index: done.length } } } });
      await set({ '--phone': 1 });
      await context.setOffline(true);
      await caption('Works with no data', 'The network is off. Watch it reload.');
      await tween(0.3, { '--show': 1 });
      await hold(1);
      await page.evaluate(() => { const f = document.querySelector('#app'); f.src = f.src; });
      await page.waitForTimeout(50); await snap(0.15);
      await app.locator('#snippet').waitFor(); await page.waitForTimeout(300); await hideBars();
      await hold(1);
      await line(5, 0.4); await type('47', 0.25);
      await tween(0.2, { '--tap': 0 });
      await caption('Works with no data', 'Your trace is still there. No account, no server and no AI model at runtime.');
      await hold(2.6);
    },
    // Still pictures: the Devpost thumbnail and the preview for shared links.
    async cover() {
      for (const [file, w, h, k] of [['docs/cover.png', 1500, 1000, 1], ['public/share.png', 1200, 630, 0.72]]) {
        await page.setViewportSize({ width: w, height: h });
        await phone({ open: 'running-total', traces: { 'running-total': { stops: 1, picked: 1, session: { index: 3, recheck: { next: 5, value: '11' }, stopped: { entry: { next: 5, value: '11' } } } } } });
        await app.locator('table', { hasText: 'It really prints' }).waitFor();
        await page.addStyleTag({ content: `body{width:${w}px;height:${h}px} body::after{left:${60 * k}px} #cap{left:${100 * k}px;width:${680 * k}px;height:${h}px;gap:${26 * k}px} #cap h2{font-size:${112 * k}px} #cap p{font-size:${46 * k}px} #phone{left:${w - 660 * k}px;top:${-330 * k}px}` });
        await page.evaluate(() => { document.querySelector('#cap h2').innerHTML = 'Trace trainer'; document.querySelector('#cap p').innerHTML = 'Find out <b class="pen">why</b> your Delphi trace went wrong. Then watch your idea run.'; });
        await set({ '--cap': 1, '--phone': 1, '--ps': 1.18 * k, '--tap': 0 });
        await page.screenshot({ path: file });
      }
    },
    async honesty() {
      await draw(`<div class="abs" style="left:170px;top:170px;width:1600px"><h2 style="opacity:var(--a,0)">What has been checked</h2>
        <p style="margin-top:52px;font-size:46px;opacity:var(--b,0)">All six programs match <b class="pen">compiled Free Pascal</b>, step for step.</p>
        <p style="margin-top:22px;font-size:46px;opacity:var(--c,0)">Of 439 simulated slips that could look like a wrong idea, <b class="pen">5</b> did.</p>
        <h2 style="margin-top:84px;opacity:var(--d,0)">What has not</h2>
        <p style="margin-top:36px;font-size:46px;opacity:var(--d,0)"><b class="red">No learner has tested it yet.</b> A classroom study is planned.</p></div>`);
      await tween(0.35, { '--a': 1 }); await hold(0.4); await tween(0.35, { '--b': 1 }); await hold(1.8); await tween(0.35, { '--c': 1 }); await hold(2.2); await tween(0.35, { '--d': 1 }); await hold(3.2);
    },
    async end() {
      await draw(`<div class="abs fade" style="left:170px;top:300px;width:1600px"><h2 style="font-size:104px">trace-trainer.vercel.app</h2><p style="font-size:52px;margin-top:36px">Press <b class="pen">Try an example mistake</b>. Two taps, no Delphi needed.</p><p style="font-size:36px;margin-top:64px">github.com/reilisticdev/trace-trainer</p></div>`);
      await tween(0.45, { '--show': 1 }); await hold(4.5);
    },
  };
  await scenes[scene]();
  await context.close();
  return list;
}
