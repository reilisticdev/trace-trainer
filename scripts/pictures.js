// Takes every picture in the write-up, on Devpost and in the PDF, from a local production build:
//   pnpm build && pnpm preview
//   playwright-cli open about:blank
//   playwright-cli run-code "$(sed '/^\/\//d' scripts/pictures.js)"
async outer => {
  const url = 'http://localhost:4173/';
  const browser = outer.context().browser();
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(url);
  const pictures = {};
  const shot = async name => { await page.waitForTimeout(450); pictures[name] = (await page.screenshot({ path: `docs/screenshots/${name}.png` })).toString('base64'); };
  // A taller window shows the program and the table together; the picture is still 740 px of it.
  const tall = async (name, y) => { await page.setViewportSize({ width: 375, height: 1240 }); await page.waitForTimeout(450); pictures[name] = (await page.screenshot({ path: `docs/screenshots/${name}.png`, clip: { x: 0, y, width: 375, height: 740 } })).toString('base64'); await page.setViewportSize({ width: 375, height: 740 }); };
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const line = n => page.locator(`button[data-line="${n}"]`).click();
  const num = async v => { await page.locator('#value').fill(v); await button('Check').click(); };
  const start = async () => { await line(1); await num('10'); await line(2); await num('1'); await line(3); await num('2'); };

  await start();
  await tall('1-trace-table', 100);

  await line(5); await num('11'); await line(5); await num('11');
  await page.getByText('Try this short one').waitFor();
  await shot('3-follow-up');
  await button('15').click();
  await shot('4-named');
  await button('Watch your idea run beside Delphi').click();
  await button('Next step').click();
  await shot('6-two-runs');

  // The app offers the retest on "Dividing down", where lines 7 to 9 test the same idea.
  await page.locator('[data-snippet="5"]').click();
  await line(1); await num('20'); await line(2); await num('0');
  for (const [value, steps] of [['6', '1'], ['2', '2']]) { await line(3); await button('True').click(); await line(4); await num(value); await line(5); await num(steps); }
  await line(3); await button('False').click(); await line(6); await num('2'); await line(7); await button('False').click(); await line(9); await num('2');
  await page.getByText('Retest passed').waitFor();
  await shot('5-retest-passed');

  await page.evaluate(() => localStorage.clear()); await page.reload();
  await start(); await line(4); await button('False').click(); await line(7); await num('99'); await line(7); await num('99');
  await page.getByText('not sure why').waitFor();
  await shot('2-not-sure');
  await context.close();

  // Laptop pictures.
  const wide = await browser.newContext({ viewport: { width: 1290, height: 700 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const laptop = await wide.newPage();
  await laptop.goto(url);
  const wrong = { next: 5, value: '11' };
  await laptop.evaluate(w => localStorage.setItem('trace-trainer.progress', JSON.stringify({ open: 'running-total', traces: { 'running-total': { stops: 1, picked: 1, session: { index: 3, recheck: w, stopped: { entry: w } } } } })), wrong);
  await laptop.reload();
  await laptop.getByRole('button', { name: /^Watch your idea/ }).click();
  await laptop.getByRole('button', { name: 'Next step' }).click();
  await laptop.waitForTimeout(450);
  await laptop.screenshot({ path: 'docs/devpost-images/4-two-runs.png', clip: { x: 0, y: 72, width: 882, height: 490 } });
  await laptop.goto(`${url}#teachers`);
  await laptop.setViewportSize({ width: 1024, height: 1160 });
  await laptop.getByRole('heading', { level: 1, name: /^Five wrong ideas/ }).waitFor();
  // The whole page, down to the last card.
  const end = await laptop.evaluate(() => Math.ceil(Math.max(...[...document.querySelectorAll('main h2')].map(h => h.closest('section, article, li, div').getBoundingClientRect().bottom)) + scrollY));
  await laptop.screenshot({ path: 'docs/devpost-images/5-for-teachers.png', fullPage: true, clip: { x: 0, y: 72, width: 1024, height: end - 60 } });
  await wide.close();

  // Devpost shows pictures at full column width, so phone pictures go two to a sheet.
  const sheets = await browser.newContext({ viewport: { width: 1500, height: 1280 } });
  const sheet = await sheets.newPage();
  for (const [name, left, right] of [['1-trace-and-question', '1-trace-table', '3-follow-up'], ['2-named-and-retest', '4-named', '5-retest-passed'], ['3-not-sure', null, '2-not-sure']]) {
    const phone = p => `<img src="data:image/png;base64,${pictures[p]}">`;
    await sheet.setContent(`<style>body{margin:0;height:1280px;background:#edf1f8;display:flex;justify-content:center;align-items:center;gap:84px}img{width:600px;border:3px solid #9aa7ba}</style>${left ? phone(left) : ''}${phone(right)}`);
    await sheet.waitForTimeout(200);
    await sheet.screenshot({ path: `docs/devpost-images/${name}.png` });
  }
  await sheets.close();
}
