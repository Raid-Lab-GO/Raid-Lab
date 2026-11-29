import { expect, test } from '@playwright/test';

test('preserves legacy #s= simulation links when redirecting from root', async ({ page }) => {
  await page.goto('/#s=eyJ3ZWF0aGVyIjoiY2xvdWR5In0');
  await expect(page).toHaveURL(/\/(pt|en)\/raids#s=eyJ3ZWF0aGVyIjoiY2xvdWR5In0/);
  await expect(page.locator('#results')).toBeVisible();
});

test('renders Home Hub and runs Raid Simulator + Top Counters Web Worker without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  // Home Hub renders statically in PT-BR and links to /pt/raids.
  await page.goto('/pt/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.locator('header a[href="/pt/raids"]').click();
  await expect(page).toHaveURL(/\/pt\/raids/);

  // Raid Simulator island mounts and renders DPS results.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('RaidLab');
  await expect(page.locator('#results')).toBeVisible();

  // Open Top Counters tab and verify the Web Worker produces ranked rows.
  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  await nav.getByRole('button').nth(1).click();
  const countersSection = page.locator('section[aria-busy]');
  await expect(countersSection).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
  const rowCount = await page.locator('table tbody tr').count();
  expect(rowCount).toBeGreaterThan(5);

  // Language toggle switches to /en/raids cleanly.
  await page.locator('header button', { hasText: 'PT' }).click();
  await expect(page).toHaveURL(/\/en\/raids/);
  await expect(page.locator('#results')).toBeVisible();

  expect(errors).toEqual([]);
});
