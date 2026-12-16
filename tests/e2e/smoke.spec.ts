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

/** The middle of the screen, where the start tile sits when the game opens. */
function centre(page: Page) {
  const size = page.viewportSize()!;
  return { x: size.width / 2, y: size.height / 2 };
}

const selected = (page: Page) => page.locator('[aria-live]');

test('a click selects a tile, a drag pans instead, and the wheel zooms', async ({ page }) => {
  await open(page);
  const c = centre(page);
  await page.mouse.click(c.x, c.y);
  await expect(selected(page)).toHaveText('Grass (0, 0)');

  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.move(c.x - 200, c.y, { steps: 8 });
  await page.mouse.up();
  await expect(selected(page)).toHaveText('Grass (0, 0)');
  await page.mouse.click(c.x, c.y);
  await expect(selected(page)).not.toHaveText(/\(0, 0\)/);

  const canvas = page.locator('#scene canvas');
  await setHour(page, 12);
  const before = await canvas.screenshot();
  await page.mouse.wheel(0, -400);
  await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('a tap selects the start tile', async ({ page }) => {
    await open(page);
    const c = centre(page);
    await page.touchscreen.tap(c.x, c.y);
    await expect(selected(page)).toHaveText('Grass (0, 0)');
  });

  test('a pinch zooms and does not select', async ({ page }) => {
    await open(page);
    const canvas = page.locator('#scene canvas');
    const before = await canvas.screenshot();
    const c = centre(page);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', spread: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          type === 'touchEnd'
            ? []
            : [
                { x: c.x - spread, y: c.y, id: 1 },
                { x: c.x + spread, y: c.y, id: 2 },
              ],
      });
    await touch('touchStart', 40);
    for (const spread of [60, 80, 100, 120]) await touch('touchMove', spread);
    await touch('touchEnd', 0);
    await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false);
    await expect(selected(page)).toHaveText('Tap a tile to select it');
  });
});
