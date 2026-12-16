import { expect, test, type Page } from '@playwright/test';
import { open, setHour } from './helpers';

/**
 * Screenshots the canvas over a solid magenta backdrop (the canvas itself is transparent over the
 * sky) and returns the image and the share of pixels the scene drew.
 */
async function drawn(page: Page): Promise<{ png: Buffer; share: number }> {
  await page.evaluate(() => (document.getElementById('scene')!.style.background = '#ff00ff'));
  const png = await page.locator('#scene canvas').screenshot();
  const share = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let hit = 0;
    let all = 0;
    for (let i = 0; i < d.length; i += 4 * 7, all++) {
      if (d[i]! < 230 || d[i + 1]! > 25 || d[i + 2]! < 230) hit++;
    }
    return hit / all;
  }, png.toString('base64'));
  return { png, share };
}

test('the slab loads, is drawn, and night looks different from midday', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await open(page);
  const lateRequests: string[] = [];
  page.on('request', (r) => lateRequests.push(r.url()));

  await setHour(page, 12);
  const midday = await drawn(page);
  expect(midday.share).toBeGreaterThan(0.15);

  await setHour(page, 23);
  const night = await drawn(page);
  expect(night.png.equals(midday.png)).toBe(false);
  await expect(page.getByText('night')).toBeVisible();

  expect(errors).toEqual([]);
  expect(lateRequests).toEqual([]);
});
