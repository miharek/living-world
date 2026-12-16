import { test } from '@playwright/test';
import { open, setHour } from './helpers';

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
        await open(page);
        await setHour(page, hour);
        await page.screenshot({ path: `screenshots/${size}-${time}.png` });
      });
    }
  });
}
