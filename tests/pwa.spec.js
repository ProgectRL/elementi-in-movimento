// Verifica che il sito sia installabile come app e funzioni offline.
const { test, expect } = require('@playwright/test');

test('manifest valido e icone presenti', async ({ page, request }) => {
  const res = await request.get('/manifest.webmanifest');
  expect(res.ok()).toBeTruthy();
  const m = await res.json();
  expect(m.display).toBe('standalone');
  expect(m.start_url).toBeTruthy();
  const sizes = m.icons.map((i) => i.sizes);
  expect(sizes).toContain('192x192');
  expect(sizes).toContain('512x512');
  for (const icon of m.icons) expect((await request.get('/' + icon.src)).ok()).toBeTruthy();
  expect((await request.get('/img/icone/apple-touch-icon.png')).ok()).toBeTruthy();
});

test('ogni file in cache esiste', async ({ request }) => {
  const sw = await (await request.get('/sw.js')).text();
  const files = [...sw.matchAll(/^  '([^']+)',$/gm)].map((m) => m[1]);
  expect(files.length).toBeGreaterThan(20);
  for (const f of files) expect((await request.get('/' + (f === './' ? '' : f))).ok(), f).toBeTruthy();
});

test('Chrome lo considera installabile e funziona offline', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await page.goto('/index.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  const cdp = await context.newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  expect(installabilityErrors).toEqual([]);
  // Offline: la pagina di un modulo si apre dalla cache.
  await page.reload();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto('/archimede/leva.html');
  await expect(page.locator('h1')).toHaveText('La legge della leva');
  await expect(page.locator('#readout')).toContainText('In equilibrio');
  await context.setOffline(false);
});
