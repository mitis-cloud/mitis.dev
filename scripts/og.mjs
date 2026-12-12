import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const template = join(here, 'og-template.html');

const varianti = [
  {
    file: 'og.png',
    a: 'Il tuo cloud,',
    b: 'più leggero.',
    s: 'Studio di consulenza cloud · mitis.dev',
  },
  {
    file: 'og-en.png',
    a: 'Your cloud,',
    b: 'only lighter.',
    s: 'Cloud consulting studio · mitis.dev',
  },
];

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error(
    'playwright non trovato: `npm i -D playwright && npx playwright install chromium`, poi rilancia `node scripts/og.mjs`',
  );
  process.exit(1);
}

const browser = await chromium.launch(
  process.env.OG_CHROMIUM ? { executablePath: process.env.OG_CHROMIUM } : {},
);
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
});

for (const v of varianti) {
  const out = join(here, '..', 'public', v.file);
  await page.goto(`file://${template}`);
  await page.evaluate((v) => {
    for (const id of ['a', 'b', 's']) document.getElementById(id).textContent = v[id];
  }, v);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out });
  console.log(`scritto ${out}`);
}

await page.setViewportSize({ width: 180, height: 180 });
await page.goto(`file://${join(here, '..', 'public', 'favicon.svg')}`);
await page.screenshot({ path: join(here, '..', 'public', 'apple-touch-icon.png'), omitBackground: true });
await browser.close();
