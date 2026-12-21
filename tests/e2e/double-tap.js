// A double tap must count as one answer.
// Run with `pnpm test:browser double-tap`.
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
  return { ok: afterCorrect === 0 && rechecks === 1 && stopped === 0, afterCorrect, rechecks, stopped };
}
