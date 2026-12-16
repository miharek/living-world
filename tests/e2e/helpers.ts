import type { Page } from '@playwright/test';

/** Sets the debug time slider and waits until a new frame has been drawn. */
export async function setHour(page: Page, hour: number): Promise<void> {
  const canvas = page.locator('#scene canvas');
  const before = Number(await canvas.getAttribute('data-frames'));
  const slider = page.getByLabel('Time of day');
  await slider.fill(String(hour));
  await slider.blur();
  await page.waitForFunction(
    (n) => Number(document.querySelector('#scene canvas')?.getAttribute('data-frames')) > n,
    before,
  );
}

/** Opens the game on a fixed seed and waits for its first frame. */
export async function open(page: Page): Promise<void> {
  await page.goto('/?seed=1');
  await page.waitForSelector('#scene canvas[data-frames]');
}
