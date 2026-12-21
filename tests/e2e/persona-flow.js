// Plays each persona's written trace on the real screen up to its first wrong entry. Simulated, not
// user testing. Run `pnpm replay` first, then with `pnpm dev` running:
//   playwright-cli open about:blank
//   playwright-cli run-code "$(sed '/^\/\//d' tests/e2e/persona-flow.js)"
async page => {
  await page.setViewportSize({ width: 375, height: 740 });
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://localhost:5173/');
  const get = path => page.evaluate(p => fetch(p).then(r => r.text()), path);
  const snippets = JSON.parse(await get('/src/data/snippets.json'));
  const beliefs = JSON.parse(await get('/src/data/beliefs.json'));
  const expected = (await get('/tests/personas/verdicts.txt')).trim().split('\n');

  const seen = [];
  for (const file of ['average', 'rushing', 'typo-prone', 'unmodelled']) {
    const persona = JSON.parse(await get(`/tests/personas/${file}.json?raw-fetch`).then(t => t.startsWith('export') ? get(`/tests/personas/${file}.json`) : t));
    for (const [i, snippet] of snippets.entries()) {
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await page.locator('#snippet').selectOption(String(i));
      const enter = async row => {
        if (row === 'end') return page.getByRole('button', { name: 'Program ends' }).click();
        const [line, ...rest] = row.split(' ');
        const value = rest.join(' ');
        await page.locator(`button[data-line="${line}"]`).click();
        const column = snippet.columns.find(c => c.id === snippet.lineColumn[line]);
        if (column.kind === 'boolean') return page.getByRole('button', { name: value, exact: true }).click();
        await page.locator('#value').fill(value);
        await page.getByRole('button', { name: 'Check', exact: true }).click();
      };
      for (const row of persona.traces[snippet.id]) {
        if (await page.getByText('Trace complete').count()) break;
        await enter(row);
        if (!(await page.getByText('Try that step again.').count())) continue;
        await page.waitForTimeout(450);
        await enter(row);
        let belief = 'not sure';
        const probe = page.locator('pre');
        if (await probe.count()) {
          const code = await probe.textContent();
          belief = beliefs.find(b => b.probe.code.join('\n') === code).id;
        }
        seen.push([persona.name, snippet.id, belief].join('|'));
        break;
      }
    }
  }
  const missing = expected.filter(v => !seen.includes(v));
  const extra = seen.filter(v => !expected.includes(v));
  return { stops: seen.length, expected: expected.length, missing, extra, errors };
}
