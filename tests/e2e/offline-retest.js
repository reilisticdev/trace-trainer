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
  // Too early to call it passed: the next line can still show the idea.
  const tooEarly = await page.getByText('Retest passed.').count();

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

  // Right all the way past the last line that can show it: now it is a pass.
  await page.waitForTimeout(450);
  await page.evaluate(() => {
    localStorage.setItem('trace-trainer.progress', JSON.stringify({ open: 'halving', traces: { halving: { stops: 0, session: { index: 10 } } } }));
    localStorage.setItem('trace-trainer.retests', JSON.stringify([{ belief: 'while-runs-first', from: 'running-total' }]));
  });
  await page.reload();
  await line(7); await page.getByRole('button', { name: 'False', exact: true }).click();
  await line(9); await num('2');
  const passedMessage = await page.getByText('Retest passed.').count();
  const afterPass = await page.getByText('To check again').count();

  // Giving it once and then correcting it is not.
  await page.waitForTimeout(450);
  await page.evaluate(() => {
    localStorage.setItem('trace-trainer.progress', JSON.stringify({ open: 'halving', traces: { halving: { stops: 0, session: { index: 10 } } } }));
    localStorage.setItem('trace-trainer.retests', JSON.stringify([{ belief: 'while-runs-first', from: 'running-total' }]));
  });
  await page.reload();
  await line(8); await num('0');
  await line(7); await page.getByRole('button', { name: 'False', exact: true }).click();
  await line(9); await num('2');
  const passedAfterFix = await page.getByText('Retest passed.').count();
  const keptAfterFix = await page.getByText('To check again').count();

  // Nor when the idea's answer came second, or could also have been a slip, so that nothing was named.
  const quietly = async (open, index, from, belief, play) => {
    await page.waitForTimeout(450);
    await page.evaluate(([o, i, f, b]) => {
      localStorage.setItem('trace-trainer.progress', JSON.stringify({ open: o, traces: { [o]: { stops: 0, session: { index: i } } } }));
      localStorage.setItem('trace-trainer.retests', JSON.stringify([{ belief: b, from: f }]));
    }, [open, index, from, belief]);
    await page.reload();
    await play();
    return await page.getByText('Retest passed.').count() === 0 && await page.getByText('To check again').count() === 1;
  };
  const go = async () => { await page.waitForTimeout(450); await page.getByRole('button', { name: /continue/ }).click(); await page.waitForTimeout(450); };
  const cameSecond = await quietly('halving', 10, 'running-total', 'while-runs-first', async () => {
    await line(8); await num('6'); await line(8); await num('0'); await go(); await line(9); await num('2');
  });
  const maybeSlip = await quietly('digit-sum', 4, 'halving', 'div-mod-swapped', async () => {
    await line(5); await num('2'); await line(5); await num('47');
    for (const [cond, sum, left] of [['True', '9', '4'], ['True', '13', '0']]) {
      await line(3); await page.getByRole('button', { name: cond, exact: true }).click(); await line(4); await num(sum); await line(5); await num(left);
    }
  });

  // The retest badge starts a finished snippet again, instead of showing its old ending.
  await page.evaluate(() => {
    localStorage.setItem('trace-trainer.progress', JSON.stringify({ open: 'running-total', traces: { halving: { stops: 0, session: { index: 13 } } } }));
    localStorage.setItem('trace-trainer.retests', JSON.stringify([{ belief: 'while-runs-first', from: 'running-total' }]));
  });
  await page.reload();
  const finishedBefore = await page.locator('[data-snippet="5"]').innerText();
  await page.locator('[data-snippet="5"]').click();
  const startsAgain = await page.getByText('Start here').count();
  await page.context().setOffline(false);
  return { ok: cameSecond && maybeSlip && passedAfterFix === 0 && keptAfterFix === 1 && startsAgain === 1 && passedAfterMiss === 0 && keptAfterMiss === 1 && goesElsewhere === 'halving' && queuedAgain === 1 && falsePass === 0 && loadedOffline && fontOffline && rowsAfterReload === 4 && answerKept === 1 && stillQueued === 1 && beforeCatch === 1 && tooEarly === 0 && afterPass === 0 && passedMessage === 1 && errors.length === 0, cameSecond, maybeSlip, passedAfterFix, keptAfterFix, startsAgain, finishedBefore, passedAfterMiss, keptAfterMiss, goesElsewhere, queuedAgain, falsePass, passedMessage, answerKept, loadedOffline, fontOffline, queuedAfterReload, rowsAfterReload, stillQueued, beforeCatch, tooEarly, afterPass, errors };
}
