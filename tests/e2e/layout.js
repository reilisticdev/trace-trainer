// No sideways scroll, and the circled row stays visible above the panel, on three phones and a laptop.
// Run with `pnpm test:browser layout`.
async page => {
  const result = {};
  for (const [name, width, height] of [['old phone', 320, 568], ['small phone', 360, 640], ['phone', 375, 740], ['laptop', 1280, 760]]) {
    const states = {};
    const look = () => page.evaluate(() => {
      const cell = document.querySelector('[data-wrong] td').getBoundingClientRect();
      const hit = document.elementFromPoint(cell.left + cell.width / 2, cell.top + cell.height / 2);
      return { overflow: document.documentElement.scrollWidth - innerWidth, circledRowVisible: !!hit?.closest('[data-wrong]') };
    });
    await page.setViewportSize({ width, height });
    await page.goto('http://localhost:5173/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.screenshot({ path: `.playwright-cli/${name.replace(' ', '-')}-start.png` });
    await page.getByRole('button', { name: 'Try an example mistake' }).click();
    await page.waitForTimeout(450);
    states.example = await look();
    await page.screenshot({ path: `.playwright-cli/${name.replace(' ', '-')}-example.png` });
    await page.getByRole('button', { name: '15', exact: true }).click();
    await page.waitForTimeout(450);
    states.exampleNamed = await look();
    await page.screenshot({ path: `.playwright-cli/${name.replace(' ', '-')}-example-named.png` });
    await page.getByRole('button', { name: 'Start my own trace' }).click();
    await page.waitForTimeout(450);
    const line = n => page.locator(`button[data-line="${n}"]`).click();
    const num = async v => { await page.locator('#value').fill(v); await page.getByRole('button', { name: 'Check', exact: true }).click(); };
    await line(1); await num('10'); await line(2); await num('1'); await line(3); await num('2');
    await line(5); await num('11'); await line(5); await num('11');
    await page.getByRole('button', { name: '15', exact: true }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `.playwright-cli/${name.replace(' ', '-')}-named.png` });
    states.named = await look();
    result[name] = states;
  }
  const ok = Object.values(result).flatMap(s => Object.values(s)).every(r => r.overflow === 0 && r.circledRowVisible);
  return { ok, ...result };
}
