import { test } from '@playwright/test';
import type { Action } from '../../src/sim/actions';
import { grow } from '../sim/player';
import { centre, open } from './helpers';

// Every kind of building, placed by the scripted player around a free start tile.
const { moves } = grow(
  1,
  ['hut', 'woodcutter', 'quarry', 'dock', 'farm', 'camp', 'storehouse', 'hut', 'woodcutter'],
  ['0,0'],
);
// And two explorations, so the slab has grown.
moves.push({ type: 'explore', x: 4, y: 0 }, { type: 'explore', x: 0, y: -4 });

// `npm run shots`: phone and desktop, midday and night, into screenshots/.
const sizes = {
  phone: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};
const times = { midday: 12.5, night: 23 };

for (const [size, options] of Object.entries(sizes)) {
  test.describe(size, () => {
    test.use(options);
    for (const [time, hour] of Object.entries(times)) {
      test(time, async ({ page }) => {
        await open(page, hour);
        // A few buildings, and the start tile's sheet open, so they can be checked by eye.
        await page.evaluate((list) => {
          const { act } = window as unknown as { act: (a: Action) => void };
          for (const move of list) act(move);
        }, moves);
        const c = centre(page);
        if (size === 'phone') await page.touchscreen.tap(c.x, c.y);
        else await page.mouse.click(c.x, c.y);
        await page.waitForSelector('[data-tile]');
        await page.screenshot({ path: `screenshots/${size}-${time}.png` });
      });
    }
  });
}

test.describe('phone', () => {
  test.use(sizes.phone);
  test('away report', async ({ page }) => {
    await open(page, 12, false);
    await page.evaluate((list) => {
      const { act } = window as unknown as { act: (a: Action) => void };
      for (const move of list) act(move);
    }, moves);
    await page.goto('about:blank');
    await page.clock.setSystemTime(Date.now() + 3 * 60 * 60 * 1000 + 17 * 60 * 1000);
    await page.goto('/');
    await page.waitForSelector('[role=dialog]');
    await page.screenshot({ path: 'screenshots/phone-away.png' });
  });
});
