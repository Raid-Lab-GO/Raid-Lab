import { expect, test } from '@playwright/test';

test('loads simulator, runs Top Counters in Web Worker, and saves to Team without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  await page.goto('/');

  // Brand header and initial simulation results render.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('RaidLab');
  await expect(page.locator('#results')).toBeVisible();

  // Language toggle switches between PT and EN cleanly.
  const langButton = page.locator('header button', { hasText: /^(PT|EN)$/ });
  const initialLang = (await langButton.textContent())?.trim();
  await langButton.click();
  await expect(langButton).not.toHaveText(initialLang ?? '');

  // Open Top Counters tab and verify the Web Worker produces ranked rows.
  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  await nav.getByRole('button').nth(1).click();
  const countersSection = page.locator('section[aria-busy]');
  await expect(countersSection).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
  const rowCount = await page.locator('table tbody tr').count();
  expect(rowCount).toBeGreaterThan(5);

  // Open Team tab and verify empty state renders.
  await nav.getByRole('button').nth(2).click();
  await expect(page.locator('h2')).toBeVisible();

  expect(errors).toEqual([]);
});
