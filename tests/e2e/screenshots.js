// Phone screenshots of the live app for the write-up.
//   playwright-cli open about:blank
//   playwright-cli run-code "$(sed '/^\/\//d' tests/e2e/screenshots.js)"
async outer => {
  const context = await outer.context().browser().newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('https://trace-trainer.vercel.app/');
  const shot = name => page.screenshot({ path: `docs/screenshots/${name}.png` });
  // A taller window shows the whole program or panel; the picture is still 740 px of it.
  const tall = async (name, y) => { await page.setViewportSize({ width: 375, height: 1240 }); await page.waitForTimeout(500); await page.screenshot({ path: `docs/screenshots/${name}.png`, clip: { x: 0, y, width: 375, height: 740 } }); await page.setViewportSize({ width: 375, height: 740 }); };
  const line = n => page.locator(`button[data-line="${n}"]`).click();
  const num = async v => { await page.locator('#value').fill(v); await page.getByRole('button', { name: 'Check', exact: true }).click(); };
  const bool = v => page.getByRole('button', { name: v, exact: true }).click();
  const start = async () => { await line(1); await num('10'); await line(2); await num('1'); await line(3); await num('2'); };

  await start();
  await tall('1-trace-table', 236);

  await page.evaluate(() => localStorage.clear()); await page.reload(); await start(); await line(5); await num('11'); await line(5); await num('11');
  await page.getByText('Try this short one').waitFor();
  await shot('3-follow-up');
  await bool('15');
  await tall('4-named', 500);

  // The app offers the retest on "Dividing down", where line 7 needs the same idea.
  await page.locator('[data-snippet="5"]').click();
  await line(1); await num('20'); await line(2); await num('0');
  for (const [value, steps] of [['6', '1'], ['2', '2']]) { await line(3); await bool('True'); await line(4); await num(value); await line(5); await num(steps); }
  await line(3); await bool('False'); await line(6); await num('2'); await line(7); await bool('False');
  await page.getByText('Retest passed').waitFor();
  await tall('5-retest-passed', 500);

  await page.evaluate(() => localStorage.clear()); await page.reload();
  await start(); await line(4); await bool('False'); await line(7); await num('99'); await line(7); await num('99');
  await page.getByText('not sure why').waitFor();
  await shot('2-not-sure');
  await context.close();
}
