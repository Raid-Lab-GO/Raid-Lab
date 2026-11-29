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

  await page.goto('/pt/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.locator('header a[href="/pt/raids"]').click();
  await expect(page).toHaveURL(/\/pt\/raids/);

  await expect(page.getByRole('heading', { level: 1 })).toContainText('RaidLab');
  await expect(page.locator('#results')).toBeVisible();

  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  await nav.getByRole('button').nth(1).click();
  const countersSection = page.locator('section[aria-busy]');
  await expect(countersSection).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
  expect(await page.locator('table tbody tr').count()).toBeGreaterThan(5);

  await page.locator('header button', { hasText: 'PT' }).click();
  await expect(page).toHaveURL(/\/en\/raids/);
  await expect(page.locator('#results')).toBeVisible();

  expect(errors).toEqual([]);
});

test('renders Pokédex, species page, Moves, Type Chart, and Tools without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  // Pokédex index & static Zero-JS species page.
  await page.goto('/pt/dex/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pokédex');

  await page.goto('/pt/dex/rayquaza_mega/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Rayquaza');
  await expect(page.locator('a[href*="/pt/raids#s="]').first()).toBeVisible();

  // Moves catalog with official pt-BR names.
  await page.goto('/pt/moves/');
  await expect(page.locator('table tbody tr').count()).resolves.toBeGreaterThan(100);

  // Interactive Type Chart.
  await page.goto('/pt/types/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tabela de Tipos');

  // Tools workbench: PvP Rank -> Search Strings -> Power-Up.
  await page.goto('/pt/tools/');
  await expect(page.getByText('Rank PvP').first()).toBeVisible();
  await page.getByRole('button', { name: 'Strings de Busca' }).click();
  await expect(page.locator('code')).toContainText('3*&sombroso');
  await page.getByRole('button', { name: 'Custo de Nível' }).click();
  await expect(page.getByText('225.000')).toBeVisible();

  expect(errors).toEqual([]);
});
