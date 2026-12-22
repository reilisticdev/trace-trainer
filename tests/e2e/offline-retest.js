// Loads once, cuts the network, then confirms a belief and checks the retest queue.
// Run with `pnpm test:browser offline-retest`.
async page => {
  await page.setViewportSize({ width: 375, height: 740 });
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://localhost:4173/');
  await page.evaluate(() => localStorage.clear());
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.context().setOffline(true);
  await page.reload();
  const loadedOffline = await page.locator('#snippet').isVisible();
  const fontOffline = await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px "Atkinson Hyperlegible"')));

  const line = n => page.locator(`button[data-line="${n}"]`).click();
  const num = async v => { await page.locator('#value').fill(v); await page.getByRole('button', { name: 'Check' }).click(); };
  await line(1); await num('10'); await line(2); await num('1'); await line(3); await num('2');
  await line(5); await num('11'); await line(5); await num('11');
  await page.getByRole('button', { name: '15', exact: true }).click();
  await page.reload();
  const queuedAfterReload = await page.getByText('To check again').textContent();

  // The reload keeps the trace, stopped where it was.
  const rowsAfterReload = await page.locator('table', { hasText: 'Your trace table' }).locator('tbody tr').count();
  const answerKept = await page.getByText('You may be thinking').count();
  await page.getByRole('button', { name: /continue/ }).click();
  const stillQueued = await page.getByText('To check again').count();
  await page.locator('[data-snippet="5"]').click();
  await line(1); await num('20'); await line(2); await num('0');
  await line(3); await page.getByRole('button', { name: 'True', exact: true }).click();
  for (const [l, v] of [[4, '6'], [5, '1']]) { await line(l); await num(v); }
  await line(3); await page.getByRole('button', { name: 'True', exact: true }).click();
  for (const [l, v] of [[4, '2'], [5, '2']]) { await line(l); await num(v); }
  await line(3); await page.getByRole('button', { name: 'False', exact: true }).click();
  await line(6); await num('2');
  const beforeCatch = await page.getByText('To check again').count();
  await line(7); await page.getByRole('button', { name: 'False', exact: true }).click();
  const passedMessage = await page.getByText('Retest passed.').count();
  const afterCatch = await page.getByText('To check again').count();

  // The same idea shows up again straight after: it is queued again, and no longer called passed.
  await line(8); await num('0'); await line(8); await num('0');
  await page.getByRole('button', { name: '15', exact: true }).click();
  const queuedAgain = await page.getByText('To check again').count();
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: /continue/ }).click();
  await page.waitForTimeout(450);
  const after = await page.locator('[data-panel]').innerText();
  if (!after.includes('Trace complete')) await page.getByRole('button', { name: 'Program ends' }).click({ timeout: 3000 }).catch(() => errors.push(after));
  await page.getByText('Trace complete').waitFor();
  const falsePass = await page.getByText('Retest passed.').count();

  // Giving the believer's answer and then picking the right option is not a pass either, on this row or the next.
  await page.waitForTimeout(450);
  await page.evaluate(() => {
    localStorage.setItem('trace-trainer.progress', JSON.stringify({ open: 'halving', traces: { halving: { stops: 0, session: { index: 10 } } } }));
    localStorage.setItem('trace-trainer.retests', JSON.stringify([{ belief: 'while-runs-first', from: 'running-total' }]));
  });
  await page.reload();
  await line(8); await num('0'); await line(8); await num('0');
  await page.getByRole('button', { name: '10', exact: true }).click();
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: /continue/ }).click();
  await page.waitForTimeout(450);
  await line(9); await num('2');
  const passedAfterMiss = await page.getByText('Retest passed.').count();
  const keptAfterMiss = await page.getByText('To check again').count();
  const goesElsewhere = await page.evaluate(() => JSON.parse(localStorage.getItem('trace-trainer.retests'))[0]?.from);
  await page.context().setOffline(false);
  return { ok: passedAfterMiss === 0 && keptAfterMiss === 1 && goesElsewhere === 'halving' && queuedAgain === 1 && falsePass === 0 && loadedOffline && fontOffline && rowsAfterReload === 4 && answerKept === 1 && stillQueued === 1 && beforeCatch === 1 && afterCatch === 0 && passedMessage === 1 && errors.length === 0, passedAfterMiss, keptAfterMiss, goesElsewhere, queuedAgain, falsePass, passedMessage, answerKept, loadedOffline, fontOffline, queuedAfterReload, rowsAfterReload, stillQueued, beforeCatch, afterCatch, errors };
}
