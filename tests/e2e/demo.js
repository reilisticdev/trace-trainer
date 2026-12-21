// Records a silent, captioned walkthrough of the live app into demo/raw.webm.
//   playwright-cli open about:blank
//   playwright-cli run-code "$(sed '/^\/\//d' tests/e2e/demo.js)"
//   ffmpeg -y -i demo/raw.webm -c:v libx264 -pix_fmt yuv420p -crf 22 -movflags +faststart demo/trace-trainer-demo.mp4
async outer => {
  const url = 'https://trace-trainer.vercel.app/';
  const size = { width: 1280, height: 720 };
  const context = await outer.context().browser().newContext({ viewport: size, recordVideo: { dir: 'demo/frames', size }, bypassCSP: true }); // only so the recording can draw captions
  const page = await context.newPage();
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;width:1280px;height:720px;overflow:hidden;background:#eef2f8;color:#14213d;font-family:'Segoe UI',system-ui,sans-serif}
    #side{position:absolute;left:80px;top:0;width:640px;height:720px;display:flex;flex-direction:column;justify-content:center}
    #side h2{font-size:42px;line-height:1.2;margin:0 0 20px}
    #side p{font-size:26px;line-height:1.45;margin:0}
    #phone{position:absolute;right:110px;top:10px;width:375px;height:684px;border:8px solid #14213d;border-radius:34px;overflow:hidden;background:#fff}
    #app{width:375px;height:684px;border:0}
    #net{position:absolute;left:80px;bottom:56px;font-size:24px;font-weight:700;padding:10px 20px;border-radius:8px;background:#b3121d;color:#fff;display:none}
    #card{position:absolute;inset:0;background:#14213d;color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 120px;z-index:2}
    #card h1{font-size:56px;line-height:1.2;margin:0 0 28px}
    #card p{font-size:30px;line-height:1.5;margin:0;max-width:950px}
    code{font-family:Consolas,monospace;background:rgba(127,140,170,.25);padding:0 8px}
  </style><div id="side"><h2></h2><p></p></div><div id="net">Network off</div><div id="phone"><iframe id="app" src="${url}"></iframe></div><div id="card"><h1></h1><p></p></div>`);
  const app = page.frameLocator('#app');
  const wait = ms => page.waitForTimeout(ms);
  const card = async (title, text, ms) => {
    await page.evaluate(([t, p]) => { const c = document.querySelector('#card'); c.style.display = 'flex'; c.querySelector('h1').innerHTML = t; c.querySelector('p').innerHTML = p; }, [title, text]);
    await wait(ms);
    await page.evaluate(() => { document.querySelector('#card').style.display = 'none'; });
  };
  const caption = (title, text) => page.evaluate(([t, p]) => { document.querySelector('#side h2').innerHTML = t; document.querySelector('#side p').innerHTML = p; }, [title, text]);
  let pace = 700;
  const line = async n => { await app.locator(`button[data-line="${n}"]`).click(); await wait(pace); };
  const num = async v => { await app.locator('#value').pressSequentially(v, { delay: pace / 6 }); await wait(pace / 2); await app.getByRole('button', { name: 'Check', exact: true }).click(); await wait(pace); };
  const bool = async v => { await app.getByRole('button', { name: v, exact: true }).click(); await wait(pace); };
  const end = async () => { await app.getByRole('button', { name: 'Program ends' }).click(); await wait(pace); };

  await card('Trace trainer', 'Find out <em>why</em> your Delphi trace went wrong.<br>For South African matric IT learners.', 4500);
  await card('The problem', 'A learner who reads <code>copy(sDate,4,5)</code> as "characters 4 to 5" holds one wrong idea. The November 2024 DBE IT Paper 2 offered exactly that line as a wrong option.<br><br>A tick or a cross does not say which idea was wrong.', 10000);

  await caption('Trace it like the exam', 'Tap the line that runs next, then type what it changes. The trace table builds as you go.');
  await wait(2000);
  await line(1); await num('10'); await line(2); await num('1'); await line(3); await num('2');
  await caption('A wrong entry', 'This learner thinks a while loop runs once before it checks, so goes straight to line 5.');
  await wait(2500);
  await line(5); await num('11');
  await caption('Check it once', 'A typing slip gets a second chance. The app does not say which part is wrong.');
  await wait(3000);
  await line(5); await num('11');
  await caption('A three-line question', 'The same answer twice, and it fits one belief. A short question tests that belief.');
  await wait(4500);
  await bool('15');
  await caption('Named, with the reason', 'Only now does the app name the mix-up. It will come back on another snippet.');
  await wait(5000);
  await app.getByRole('button', { name: /continue/ }).click();

  await caption('Finishing the trace', 'The rest of the table, sped up.');
  pace = 90;
  await line(4); await bool('False'); await line(7); await num('10'); await line(2); await num('2'); await line(3); await num('2');
  await line(4); await bool('True'); await line(5); await num('12'); await line(6); await num('3'); await line(4); await bool('False'); await line(7); await num('12');
  await line(2); await num('3'); await line(3); await num('2'); await line(4); await bool('True'); await line(5); await num('15'); await line(6); await num('3');
  await line(4); await bool('True'); await line(5); await num('18'); await line(6); await num('4'); await line(4); await bool('False'); await line(7); await num('18'); await end();
  pace = 500;
  await caption('Retest', 'The next snippet is chosen to check the same idea again.');
  await wait(2500);
  await app.getByRole('button', { name: /^Retest:/ }).click();
  await wait(3000);

  await context.setOffline(true);
  await page.evaluate(() => { document.querySelector('#net').style.display = 'block'; });
  await caption('Works offline', 'The network is now off. Reloading the app.');
  await wait(2000);
  await page.evaluate(() => { const f = document.querySelector('#app'); f.src = f.src; });
  await app.locator('#snippet').waitFor();
  await wait(1500);
  await caption('Works offline', 'It loads from the phone and keeps checking answers. No server, account or AI model is needed.');
  await app.locator('#snippet').selectOption('1');
  await wait(1000);
  await line(1); await num('472'); await line(2); await num('0'); await line(3); await bool('True');
  await wait(2000);

  await card('What we know, and what we do not', 'Six snippets, five beliefs, checked against Free Pascal and by simulation.<br>No learner has tested it yet. A classroom study is planned.<br><br>trace-trainer.vercel.app', 7000);
  const video = page.video();
  await context.close();
  await video.saveAs('demo/raw.webm');
  await video.delete();
}
