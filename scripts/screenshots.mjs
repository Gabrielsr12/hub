// Tira um print da página inicial de cada projeto que tem site no ar
// e salva em assets/shots/<id>.jpg. Roda no GitHub Actions
// (.github/workflows/screenshots.yml), mas também funciona localmente:
//   npm i --no-save playwright && npx playwright install chromium
//   node scripts/screenshots.mjs
import { chromium } from 'playwright';
import { readFile, readdir, unlink, mkdir } from 'node:fs/promises';

const OUT = 'assets/shots';
const data = JSON.parse(await readFile('data/projects.json', 'utf8'));
const liveUrl = p => p.links?.vercel || p.links?.others?.[0]?.url || '';
const projects = [...(data.projects || []), data.portfolio].filter(p => p && /^https?:\/\//.test(liveUrl(p)));

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  locale: 'pt-BR',
  colorScheme: 'dark'
});

let ok = 0;
for (const p of projects) {
  const page = await context.newPage();
  try {
    let res = null;
    try {
      res = await page.goto(liveUrl(p), { waitUntil: 'networkidle', timeout: 45000 });
    } catch (e) {
      // Site fora do ar: não sobrescreve o print anterior.
      if (!/Timeout/i.test(e.message)) throw e;
      // Página que nunca fica "quieta" (ex.: polling): segue com o que carregou.
    }
    if (res && res.status() >= 400) throw new Error('HTTP ' + res.status());
    await page.waitForTimeout(2500); // animações de entrada
    await page.screenshot({ path: `${OUT}/${p.id}.jpg`, type: 'jpeg', quality: 70 });
    console.log('✓', p.id, liveUrl(p));
    ok++;
  } catch (e) {
    console.warn('✗', p.id, liveUrl(p), e.message.split('\n')[0]);
  } finally {
    await page.close();
  }
}
await browser.close();

// Apaga prints de projetos que não existem mais.
const ids = new Set(projects.map(p => p.id));
for (const f of await readdir(OUT)) {
  if (f.endsWith('.jpg') && !ids.has(f.slice(0, -4))) await unlink(`${OUT}/${f}`);
}
console.log(`${ok}/${projects.length} prints atualizados`);
