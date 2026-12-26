// Accessibility rules in every screen state, and one whole trace with the keyboard only.
// Run with `pnpm test:browser a11y`.
async page => {
  await page.setViewportSize({ width: 375, height: 740 });
  // Colours are measured once things have settled, not halfway through fading in.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://localhost:5173/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const snippets = await page.evaluate(() => fetch('/src/data/snippets.json').then(r => r.json()));

  const violations = {};
  const axe = async state => {
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
    const found = await page.evaluate(() => window.axe.run(document).then(r => r.violations.map(v => `${v.id} (${v.impact}) x${v.nodes.length}`)));
    violations[state] = found;
  };

  let lostFocus = 0;
  let hidden = 0;
  const tabTo = async matches => {
    for (let i = 0; i < 80; i++) {
      if (await page.evaluate(matches.fn, matches.arg)) {
        const covered = await page.evaluate(() => {
          const el = document.activeElement, r = el.getBoundingClientRect();
          const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return !(top && (el === top || el.contains(top)));
        });
        if (covered) hidden++;
        return;
      }
      await page.keyboard.press(i < 40 ? 'Tab' : 'Shift+Tab');
    }
    throw new Error('keyboard cannot reach ' + matches.arg);
  };
  const line = n => ({ fn: a => document.activeElement?.dataset.line === a, arg: String(n) });
  const button = text => ({ fn: a => document.activeElement?.tagName === 'BUTTON' && document.activeElement.textContent.trim() === a, arg: text });

  await axe('start');
  const snippet = snippets[0];
  for (const step of snippet.steps) {
    const { next, value } = step.answer;
    if (next === 'end') await tabTo(button('Program ends'));
    else await tabTo(line(next));
    await page.keyboard.press('Enter');
    if (next !== 'end') {
      if (value === 'True' || value === 'False') {
        await tabTo(button(value));
        await page.keyboard.press('Enter');
      } else {
        await page.keyboard.type(value);
        await page.keyboard.press('Enter');
      }
    }
    if (await page.evaluate(() => document.activeElement === document.body)) lostFocus++;
  }
  await page.getByText('Trace complete').waitFor();
  await axe('complete');
  await page.goto('http://localhost:5173/#teachers');
  await page.getByRole('heading', { level: 1, name: /^Five wrong ideas/ }).waitFor();
  await axe('teachers');
  const teachersFocus = await page.evaluate(() => document.activeElement?.tagName);
  if (teachersFocus !== 'H1') lostFocus++;
  await page.goto('http://localhost:5173/#idea-copy-end-position');
  await page.getByRole('heading', { level: 1, name: /^Example mistake/ }).waitFor();
  await axe('one idea');
  if (await page.evaluate(() => document.activeElement?.tagName) !== 'H1') lostFocus++;
  await page.goto('http://localhost:5173/#teachers');
  await page.getByRole('link', { name: 'Back to the app' }).click();
  await page.locator('#snippet').waitFor();
  if (await page.evaluate(() => document.activeElement?.id) !== 'snippet') lostFocus++;

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Try an example mistake' }).click(); await axe('example');
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: '15', exact: true }).click(); await axe('example answered');
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: 'Watch that idea run beside Delphi' }).click(); await axe('runs agree');
  await page.getByRole('button', { name: 'Next step' }).click(); await axe('runs split');
  await page.getByRole('button', { name: 'To the end' }).click(); await axe('runs over');
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: 'Finish watching' }).click();
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: 'Start my own trace' }).click();
  const click = n => page.locator(`button[data-line="${n}"]`).click();
  const num = async v => { await page.locator('#value').fill(v); await page.getByRole('button', { name: 'Check' }).click(); };
  await click(1); await axe('typing');
  await num('10'); await click(2); await num('1'); await click(3); await num('2');
  await click(5); await num('11'); await axe('check again');
  await click(5); await num('11'); await axe('follow-up question');
  // Looking at the teacher page must not lose an open question.
  await page.getByRole('link', { name: /^For teachers/ }).click();
  await page.getByRole('heading', { level: 1, name: /^Five wrong ideas/ }).waitFor();
  await page.goBack();
  await page.getByRole('button', { name: '15', exact: true }).click(); await axe('follow-up answered');
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: /continue/ }).click();
  await click(7); await num('99'); await click(7); await num('99'); await axe('not sure');
  return { ok: Object.values(violations).flat().length === 0 && lostFocus === 0 && hidden === 0, violations, keyboardSteps: snippet.steps.length, lostFocus, hiddenFocus: hidden };
}
