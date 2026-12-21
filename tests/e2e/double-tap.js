// A double tap must count once. With `pnpm dev` running:
//   playwright-cli open about:blank
//   playwright-cli run-code "$(sed '/^\/\//d' tests/e2e/double-tap.js)"
async page => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('http://localhost:5173/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('button[data-line="1"]').click();
  await page.locator('#value').fill('10');
  await page.getByRole('button', { name: 'Check', exact: true }).dblclick();
  const afterCorrect = await page.getByText('Try that step again').count();
  await page.waitForTimeout(450);
  await page.getByRole('button', { name: 'Program ends' }).dblclick();
  const rechecks = await page.getByText('Try that step again').count();
  const stopped = await page.getByRole('button', { name: /continue/ }).count();
  return { expected: { afterCorrect: 0, rechecks: 1, stopped: 0 }, afterCorrect, rechecks, stopped };
}
