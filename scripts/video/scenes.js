// One scene of the demo video, drawn frame by frame from the real app. scripts/video/make.ts fills in the capitals.
async outer => {
  const scene = '__SCENE__';
  const url = '__URL__';
  const voice = __VOICE__; // { id: { text, seconds } }
  const size = { width: 1920, height: 1080 };
  // bypassCSP only lets this page draw its own captions around the app.
  const context = await outer.context().browser().newContext({ viewport: size, bypassCSP: true, serviceWorkers: 'allow' });
  // The app's own movements start paused, so each can be drawn one frame at a time.
  await context.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) { const a = animate.apply(this, args); a.pause(); return a; };
  });
  const page = await context.newPage();
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);

  const list = [];
  const cues = []; // sounds and spoken lines, in seconds from the start of this scene
  let now = 0;
  let quiet = 0; // when the current line has been said
  let said = '';
  const appFrame = () => page.frames().find(f => f !== page.mainFrame());
  // Moves the app's own animations on, and says whether any are still running.
  const advance = ms => appFrame()?.evaluate(t => {
    const moving = document.getAnimations().filter(a => a.playState === 'paused');
    for (const a of moving) { const next = (a.currentTime ?? 0) + t; next >= a.effect.getComputedTiming().endTime ? a.finish() : (a.currentTime = next); }
    return moving.length > 0;
  }, ms).catch(() => false);
  const settle = async () => { while (await advance(1000)); };
  const snap = async seconds => {
    const frames = Math.max(1, Math.round(seconds * 30));
    const file = `${scene}-${String(list.length).padStart(4, '0')}.jpg`;
    await page.screenshot({ path: `demo/frames/${file}`, type: 'jpeg', quality: 95 });
    list.push([file, frames]);
    now += frames / 30;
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
      await advance(1000 / 30);
      await vars(Object.fromEntries(Object.keys(to).map(k => [k, String(from[k] + (to[k] - from[k]) * ease)])));
      await snap(1 / 30);
    }
    Object.assign(at, to);
  };
  const set = async values => { Object.assign(at, values); await vars(Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)]))); };
  const hold = async seconds => {
    const end = now + seconds;
    while (now < end - 0.01 && (await advance(1000 / 30))) await snap(1 / 30);
    if (end - now > 0.01) await snap(end - now);
  };
  const sound = name => cues.push([name, now]);
  // Waits for the last line to finish, then starts the next one with its subtitle.
  const hush = async (gap = 0.3) => { if (quiet + gap > now) await hold(quiet + gap - now); };
  const say = async (n, gap) => {
    await hush(gap);
    const id = `${scene}-${n}`;
    said = voice[id].text;
    await page.evaluate(t => { document.querySelector('#sub span').textContent = t; document.querySelector('#sub').style.opacity = 1; }, said);
    cues.push([id, now]);
    quiet = now + voice[id].seconds;
  };
  const open = async () => { await settle(); await set({ '--veil': 1 }); await tween(0.25, { '--veil': 0 }); };
  const close = async () => { await hush(0.45); await tween(0.2, { '--veil': 1 }); };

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
      h2{font-size:72px;line-height:1.12;font-weight:700;letter-spacing:-.5px;text-wrap:balance}
      #veil{position:absolute;inset:0;background:#fff;z-index:9;opacity:var(--veil,0);pointer-events:none}
      #sub{position:absolute;z-index:8;left:0;right:0;bottom:36px;display:flex;justify-content:center;opacity:0}
      #sub span{max-width:1500px;background:#14213d;color:#fff;font-size:36px;line-height:1.32;padding:12px 30px;border-radius:12px;text-align:center;text-wrap:balance}
      .side #sub{right:auto;left:170px;width:900px;justify-content:flex-start;bottom:90px}
      .side #sub span{text-align:left}
      #cap{left:170px;top:0;width:860px;height:760px;display:flex;flex-direction:column;justify-content:center;gap:26px;opacity:var(--cap,0);transform:translateY(calc((1 - var(--cap,0)) * 14px))}
      #cap p{font-size:42px;text-wrap:pretty}
      #phone{left:1180px;top:32px;width:530px;height:1016px;border:12px solid #14213d;border-radius:54px;overflow:hidden;background:#fff;box-shadow:0 24px 60px rgba(20,33,61,.22);transform-origin:0 0;transform:scale(var(--ps,1))}
      #phone #app{width:375px;height:735px;border:0;transform:scale(1.35);transform-origin:0 0}
      #desk{left:150px;top:44px;width:1620px;height:852px;border:10px solid #14213d;border-radius:22px;overflow:hidden;background:#fff;box-shadow:0 24px 60px rgba(20,33,61,.2);transform-origin:var(--ox,0%) var(--oy,0%);transform:scale(var(--ds,1))}
      #desk #app{width:1290px;height:671px;border:0;transform:scale(1.2403);transform-origin:0 0}
      #tap{pointer-events:none;left:0;top:0;width:64px;height:64px;margin:-32px;border-radius:50%;background:rgba(29,78,216,.28);border:4px solid #1d4ed8;z-index:3;opacity:var(--tap,0);transform:translate(calc(var(--tx,1400) * 1px),calc(var(--ty,1100) * 1px)) scale(var(--ts,1))}
    </style>${body}<div id="sub"><span></span></div><div id="veil"></div>`);
    await page.evaluate(() => document.fonts.ready);
  };
  const app = page.frameLocator('#app');
  // Shows the app in a phone or on a laptop, starting from saved progress if given.
  const show = async (frame, progress, retests) => {
    await page.evaluate(([p, r]) => { localStorage.clear(); if (p) localStorage.setItem('trace-trainer.progress', JSON.stringify(p)); if (r) localStorage.setItem('trace-trainer.retests', JSON.stringify(r)); }, [progress, retests]);
    await draw(`<div id="cap" class="abs"><h2></h2><p></p></div><div id="${frame}" class="abs"><iframe id="app" src="${url}"></iframe></div><div id="tap" class="abs"></div>${scene === 'offline' ? '<div class="abs fade" style="left:170px;top:120px;background:#b3121d;color:#fff;font-weight:700;padding:14px 30px;border-radius:12px">Network off</div>' : ''}`);
    await page.evaluate(f => document.body.classList.toggle('side', f === 'phone'), frame);
    await app.locator('#snippet').waitFor();
    await ready();
    await set({ '--tx': 1450, '--ty': 1000, '--ps': 1, '--ds': 1, '--cap': 0, '--tap': 0 });
  };
  const phone = (progress, retests) => show('phone', progress, retests);
  const ready = async () => {
    await appFrame().addStyleTag({ content: '::-webkit-scrollbar{display:none}*{animation-play-state:paused!important;transition:none!important;caret-color:transparent}' });
    await settle();
  };
  const caption = async (title, text = '') => {
    if (at['--cap']) await tween(0.2, { '--cap': 0 });
    await page.evaluate(([t, p]) => { document.querySelector('#cap h2').innerHTML = t; document.querySelector('#cap p').innerHTML = p; }, [title, text]);
    await tween(0.35, { '--cap': 1 });
  };
  const tap = async (locator, move = 0.3) => {
    const box = await locator.boundingBox();
    const [x, y] = [box.x + Math.min(box.width / 2, 200), box.y + box.height / 2];
    await tween(move, { '--tx': x, '--ty': y, '--tap': 1, '--ts': 1 });
    await tween(0.1, { '--ts': 0.72 });
    sound('tap');
    await locator.click();
    await tween(0.13, { '--ts': 1 });
  };
  const line = (n, move) => tap(app.locator(`button[data-line="${n}"]`), move);
  const type = async (value, move, key = 0.13) => {
    for (const ch of value) { await app.locator('#value').press(ch); await snap(key); }
    await tap(app.getByRole('button', { name: 'Check', exact: true }), move);
    sound('row');
  };
  const button = (name, move) => tap(app.getByRole('button', { name, exact: typeof name === 'string' }), move);
  const away = () => tween(0.2, { '--tap': 0 });

  const wrong = { next: 5, value: '11' };
  const mistake = { open: 'running-total', traces: { 'running-total': { stops: 1, picked: 1, session: { index: 3, recheck: wrong, stopped: { entry: wrong } } } } };
  const watching = async frame => {
    await show(frame, mistake);
    await app.getByRole('button', { name: /^Watch your idea/ }).click();
    await settle();
  };

  const scenes = {
    async split() {
      await watching('desk');
      for (let i = 0; i < 2; i++) await app.getByRole('button', { name: 'Back' }).click();
      await settle();
      await page.evaluate(() => { document.documentElement.style.setProperty('--ox', '0%'); document.documentElement.style.setProperty('--oy', '43%'); });
      await open();
      // Push in until the code and the two runs fill the picture, so it reads in a small player.
      await say(1); await hold(0.5); await tween(0.9, { '--ds': 1.595 });
      await button('Next step', 0.5);
      await say(2); await hold(1.2);
      await button('Next step', 0.3); await away();
      await hush(0.1);
      await say(3); await hold(0.5);
      sound('split');
      await button('Next step', 0.35); await away();
      await hush(1.2);
      await say(4);
      for (let i = 0; i < 3; i++) { await button('Next step', 0.12); sound('row'); await hold(0.2); }
      await hold(0.3);
      await button('To the end', 0.35); await away();
      await close();
    },
    async title() {
      await draw(`<div class="abs fade" style="left:170px;top:330px;width:1600px"><h2 style="font-size:140px">Trace trainer</h2><p style="font-size:60px;margin-top:24px">Find out <b class="pen">why</b> your Delphi trace went wrong.<br>Then watch your idea run.</p></div>`);
      await say(1);
      await tween(0.45, { '--show': 1 });
      await close();
    },
    async exam() {
      // The date, one numbered box per character. Red marks what the learner expects, blue what Delphi takes.
      const boxes = [...'15/10/2024'].map((c, i) => `<span style="position:relative;display:inline-block;width:112px;height:128px;margin-right:-4px;border:4px solid #9aa7ba;background:#fff;text-align:center;font:700 66px/84px Consolas,monospace">${c}<small style="display:block;font:26px/26px sans-serif;color:#52607a">${i + 1}</small>${i > 2 && i < 8 ? '<i style="position:absolute;left:0;right:0;bottom:-22px;height:12px;background:#1d4ed8;opacity:var(--e,0)"></i>' : ''}${i > 2 && i < 5 ? '<i style="position:absolute;inset:0;background:#b3121d;opacity:calc(var(--d,0) * .2)"></i>' : ''}</span>`).join('');
      await draw(`<div class="abs" style="left:170px;top:90px;width:1600px">
        <p style="font-size:40px;opacity:var(--a,0)">Grade 12 IT Paper 2, November 2024. Which code takes the month out of a date?</p>
        <p style="margin-top:36px;white-space:nowrap;opacity:var(--a,0)">${boxes}</p>
        <p style="margin-top:44px;font-size:96px;line-height:1.2;opacity:var(--b,0)"><code>copy(sDate,4,<span style="position:relative">5<i style="position:absolute;inset:2px -11px 4px;border:7px solid #b3121d;border-radius:50%;opacity:var(--c,0);transform:scale(calc(1.5 - var(--c,0) * .5))"></i></span>)</code></p>
        <p style="margin-top:30px;font-size:56px;line-height:1.3;opacity:var(--d,0)">If 5 is <b class="red">where to stop</b>, it gives <code>10</code></p>
        <p style="font-size:56px;line-height:1.3;opacity:var(--e,0)">But 5 is <b class="pen">how many to take</b>, so it gives <code>10/20</code></p>
        <p style="margin-top:20px;font-size:42px;opacity:var(--e,0)">The right code is <code>copy(sDate,4,2)</code></p></div>`);
      await open();
      await say(1); await tween(0.4, { '--a': 1 });
      await say(2, 0.4); await tween(0.4, { '--b': 1 }); await hold(1.2); await tween(0.35, { '--c': 1 }); await tween(0.35, { '--d': 1 });
      await hold(Math.max(0.2, quiet - now - 2.6)); await tween(0.35, { '--e': 1 });
      await hush(0.8); await close();
    },
    async trace() {
      await phone();
      await open();
      await say(1); await caption('You are the computer', 'Your trace table fills in as you go.');
      await line(1); await type('10', 0.2); await line(2, 0.25); await type('1', 0.2); await line(3, 0.25); await type('2', 0.2);
      await say(2); await caption('Then a mistake', 'Line 4 asks if 2 &lt;= 1. That is False, so <b class="red">line 5 should not run</b>.');
      await line(5); await type('11', 0.25); await hold(0.8);
      await line(5); await type('11', 0.25); await away();
      await say(3); await caption('One short question', 'The answer fits exactly one wrong idea. The app tests that idea before it says anything.');
      await hush(0.5);
      await button('15', 0.4); await away();
      await say(4); await caption('Now it names the idea', 'Only because the question agrees.');
      await hush(0.6); await close();
    },
    async watch() {
      await watching('phone');
      await open();
      await say(1); await caption('Watch your idea run', '<b class="red">Your idea</b> and <b class="pen">Delphi</b>, one step at a time.');
      await button('Next step', 0.35); sound('split'); await hold(1.3);
      for (let i = 0; i < 3; i++) { await button('Next step', 0.15); sound('row'); await hold(0.55); }
      await hold(0.6);
      await button('To the end', 0.35); await away();
      await caption('<span class="red">11, 13, 19</span><br><span class="pen">10, 12, 18</span>', 'Same code, two different outputs.');
      await hold(1.6); await close();
    },
    async retest() {
      await phone({ open: 'halving', traces: { halving: { stops: 0, session: { index: 10 } } } }, [{ belief: 'while-runs-first', from: 'running-total' }]);
      await app.locator('button[data-line="6"]').scrollIntoViewIfNeeded();
      await open();
      await say(1); await caption('It comes back', 'A new program that checks for the same idea.');
      await hold(2);
      await line(7, 0.4); await hold(0.4);
      await button('False', 0.35); sound('row');
      await line(9, 0.25); await type('2', 0.2); sound('row'); await away();
      await hush(1); await close();
    },
    async honest() {
      const odd = { next: 7, value: '99' };
      await phone({ open: 'running-total', traces: { 'running-total': { stops: 1, session: { index: 4, recheck: odd, stopped: { entry: odd } } } } });
      await open();
      await say(1); await caption('No guessing', 'It says <b>“I’m not sure why”</b> and shows the right row.');
      await hush(0.8); await close();
    },
    async offline() {
      await phone({ open: 'digit-sum', traces: { 'digit-sum': { stops: 0, session: { index: 4 } } } });
      await context.setOffline(true);
      await open();
      await say(1); await caption('Works with no data', 'Watch it reload with the network off.');
      await tween(0.3, { '--show': 1 }); await hold(1);
      await page.evaluate(() => { const f = document.querySelector('#app'); f.src = f.src; });
      await page.waitForTimeout(50); await snap(0.15);
      await app.locator('#snippet').waitFor(); await page.waitForTimeout(300); await ready();
      await hold(0.8);
      await line(5, 0.4); await type('47', 0.25); await away();
      await hush(0.6); await close();
    },
    async teachers() {
      await draw(`<div id="desk" class="abs"><iframe id="app" src="${url}#teachers"></iframe></div>`);
      await app.getByRole('heading', { level: 1, name: /^Five wrong ideas/ }).waitFor();
      await ready();
      await page.evaluate(() => { document.documentElement.style.setProperty('--ox', '50%'); document.documentElement.style.setProperty('--oy', '8%'); });
      await set({ '--ds': 1 });
      await open();
      await say(1); await hold(0.8); await tween(1, { '--ds': 1.17 });
      await hush(0.8); await close();
    },
    // Still pictures: the Devpost thumbnail and the preview for shared links.
    async cover() {
      for (const [file, w, h, k] of [['docs/cover.png', 1500, 1000, 1], ['public/share.png', 1200, 630, 0.72]]) {
        await page.setViewportSize({ width: w, height: h });
        await phone({ open: 'running-total', traces: { 'running-total': { stops: 1, picked: 1, session: { index: 3, recheck: { next: 5, value: '11' }, stopped: { entry: { next: 5, value: '11' } } } } } });
        await app.getByRole('button', { name: /^Watch your idea/ }).dispatchEvent('click');
        await app.getByRole('button', { name: 'Next step' }).dispatchEvent('click');
        await settle();
        await page.addStyleTag({ content: `body{width:${w}px;height:${h}px} body::after{left:${60 * k}px} #cap{left:${100 * k}px;width:${680 * k}px;height:${h}px;gap:${26 * k}px} #cap h2{font-size:${112 * k}px} #cap p{font-size:${46 * k}px} #phone{left:${w - 660 * k}px;top:${-330 * k}px}` });
        await page.evaluate(() => { document.querySelector('#cap h2').innerHTML = 'Trace trainer'; document.querySelector('#cap p').innerHTML = 'Find out <b class="pen">why</b> your Delphi trace went wrong. Then watch your idea run.'; });
        await set({ '--cap': 1, '--phone': 1, '--ps': 1.18 * k, '--tap': 0 });
        await page.screenshot({ path: file });
      }
    },
    async checked() {
      await draw(`<div class="abs" style="left:170px;top:110px;width:1600px"><h2 style="opacity:var(--a,0)">What has been checked</h2>
        <p style="margin-top:40px;font-size:48px;opacity:var(--b,0)">All six programs match <b class="pen">compiled Free Pascal</b>, step for step.</p>
        <p style="margin-top:18px;font-size:48px;opacity:var(--c,0)">Of 439 simulated slips, <b class="pen">5</b> set off a follow-up question by mistake.</p>
        <h2 style="margin-top:72px;opacity:var(--d,0)">What has not</h2>
        <p style="margin-top:30px;font-size:48px;opacity:var(--d,0)"><b class="red">No learner has tested it yet.</b> A classroom study is planned, and still needs approval.</p></div>`);
      await open();
      await say(1); await tween(0.35, { '--a': 1 }); await tween(0.35, { '--b': 1 }); await hold(1.7); await tween(0.35, { '--c': 1 });
      await hold(1.4); await tween(0.35, { '--d': 1 });
      await hush(1); await close();
    },
    async end() {
      await draw(`<div class="abs fade" style="left:170px;top:270px;width:1600px"><h2 style="font-size:108px">trace-trainer.vercel.app</h2><p style="font-size:56px;margin-top:34px">Press <b class="pen">Try an example mistake</b>. No Delphi needed.</p><p style="font-size:38px;margin-top:56px">github.com/reilisticdev/trace-trainer<br>Narrated by a computer voice (Kokoro)</p></div>`);
      await say(1);
      await tween(0.45, { '--show': 1 }); await hush(2.2);
    },
  };
  await scenes[scene]();
  await context.close();
  return { list, cues, seconds: now };
}
