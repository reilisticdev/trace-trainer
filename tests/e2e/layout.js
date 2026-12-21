// Phone and laptop layout check: no sideways scroll, and the circled cell stays visible once the
// follow-up question is answered. With `pnpm dev` running:
//   playwright-cli open about:blank
//   playwright-cli run-code "$(sed '/^\/\//d' tests/e2e/layout.js)"
async page => {
  const result = {};
  for (const [name, width, height] of [['phone', 375, 740], ['laptop', 1280, 760]]) {
    await page.setViewportSize({ width, height });
    await page.goto('http://localhost:5173/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.screenshot({ path: `.playwright-cli/${name}-start.png` });
    await page.getByRole('button', { name: 'Try an example mistake' }).click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `.playwright-cli/${name}-example.png` });
    await page.getByRole('button', { name: '15', exact: true }).click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `.playwright-cli/${name}-example-named.png` });
    await page.getByRole('button', { name: 'Start my own trace' }).click();
    await page.waitForTimeout(450);
    const line = n => page.locator(`button[data-line="${n}"]`).click();
    const num = async v => { await page.locator('#value').fill(v); await page.getByRole('button', { name: 'Check', exact: true }).click(); };
    await line(1); await num('10'); await line(2); await num('1'); await line(3); await num('2');
    await line(5); await num('11'); await line(5); await num('11');
    await page.getByRole('button', { name: '15', exact: true }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `.playwright-cli/${name}-named.png` });
    result[name] = await page.evaluate(() => {
      const cell = document.querySelector('[data-wrong] td').getBoundingClientRect();
      const hit = document.elementFromPoint(cell.left + cell.width / 2, cell.top + cell.height / 2);
      return { overflow: document.documentElement.scrollWidth - innerWidth, circledRowVisible: !!hit?.closest('[data-wrong]') };
    });
  }
  return result;
}
