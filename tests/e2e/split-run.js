// Steps through every wrong idea beside Delphi: both markers stay in view, and the end shows what each run prints.
// Run with `pnpm test:browser split-run`.
async outer => {
  const errors = [];
  const hidden = [];
  const apart = []; // steps where the two lines cannot both fit above the panel
  const wrong = [];
  let runs = 0;
  let steps = 0;
  // One window for each screen size, side by side.
  await Promise.all([[320, 568], [375, 740], [1366, 768]].map(async ([width, height]) => {
  const context = await outer.context().browser().newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://localhost:5173/');
  const snippets = await page.evaluate(() => fetch('/src/data/snippets.json').then(r => r.json()));
  const beliefs = await page.evaluate(() => fetch('/src/data/beliefs.json').then(r => r.json()));
  const button = name => page.getByRole('button', { name, exact: true });
    for (const snippet of snippets) for (const id of snippet.beliefs) {
      const { probe } = beliefs.find(b => b.id === id);
      const index = snippet.steps.findIndex(s => s.predictions[id]);
      const entry = snippet.steps[index].predictions[id];
      await page.evaluate(p => { localStorage.clear(); localStorage.setItem('trace-trainer.progress', JSON.stringify(p)); },
        { open: snippet.id, traces: { [snippet.id]: { stops: 1, picked: probe.believer, session: { index, recheck: entry, stopped: { entry } } } } });
      await page.reload();
      await button('Watch your idea run beside Delphi').click();
      const look = async () => {
        // Two lines further apart than the space above the panel cannot both show. The panel then still names both.
        const out = await page.evaluate(() => [...document.querySelectorAll('[data-mark]')].filter((m, i, all) => {
          const spots = all.map(x => x.closest('li').getBoundingClientRect());
          const panel = document.querySelector('[data-panel]');
          const room = getComputedStyle(panel).position === 'fixed' ? panel.getBoundingClientRect().top - 16 : innerHeight;
          if (Math.max(...spots.map(s => s.bottom)) - Math.min(...spots.map(s => s.top)) > room) { window.apart = true; return false; }
          const r = m.getBoundingClientRect();
          return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== m;
        }).map(m => m.textContent));
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (await page.evaluate(() => { const a = window.apart; window.apart = false; return a; })) apart.push(`${width} ${snippet.id} ${id}`);
        if (out.length || wide > 0) hidden.push(`${width} ${snippet.id} ${id} step ${steps}: ${out} ${wide}`);
      };
      await look();
      // Quick taps must all count: stepping is not guarded against double taps.
      for (let n = 0; n < 40 && (await button('Next step').count()); n++) { await button('Next step').click(); steps++; await look(); }
      const shown = await page.locator('[data-panel] dd').filter({ hasText: 'Printed:' }).allInnerTexts();
      const { shown: idea, ends } = snippet.wouldPrint[id];
      const want = [idea.join(', ') || 'nothing', snippet.prints.join(', ')].map(t => `Printed: ${t}`);
      if (shown.map(t => t.replace(/\s+/g, ' ').trim()).join('|') !== want.join('|')) wrong.push(`${snippet.id} ${id}: ${shown} not ${want}`);
      if (!ends && !(await page.getByText('The idea never does.').count())) wrong.push(`${snippet.id} ${id}: does not say it never ends`);
      // A double tap on the last step must not skip the ending, and focus must never be lost.
      await button('Back').click();
      await page.waitForTimeout(450);
      const spot = await button('Next step').boundingBox();
      // Someone who keeps on tapping the same spot must not skip it either. Sent inside the page, so a busy computer cannot stretch the gaps.
      await page.evaluate(async ([x, y]) => {
        for (let tap = 0; tap < 5; tap++) {
          document.elementFromPoint(x, y).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }));
          await new Promise(r => setTimeout(r, 150));
        }
      }, [spot.x + spot.width / 2, spot.y + spot.height / 2]);
      if (!(await button('Finish watching').count())) wrong.push(`${snippet.id} ${id}: a double tap skipped the ending`);
      await page.waitForTimeout(450);
      while (await button('Back').isEnabled()) await button('Back').click();
      const atStart = await page.evaluate(() => document.activeElement?.textContent);
      await button('To the end').click();
      const atEnd = await page.evaluate(() => document.activeElement?.textContent);
      if (atStart !== 'Next step' || atEnd !== 'Finish watching') wrong.push(`${snippet.id} ${id}: focus on ${atStart}, then ${atEnd}`);
      await button('Back').click();
      await button('Next step').click();
      await page.waitForTimeout(450);
      await button('Finish watching').click();
      if (!(await page.getByText('You may be thinking').count())) wrong.push(`${snippet.id} ${id}: it did not go back`);
      runs++;
    }
  await context.close();
  }));
  return { ok: runs === 36 && hidden.length + wrong.length + errors.length === 0, runs, steps, apart, hidden, wrong, errors };
}
