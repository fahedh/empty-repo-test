import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const fileAddress = pathToFileURL(resolve('index.html')).href;

test('first-page-opens: home and file show the heading and labelled button', async ({ page }) => {
  for (const address of ['/', fileAddress]) {
    await page.goto(address);
    await expect(page).toHaveTitle('A little kindness');
    await expect(page.getByRole('heading', { level: 1, name: 'A little kindness', exact: true })).toBeVisible();
    const button = page.getByRole('button', { name: 'Show a kind quote', exact: true });
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
    await expect(button).toHaveAttribute('type', 'button');
    // Confirm that the relative stylesheet also loads when opened as a file.
    await expect(button).toHaveCSS('background-color', 'rgb(41, 79, 64)');
  }
});

test('first-page-keyboard: Tab focuses the button and Enter and Space activate it', async ({ page }) => {
  for (const address of ['/', fileAddress]) {
    await page.goto(address);
    const button = page.getByRole('button', { name: 'Show a kind quote', exact: true });
    const originalContent = await page.locator('main').innerHTML();

    // This observer belongs only to the test; the page has no click behavior.
    await button.evaluate((element) => {
      window.testActivations = [];
      element.addEventListener('click', (event) => {
        window.testActivations.push({ trusted: event.isTrusted, detail: event.detail });
      });
    });

    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS('outline-style', 'solid');
    await expect(button).toHaveCSS('outline-width', '3px');
    await expect(button).toHaveCSS('outline-offset', '5px');
    await expect(button).toHaveCSS('outline-color', 'rgb(166, 75, 24)');

    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.testActivations)).toEqual([{ trusted: true, detail: 0 }]);

    await page.keyboard.down('Space');
    expect(await page.evaluate(() => window.testActivations)).toHaveLength(1);
    await page.keyboard.up('Space');
    expect(await page.evaluate(() => window.testActivations)).toEqual([
      { trusted: true, detail: 0 },
      { trusted: true, detail: 0 },
    ]);
    await expect(button).toBeFocused();
    expect(await page.locator('main').innerHTML()).toBe(originalContent);
    expect(page.url()).toBe(address === '/' ? 'http://127.0.0.1:8001/' : fileAddress);
  }
});

test('first-page-screens: phone and desktop fit without horizontal scrolling', async ({ page }) => {
  for (const address of ['/', fileAddress]) {
    for (const viewport of [
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(address);
      await page.keyboard.press('Tab');

      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
      }));
      expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
      expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);

      for (const element of [page.getByRole('heading'), page.getByRole('button')]) {
        await expect(element).toBeVisible();
        await expect(element).toBeInViewport({ ratio: 1 });
        const bounds = await element.boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
      }
      // The focus ring extends eight pixels beyond the button's border.
      const buttonBounds = await page.getByRole('button').boundingBox();
      expect(buttonBounds.x).toBeGreaterThanOrEqual(8);
      expect(buttonBounds.x + buttonBounds.width + 8).toBeLessThanOrEqual(viewport.width);
    }
  }
});
