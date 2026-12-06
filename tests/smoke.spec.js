// Test di fumo: ogni pagina si apre senza errori JavaScript e i controlli rispondono.
const { test, expect } = require('@playwright/test');

const pages = [
  'index.html', 'timeline.html', 'fonti.html',
  'euclide/postulati.html', 'euclide/pitagora.html', 'euclide/mcd.html', 'euclide/primi.html',
  'archimede/leva.html', 'archimede/galleggiamento.html', 'archimede/corona.html', 'archimede/pi-greco.html',
  'archimede/parabola.html', 'archimede/spirale.html', 'archimede/sfera-cilindro.html', 'archimede/arenario.html',
  'archimede/vite.html',
];

for (const path of pages) {
  test(`${path} si apre senza errori`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/' + path);
    await expect(page.locator('h1')).toBeVisible();
    // Se la pagina ha il riproduttore passo per passo, lo portiamo fino alla fine.
    const next = page.getByRole('button', { name: 'Passo successivo' });
    if (await next.count()) {
      for (let i = 0; i < 20 && (await next.isEnabled()); i++) await next.click();
      await expect(page.locator('.caption')).not.toBeEmpty();
    }
    expect(errors).toEqual([]);
  });
}

test('algoritmo di Euclide: MCD(42, 30) = 6', async ({ page }) => {
  await page.goto('/euclide/mcd.html');
  const next = page.getByRole('button', { name: 'Passo successivo' });
  while (await next.isEnabled()) await next.click();
  await expect(page.locator('#readout')).toContainText('MCD = 6');
});

test('pi greco: con 96 lati compaiono i limiti di Archimede', async ({ page }) => {
  await page.goto('/archimede/pi-greco.html');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Raddoppia i lati' }).click();
  await expect(page.locator('#no')).toHaveText('96');
  await expect(page.locator('#readout')).toContainText('3 + 10/71');
});

test('leva: 6 × 2 e 2 × 6 sono in equilibrio', async ({ page }) => {
  await page.goto('/archimede/leva.html');
  await expect(page.locator('#readout')).toContainText('In equilibrio');
});

test('corona: con il 30% di argento trabocca più acqua', async ({ page }) => {
  await page.goto('/archimede/corona.html');
  await page.getByRole('button', { name: 'Immergi' }).click();
  await expect(page.locator('#readout')).toContainText('contiene argento', { timeout: 5000 });
});

test('Arenario: 10^20 è una miriade di unità del terzo ordine', async ({ page }) => {
  await page.goto('/archimede/arenario.html');
  await expect(page.locator('#nome')).toContainText('una miriade di unità del terzo ordine');
});

test('sfera e cilindro: le fette si sommano sempre a 1', async ({ page }) => {
  await page.goto('/archimede/sfera-cilindro.html');
  await page.locator('#h').fill('-70');
  await expect(page.locator('#slices')).toContainText('0,51 + 0,49 = 1,00');
});
