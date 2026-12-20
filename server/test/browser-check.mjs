// UI test against the same Express routes, using temporary test fixtures.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createApp } from '../src/app.js';
import { memoryRepository } from './memoryRepository.js';
import { sampleApplications } from '../src/services/sampleApplications.js';

const repository = memoryRepository();
for (const application of sampleApplications()) await repository.create(application);
const server = createApp({ repository, databaseReady: () => false }).listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));

let browser;
try {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://127.0.0.1:' + server.address().port);
  await page.getByText('BlueOrbit Labs', { exact: true }).first().waitFor();
  assert.equal(await page.locator('tbody tr').count(), 6);

  await page.getByRole('button', { name: 'Add application', exact: true }).click();
  await page.getByRole('dialog').waitFor();
  await page.getByLabel('Company', { exact: true }).fill('Browser Test Co');
  await page.getByLabel('Job role', { exact: true }).fill('QA intern');
  await page.getByRole('dialog').getByRole('button', { name: 'Add application', exact: true }).click();
  await page.getByText('Browser Test Co', { exact: true }).waitFor();
  assert.equal(await page.locator('tbody tr').count(), 7);

  await page.getByRole('textbox', { name: 'Search applications' }).fill('Browser Test Co');
  assert.equal(await page.locator('tbody tr').count(), 1);
  await page.getByRole('button', { name: 'Edit Browser Test Co' }).click();
  await page.getByLabel('Status', { exact: true }).selectOption('Interview');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.locator('tbody').getByText('Interview', { exact: true }).waitFor();

  await page.getByLabel('Filter by status').selectOption('Rejected');
  await page.getByText('No matching applications').waitFor();
  await page.getByLabel('Filter by status').selectOption('All');
  await page.getByRole('button', { name: 'Delete Browser Test Co' }).click();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  assert.equal(await page.locator('tbody tr').count(), 1);

  await page.getByRole('button', { name: 'Delete Browser Test Co' }).click();
  await page.getByRole('button', { name: 'Delete application', exact: true }).click();
  await page.getByText('No matching applications').waitFor();
  await page.getByRole('button', { name: 'Clear search' }).click();
  assert.equal(await page.locator('tbody tr').count(), 6);

  await page.getByRole('button', { name: 'Follow-ups', exact: false }).first().click();
  await page.getByRole('heading', { name: 'Scheduled follow-ups' }).waitFor();
  assert.equal(await page.locator('tbody tr').count(), 4);
  await page.getByRole('button', { name: 'Overview', exact: true }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log('UI checks passed: dashboard, create, search, edit, filter, cancel deletion, confirm deletion, follow-up navigation, mobile width; no uncaught browser errors.');
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
