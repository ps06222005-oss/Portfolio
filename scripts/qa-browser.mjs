import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:4173';
const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
  stdio: ['ignore', 'inherit', 'inherit'],
});
let browser;
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(base)).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  assert(ready, 'Local production preview did not start');
  browser = await chromium.launch({ headless: true, args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const specs = [
    { name: 'desktop', viewport: { width: 1440, height: 900 } },
    { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  ];
  const results = await Promise.allSettled(specs.map(async ({ name, ...options }) => {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Do not hit GitHub during automated testing. Verify offline fallbacks.
    await context.route('https://api.github.com/**', route => route.abort());
    try {
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      await page.locator('.pj-edition-index').waitFor({ state: 'visible' });
      assert(await page.locator('.pj-edition-link').count() === 4, name + ': project index');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), name + ': horizontal overflow');
      await page.locator('[data-pj-open-case]').first().click();
      await page.locator('.pj-modal-backdrop.is-open').waitFor({ state: 'visible' });
      await page.keyboard.press('Escape');
      await page.locator('.pj-modal-backdrop.is-open').waitFor({ state: 'hidden' });
      await page.locator('.pj-header [data-pj-enter-3d]').click();
      await page.locator('body.exp-software .sw-hud').waitFor({ state: 'visible', timeout: 20000 });
      await page.locator('[data-sw-station="data"]').click();
      assert(await page.locator('[data-sw-station="data"]').evaluate(el => el.classList.contains('is-active')), name + ': station selection');
      await page.locator('[data-sw-exit]').click();
      await page.locator('body.exp-journal .pj-edition-cover').waitFor({ state: 'visible' });
      assert.deepEqual(errors, [], name + ': uncaught page errors');
      console.log(name + ': journal, modal, 3D entry, station selection and exit passed');
    } finally { await context.close(); }
  }));
  for (const result of results) if (result.status === 'rejected') console.error(result.reason);
  assert(results.every(result => result.status === 'fulfilled'), 'One or more independent sessions failed');
} finally {
  await browser?.close();
  server.kill();
}
