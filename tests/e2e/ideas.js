// Every idea has a link that plays it as an example, from the wrong answer to both runs, and leaves the learner's trace alone.
// Run with `pnpm test:browser ideas`.
async page => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('http://localhost:5173/');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('trace-trainer.progress', JSON.stringify({ open: 'spare-sweets', traces: { 'spare-sweets': { stops: 1, session: { index: 2 } } } })); });
  await page.reload();
  await page.locator('#snippet').waitFor();
  const kept = () => page.evaluate(() => ['progress', 'retests', 'named', 'finished'].map(k => localStorage.getItem('trace-trainer.' + k)).join('|'));
  const before = await kept();
  const beliefs = await page.evaluate(() => fetch('/src/data/beliefs.json').then(r => r.json()));
  const shown = {};
  for (const { id, name, probe } of beliefs) {
    await page.goto('http://localhost:5173/#teachers');
    await page.locator(`a[href="#idea-${id}"]`).click();
    await page.getByText('Example: a learner gave this wrong answer twice.').waitFor();
    const circled = await page.locator('[data-wrong]').count();
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await page.screenshot({ path: `.playwright-cli/idea-${id}.png` });
    await page.waitForTimeout(450);
    await page.locator('[data-panel]').getByRole('button', { name: probe.options[probe.believer], exact: true }).click();
    const said = await page.getByText(name).count();
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: 'Watch that idea run beside Delphi' }).click();
    await page.getByRole('button', { name: 'Next step' }).click();
    const split = await page.getByText('The runs split here').count();
    await page.waitForTimeout(450);
    shown[id] = circled === 1 && !wide && said > 0 && split === 1;
  }
  const untouched = (await kept()) === before;
  await page.goto('http://localhost:5173/#idea-copy-end-position');
  await page.reload();
  await page.getByRole('button', { name: 'ANGE', exact: true }).click();
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: 'Start my own trace' }).click();
  await page.locator('[data-snippet="2"][aria-current]').waitFor();
  const backWhereLeft = await page.locator('table', { hasText: 'Your trace table' }).locator('tbody tr').count();
  await page.goto('http://localhost:5173/#idea-nothing');
  const unknownIsTheApp = await page.getByRole('navigation', { name: 'Snippets' }).count();
  return { ok: Object.values(shown).every(Boolean) && Object.keys(shown).length === 5 && untouched && backWhereLeft === 2 && unknownIsTheApp === 1 && errors.length === 0, shown, untouched, backWhereLeft, unknownIsTheApp, errors };
}
