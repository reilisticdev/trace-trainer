// The answer panel: a wrong tap can be undone, an empty answer is refused, and nothing is cut off at 200% text.
// Run with `pnpm test:browser answer-panel`.
async page => {
  const result = { cutOff: [] };
  const button = name => page.getByRole('button', { name, exact: true });
  const line = n => page.locator(`button[data-line="${n}"]`).click();
  const settle = () => page.waitForTimeout(450);
  // Anything in the panel or its buttons that sticks out past its box or the screen.
  const look = async state => {
    const out = await page.evaluate(() => {
      const panel = document.querySelector('[data-panel]');
      const bad = [...panel.querySelectorAll('button, p, pre, label, input')].filter(e => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1 || (e.tagName !== 'INPUT' && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'));
      });
      // A one-word label must stay on one line.
      for (const b of panel.querySelectorAll('button')) {
        if (/^(True|False|Check)$/.test(b.textContent)) {
          const text = document.createRange(); text.selectNodeContents(b);
          if (text.getClientRects().length > 1) bad.push(b);
        }
      }
      if (panel.scrollWidth > panel.clientWidth) bad.push(panel);
      if (document.documentElement.scrollWidth > innerWidth) bad.push(document.documentElement);
      return bad.map(e => e.tagName + ' ' + e.textContent.slice(0, 30));
    });
    result.cutOff.push(...out.map(o => `${state}: ${o}`));
    await page.screenshot({ path: `.playwright-cli/panel-${state.replace(/ /g, '-')}.png` });
  };
  const start = async (width, height, big, progress) => {
    await page.setViewportSize({ width, height });
    await page.goto('http://localhost:5173/');
    await page.evaluate(p => { localStorage.clear(); if (p) localStorage.setItem('trace-trainer.progress', JSON.stringify(p)); }, progress);
    await page.reload();
    if (big) await page.addStyleTag({ content: 'html { font-size: 32px }' });
  };

  // A wrong tap: "Program ends" comes back, by the button or by tapping the line again.
  await start(375, 740, false, { open: 'running-total', traces: { 'running-total': { stops: 0, session: { index: 2 } } } });
  await line(3); await settle();
  await button('Change line').click(); await settle();
  result.undoneByButton = await button('Program ends').count();
  result.focusKept = await page.evaluate(() => document.activeElement?.getAttribute('data-line'));
  await line(3); await settle(); await line(3); await settle();
  result.undoneByLine = await button('Program ends').count();

  await start(375, 740, false);
  // An empty answer, or only spaces, is refused with the browser's own message.
  await line(1);
  const refused = async v => {
    await page.locator('#value').fill(v);
    await button('Check').click(); await settle();
    return page.evaluate(() => document.querySelector('#value:invalid')?.validationMessage.length > 0);
  };
  result.emptyRefused = await refused('');
  result.spacesRefused = await refused('   ');
  result.wordRefused = await refused('ten');
  // A decimal is a real wrong idea about DIV, so it is taken as an answer.
  result.decimalTaken = !(await refused('47.2'));

  // The example goes on to the two runs even when the right answer is tried.
  await start(375, 740, false);
  await button('Try an example mistake').click(); await settle();
  await button('10').click(); await settle();
  await button('Watch that idea run beside Delphi').click(); await settle();
  await button('Next step').click();
  result.exampleRuns = await page.getByText('The runs split here').count();

  // Very large text on a small phone: the comparison keeps its words whole and opens at the top.
  await start(360, 740, true, { open: 'running-total', traces: { 'running-total': { stops: 1, picked: 1, session: { index: 3, recheck: { next: 5, value: '11' }, stopped: { entry: { next: 5, value: '11' } } } } } });
  await button('Watch your idea run beside Delphi').click(); await settle();
  await look('360 comparison');
  result.tallestLine = await page.evaluate(() => Math.round(Math.max(...[...document.querySelectorAll('.margin-line li')].map(l => l.offsetHeight / parseFloat(getComputedStyle(l).lineHeight)))));
  result.panelAtTop = await page.evaluate(() => document.querySelector('[data-panel]').scrollTop === 0);
  await button('Next step').click();
  // Stopped on this very row, so it must not say "a later row".
  result.laterRow = await page.getByText('stopped on a later row').count();
  await button('To the end').click(); await settle(); await button('Finish watching').click(); await settle();
  result.mainAfterWatching = await page.evaluate(() => [...document.querySelectorAll('[data-panel] button')].filter(b => getComputedStyle(b).backgroundColor === 'rgb(29, 78, 216)').map(b => b.textContent).join('|'));

  for (const [width, height] of [[320, 568], [375, 740]]) {
    const size = `${width}`;
    await start(width, height, false);
    await look(`${size} normal start`);
    await start(width, height, true);
    await look(`${size} start`);
    await line(1); await look(`${size} typing`);
    await page.locator('#value').fill('9'.repeat(24)); await button('Check').click(); await settle();
    await look(`${size} long answer`);
    await line(1); await page.locator('#value').fill('10'); await button('Check').click(); await settle();
    await look(`${size} next line`);
    await start(width, height, true, { open: 'running-total', traces: { 'running-total': { stops: 1, session: { index: 3, recheck: { next: 5, value: '11' }, stopped: { entry: { next: 5, value: '11' } } } } } });
    await look(`${size} question`);
    await button('15').click(); await settle();
    await look(`${size} named`);
    await button('Watch your idea run beside Delphi').click(); await settle();
    await button('Next step').click(); await look(`${size} split`);
    await button('To the end').click(); await look(`${size} runs over`);
    await start(width, height, true, { open: 'running-total', traces: { 'running-total': { stops: 1, session: { index: 3 } } } });
    await line(4); await look(`${size} true or false`);
    await page.evaluate(() => localStorage.setItem('trace-trainer.retests', JSON.stringify([{ belief: 'while-runs-first', from: 'running-total' }])));
    await page.evaluate(() => localStorage.setItem('trace-trainer.progress', JSON.stringify({ open: 'running-total', traces: { 'running-total': { stops: 1, session: { index: 23 } } } })));
    await page.reload();
    await page.addStyleTag({ content: 'html { font-size: 32px }' });
    await look(`${size} complete`);
    await button('Show a summary for my teacher').click(); await look(`${size} summary`);
    if (await page.evaluate(() => document.activeElement?.id) !== 'summary') result.cutOff.push(`${size} summary: focus lost`);
  }
  const ok = result.tallestLine <= 6 && result.panelAtTop && result.laterRow === 0 && result.mainAfterWatching === 'Fill in the right row and continue' && result.undoneByButton === 1 && result.undoneByLine === 1 && result.focusKept === '3' && result.emptyRefused && result.spacesRefused && result.wordRefused && result.decimalTaken && result.exampleRuns === 1 && result.cutOff.length === 0;
  return { ok, ...result };
}
