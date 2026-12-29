/** The Idea of Dennis to the bottom, and the right sock to the gloves. */
import { button, enter, expect, now, phase, state, test } from './game';
import { luckyIdea, QUICK, rightNext } from './seeds';

test('ten boxes deep: prizes double, and somebody very small comes home', async ({ page, play }) => {
  await play(luckyIdea());
  const lint = luckyIdea().runs.socks.lint;
  for (let depth = 2; depth <= 10; depth++) {
    await button(page, 'deeper').click();
    await expect.poll(async () => (await now(page)).idea?.depth).toBe(depth);
    if (depth < 10) await expect(button(page, 'keepIdea')).toContainText((500 * 2 ** (depth - 1)).toLocaleString('en-AU'));
  }
  expect((await now(page)).idea!.status).toBe('bottom');
  expect((await now(page)).lint).toBe(lint + 256_000);
  expect((await state(page)).smallDennis).toBe(true);
  await expect(page.getByRole('heading', { name: /ten boxes deep/i })).toBeVisible();
  await page.locator('main .btn-lime').click();
  await phase(page, 'shelf');
});
test('keeping the idea pays its prize once', async ({ page, play }) => {
  await play(luckyIdea());
  await button(page, 'deeper').click();
  await expect(button(page, 'keepIdea')).toContainText('1,000');
  await button(page, 'keepIdea').dblclick();
  await expect.poll(async () => (await now(page)).idea?.status).toBe('kept');
  expect((await now(page)).lint).toBe(luckyIdea().runs.socks.lint + 1000);
});
test('a sock ends it, with no prize', async ({ page, play }) => {
  await play(luckyIdea(QUICK, false));
  await button(page, 'deeper').click();
  await expect.poll(async () => (await now(page)).idea?.status).toBe('sock');
  expect((await now(page)).lint).toBe(luckyIdea().runs.socks.lint);
  await expect(button(page, 'keepIdea')).toHaveCount(0);
});

for (const motion of ['reduced', 'full'] as const) {
  test(`the right sock, the pair, the credits, and gloves (${motion} motion)`, async ({ page, play }) => {
    test.setTimeout(70_000);
    await play(rightNext({ ...QUICK, motion }));
    await button(page, 'take').click(); await phase(page, 'table');
    // The raccoon never deals in Soggy boxes, and nothing on the table may hint at what is inside.
    await expect(page.getByText(/right one|the right sock/i)).toHaveCount(0);
    await button(page, 'open').click();
    await phase(page, 'ending');
    expect((await now(page)).rightFound).toBe(true);
    await expect(page.getByRole('navigation')).toHaveCount(0);
    // Reel, silence, and it turns round. Then he talks, one press at a time.
    const pair = page.getByRole('heading', { name: /matching pair/i });
    await expect(async () => {
      if (await pair.isVisible()) return;
      const go = page.locator('.end-reply'); if (await go.isVisible()) await go.click({ timeout: 1000 }).catch(() => {});
      await expect(pair).toBeVisible({ timeout: 300 });
    }).toPass({ timeout: 40_000, intervals: [400] });
    // Closing the tab here comes back here.
    await page.reload(); await enter(page);
    await expect(pair).toBeVisible();
    await page.getByRole('button', { name: /credits/i }).click();
    if (motion === 'reduced') await page.locator('main .btn-lime').first().click();
    else { const skip = page.getByRole('button', { name: /skip/i }); await skip.click(); await page.getByRole('button', { name: /again/i }).click(); }
    await expect(page.getByText('Do you own any gloves?').first()).toBeVisible();
    await page.getByRole('button', { name: /^yes/i }).click();
    await expect.poll(async () => (await state(page)).run).toBe('gloves');
    const s = await state(page);
    expect(s.runs.gloves).toMatchObject({ phase: 'shelf', lint: 0, shelf: [] });
    expect(s.runs.socks.finished).toBe(true);
    await button(page, 'take').click(); await phase(page, 'table');
    expect((await now(page)).box!.type).toBe('soggy');
  });
}
