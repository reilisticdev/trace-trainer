// Phone screenshots of the live app for the write-up.
//   playwright-cli open about:blank
//   playwright-cli run-code "$(sed '/^\/\//d' tests/e2e/screenshots.js)"
async outer => {
  const context = await outer.context().browser().newContext({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('https://trace-trainer.vercel.app/');
  const shot = name => page.screenshot({ path: `docs/screenshots/${name}.png` });
  const line = n => page.locator(`button[data-line="${n}"]`).click();
  const num = async v => { await page.locator('#value').fill(v); await page.getByRole('button', { name: 'Check', exact: true }).click(); };
  const bool = v => page.getByRole('button', { name: v, exact: true }).click();
  const start = async () => { await line(1); await num('10'); await line(2); await num('1'); await line(3); await num('2'); };

  await start(); await line(4); await bool('False'); await line(7); await num('10'); await line(2); await num('2'); await line(3); await num('2'); await line(4); await bool('True');
  await page.evaluate(() => document.querySelector('table').scrollIntoView({ block: 'center' }));
  await shot('1-trace-table');

  await page.evaluate(() => localStorage.clear()); await page.reload(); await start(); await line(5); await num('11'); await line(5); await num('11');
  await page.getByText('Try this short one').waitFor();
  await shot('3-follow-up');
  await bool('15');
  await shot('4-named');

  await page.evaluate(() => localStorage.removeItem('trace-trainer.progress')); await page.reload(); await page.evaluate(() => window.scrollTo(0, 0));
  await shot('5-retest-queue');

  await start(); await line(4); await bool('False'); await line(7); await num('99'); await line(7); await num('99');
  await page.getByText('not sure why').waitFor();
  await shot('2-not-sure');
  await context.close();
}
