// Production check against a deployed URL. Run with `pnpm test:live` (scripts/live.ts fills in the data).
async page => {
  const url = '__URL__';
  const snippets = __SNIPPETS__;
  const errors = [];
  const failed = [];
  const context = page.context();
  let off = false;
  const setOffline = v => { off = v; return context.setOffline(v); };
  context.on('requestfailed', r => failed.push(`${r.url().split('/').pop()} ${r.failure()?.errorText} ${off ? 'while offline' : 'WHILE ONLINE'}`));
  context.on('response', r => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));

  const answer = async (snippet, entry) => {
    if (entry.next === 'end') { await page.waitForTimeout(450); return page.getByRole('button', { name: 'Program ends' }).click(); }
    await page.locator(`button[data-line="${entry.next}"]`).click();
    const column = snippet.columns.find(c => c.id === snippet.lineColumn[entry.next]);
    if (column.kind === 'boolean') return page.getByRole('button', { name: entry.value, exact: true }).click();
    await page.locator('#value').fill(entry.value);
    await page.getByRole('button', { name: 'Check', exact: true }).click();
  };

  const report = {};
  for (const [name, size] of [['mobile', { width: 375, height: 740 }], ['desktop', { width: 1280, height: 800 }]].filter(([view]) => view === '__VIEW__')) {
    await page.setViewportSize(size);
    await setOffline(false);
    await page.goto(url);
    await page.evaluate(() => localStorage.clear());
    const worker = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(r => r.active.state), new Promise((_, fail) => setTimeout(() => fail(new Error('The offline worker did not install in 20 s')), 20000))]));
    const manifest = await page.evaluate(async () => {
      const m = await (await fetch(document.querySelector('link[rel=manifest]').href)).json();
      const icons = await Promise.all(m.icons.map(i => fetch(i.src).then(r => r.status)));
      return { name: m.name, icons };
    });
    await setOffline(true);
    await page.reload();
    const offline = await page.locator('#snippet').isVisible();
    const font = await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px "Atkinson Hyperlegible"')));

    // Still offline: every snippet, start to finish.
    let completed = 0;
    let overflow = 0;
    let lostFocus = 0;
    for (const [i, snippet] of snippets.entries()) {
      await page.locator(`[data-snippet=\"${i}\"]`).click();
      for (const step of snippet.steps) {
        await answer(snippet, step.answer);
        if (await page.evaluate(() => document.activeElement === document.body)) lostFocus++;
      }
      await page.getByText('Trace complete. No mistakes stopped you.').waitFor({ timeout: 3000 });
      completed++;
      overflow = Math.max(overflow, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    }

    // The example mistake, start to finish, must leave no trace of itself. Still offline.
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByRole('button', { name: 'Try an example mistake' }).click();
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: '15', exact: true }).click();
    const example = await page.getByText('You may be thinking').textContent();
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: 'Watch that idea run beside Delphi' }).click();
    await page.getByRole('button', { name: 'Next step' }).click();
    const split = await page.getByText('The runs split here').count();
    await page.getByRole('button', { name: 'To the end' }).click();
    const prints = (await page.locator('[data-panel] dd').filter({ hasText: 'Printed:' }).allInnerTexts()).join(' | ');
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: 'Finish watching' }).click();
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: 'Start my own trace' }).click();
    const exampleLeftNothing = (await page.getByText('To check again').count()) === 0 && (await page.getByText('Your first row will appear here').count()) === 1;

    // The page for teachers, still offline.
    await page.getByRole('link', { name: /^For teachers/ }).click();
    await page.getByRole('heading', { level: 1, name: /^Five wrong ideas/ }).waitFor();
    const teachers = await page.getByRole('heading', { level: 2 }).count();
    await page.getByRole('link', { name: 'Back to the app' }).click();

    // A reload keeps the open snippet and its rows.
    await page.locator('[data-snippet="1"]').click();
    for (const step of snippets[1].steps.slice(0, 5)) await answer(snippets[1], step.answer);
    await page.reload();
    const kept = `${await page.locator('[data-snippet][aria-current]').getAttribute('data-snippet')}:${await page.locator('tbody tr').count()}`;

    // Damaged storage must not break the page.
    await page.evaluate(() => { localStorage.setItem('trace-trainer.progress', '{"open":7,"traces":{"running-total":{"session":{"index":999}}}}'); localStorage.setItem('trace-trainer.retests', '[null]'); });
    await page.reload();
    const survivesDamage = await page.getByText('Your first row will appear here').isVisible();

    // Mistake, follow-up question, then the retest on another snippet. Still offline.
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    const first = snippets[0];
    const at = first.steps.findIndex(s => s.predictions['while-runs-first']);
    for (const step of first.steps.slice(0, at)) await answer(first, step.answer);
    const wrong = first.steps[at].predictions['while-runs-first'];
    await answer(first, wrong);
    await page.waitForTimeout(450);
    await answer(first, wrong);
    await page.getByRole('button', { name: '15', exact: true }).click();
    const named = await page.getByText('You may be thinking').textContent();
    await page.waitForTimeout(450);
  await page.getByRole('button', { name: /continue/ }).click();
    for (const step of first.steps.slice(at + 1)) await answer(first, step.answer);
    const offered = await page.getByRole('button', { name: /^Retest:/ }).textContent();
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: /^Retest:/ }).click();
    const second = snippets[Number(await page.locator('[data-snippet][aria-current]').getAttribute('data-snippet'))];
    // A pass comes only at the last step that could show the idea.
    const catches = second.steps.findLastIndex(s => s.predictions['while-runs-first']);
    for (const step of second.steps.slice(0, catches)) await answer(second, step.answer);
    const early = await page.getByText('Retest passed.').count();
    await answer(second, second.steps[catches].answer);
    const cleared = early === 0 && (await page.getByText('To check again').count()) === 0;

    // The link in the story opens the exam's mistake as an example.
    await page.evaluate(() => { location.hash = '#idea-copy-end-position'; });
    const linked = await page.getByText('The learner wrote ET.').waitFor({ timeout: 5000 }).then(() => 1, () => 0);
    await page.evaluate(() => { location.hash = ''; });
    await page.locator('[data-snippet][aria-current]').waitFor();

    report[name] = { worker, manifest, offline, font, completed, overflow, lostFocus, example, split, prints, teachers, exampleLeftNothing, kept, survivesDamage, named, offered, cleared, linked };
  }
  await setOffline(false);
  // Chrome drops its own spare request for the icons when the page reloads. They are checked above.
  const unexpected = failed.filter(f => !/^icon-\d+\.png net::ERR_ABORTED/.test(f));
  const ok = errors.length === 0 && unexpected.length === 0 && Object.values(report).every(r =>
    r.manifest.icons.every(s => s === 200) && r.offline && r.font && r.completed === snippets.length && r.overflow === 0 && r.lostFocus === 0 &&
    r.example && r.split === 1 && r.prints === 'Printed: 11, 13, 19 | Printed: 10, 12, 18' && r.teachers === 6 && r.exampleLeftNothing && r.kept === '1:5' && r.survivesDamage && r.named && r.offered && r.cleared && r.linked);
  return { ok, ...report, errors, unexpected };
}
