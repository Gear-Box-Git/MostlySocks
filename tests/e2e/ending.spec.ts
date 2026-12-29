/** The Idea of Dennis to the bottom, and the right sock to the gloves. */
import { button, enter, expect, now, phase, pressTill, state, takeBox, test } from './game';
import { luckyIdea, QUICK, rightNext } from './seeds';
import { GLOVE_GIFT } from '../../src/core';

test('ten boxes deep: prizes double, and somebody very small comes home', async ({ page, play }) => {
  await play(luckyIdea());
  const lint = luckyIdea().runs.socks.lint;
  for (let depth = 2; depth <= 10; depth++) {
    await pressTill(button(page, 'deeper'), async () => (await now(page)).idea?.depth === depth);
    if (depth < 10) await expect(button(page, 'keepIdea')).toContainText((500 * 2 ** (depth - 1)).toLocaleString('en-AU'));
  }
  expect((await now(page)).idea!.status).toBe('bottom');
  expect((await now(page)).lint).toBe(lint + 256_000);
  expect((await state(page)).smallDennis).toBe(true);
  await expect(page.getByRole('heading', { name: /ten boxes deep/i })).toBeVisible();
  await pressTill(page.locator('main .btn-lime'), async () => (await now(page)).phase === 'shelf');
});
test('keeping the idea pays its prize once', async ({ page, play }) => {
  await play(luckyIdea());
  await pressTill(button(page, 'deeper'), async () => (await now(page)).idea?.depth === 2);
  await expect(button(page, 'keepIdea')).toContainText('1,000');
  await expect(async () => { if ((await now(page)).idea?.status !== 'kept') await button(page, 'keepIdea').dblclick({ timeout: 1000 }); expect((await now(page)).idea?.status).toBe('kept'); }).toPass();
  expect((await now(page)).lint).toBe(luckyIdea().runs.socks.lint + 1000);
});
test('a sock ends it, with no prize', async ({ page, play }) => {
  await play(luckyIdea(QUICK, false));
  await pressTill(button(page, 'deeper'), async () => (await now(page)).idea?.status === 'sock');
  expect((await now(page)).lint).toBe(luckyIdea().runs.socks.lint);
  await expect(button(page, 'keepIdea')).toHaveCount(0);
});

test('one long press of Enter goes one deeper and no further', async ({ page, play }) => {
  await play(luckyIdea());
  await expect(button(page, 'keepIdea')).toBeFocused();
  await page.waitForTimeout(800); await button(page, 'deeper').focus();
  for (let i = 0; i < 30; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(40); } // one long press
  await page.keyboard.up('Enter');
  expect((await now(page)).idea).toMatchObject({ depth: 2, status: 'choosing' });
  await expect(button(page, 'keepIdea')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await now(page)).idea?.status).toBe('kept');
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
    await pressTill(page.getByRole('button', { name: /^yes/i }), async () => (await state(page)).run === 'gloves');
    const s = await state(page);
    expect(s.runs.gloves).toMatchObject({ phase: 'shelf', lint: GLOVE_GIFT, shelf: [] });
    expect(s.runs.socks.finished).toBe(true);
    await takeBox(page, /soggy/i); await phase(page, 'table');
    expect((await now(page)).box!.type).toBe('soggy');
  });
}
