// Plays every snippet correctly, then as someone who holds each belief.
// Run with `pnpm test:browser phone-flow`.
async page => {
  await page.setViewportSize({ width: 375, height: 740 });
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://localhost:5173/');
  const snippets = await page.evaluate(() => fetch('/src/data/snippets.json').then(r => r.json()));
  const beliefs = await page.evaluate(() => fetch('/src/data/beliefs.json').then(r => r.json()));

  const answer = async (snippet, entry) => {
    // A tap straight after "Check" in the same place counts as a double tap, so wait as a person would.
    if (entry.next === 'end') { await page.waitForTimeout(450); return page.getByRole('button', { name: 'Program ends' }).click(); }
    await page.locator(`button[data-line="${entry.next}"]`).click();
    const column = snippet.columns.find(c => c.id === snippet.lineColumn[entry.next]);
    if (column.kind === 'boolean') return page.getByRole('button', { name: entry.value, exact: true }).click();
    await page.locator('#value').fill(entry.value);
    await page.getByRole('button', { name: 'Check' }).click();
  };
  const open = async i => {
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.locator('#snippet').selectOption(String(i));
  };

  const results = [];
  let overflow = 0;
  for (const [i, snippet] of snippets.entries()) {
    await open(i);
    for (const step of snippet.steps) await answer(snippet, step.answer);
    await page.getByText('Trace complete. No mistakes stopped you.').waitFor({ timeout: 3000 });
    overflow = Math.max(overflow, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    await page.screenshot({ path: `.playwright-cli/${snippet.id}.png`, fullPage: true });

    for (const id of snippet.beliefs) {
      const belief = beliefs.find(b => b.id === id);
      const at = snippet.steps.findIndex(s => s.predictions[id]);
      await open(i);
      for (const step of snippet.steps.slice(0, at)) await answer(snippet, step.answer);
      const wrong = snippet.steps[at].predictions[id];
      await answer(snippet, wrong);
      await page.waitForTimeout(450);
      await answer(snippet, wrong);
      await page.getByRole('button', { name: belief.probe.options[belief.probe.believer], exact: true }).click();
      const named = await page.getByText('You may be thinking').textContent({ timeout: 3000 });
      results.push(`${snippet.id} ${id}: ${named.toLowerCase().includes(belief.name.toLowerCase()) ? 'named' : 'WRONG ' + named}`);
    }
  }
  return { ok: results.length === 12 && results.every(r => r.endsWith(': named')) && overflow === 0 && errors.length === 0, snippets: snippets.length, results, overflow, errors };
}
