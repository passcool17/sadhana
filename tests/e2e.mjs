// Parcours complet. BASE=https://… pour tester le site publié, sinon serveur local.
import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = new URL('../', import.meta.url).pathname;
const OUT = process.env.OUT ?? '/workspace/qa/sadhana/v1.0.0/local';
const AXE = process.env.AXE ?? '/workspace/pilier-work/node_modules/axe-core/axe.min.js';
fs.mkdirSync(OUT, { recursive: true });
let server, BASE = process.env.BASE;
if (!BASE) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  server = http.createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/sadhana\//, '');
    if (!p || p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0);
  BASE = `http://localhost:${server.address().port}/sadhana/`;
}
let pass = 0; const fails = [], errors = [], net = [], axeFound = [];
const ok = (c, m) => { if (c) pass++; else { fails.push(m); console.log('FAIL', m); } };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const open = async (w, h, scheme = 'light') => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, acceptDownloads: true, hasTouch: w < 1000 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) net.push(r.status() + ' ' + r.url()); });
  page.on('requestfailed', (r) => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') net.push(r.failure()?.errorText + ' ' + r.url()); });
  return { ctx, page };
};
const axe = async (page, where) => {
  if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({ path: AXE });
  const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } })).violations.map((x) => x.id + ' ' + x.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')));
  for (const x of v) axeFound.push(where + ' : ' + x);
};
const layout = async (page, where) => {
  const r = await page.evaluate(() => ({
    over: document.documentElement.scrollWidth - innerWidth,
    wide: [...document.querySelectorAll('#view *, dialog[open] *')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && !e.closest('.slides, .black[hidden], svg') && (b.right > innerWidth + 1 || b.left < -1); }).slice(0, 3).map((e) => e.tagName + '.' + e.className),
    small: [...document.querySelectorAll('button, a.btn, a.icon-btn, #nav a, .chip, summary')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.height < 47.5 || b.width < 43.5); }).slice(0, 4).map((e) => e.outerHTML.slice(0, 80)),
    broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
    figs: [...document.querySelectorAll('.figure')].filter((f) => f.getBoundingClientRect().width && !f.querySelector('svg')).length,
  }));
  ok(r.over <= 0 && !r.wide.length, where + ' débordement ' + r.over + ' ' + r.wide);
  ok(!r.small.length, where + ' petites cibles ' + r.small);
  ok(!r.broken.length && !r.figs, where + ' images cassées ' + r.broken + ' figures vides ' + r.figs);
};
const visit = async (page, hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(450); };
const shot = (page, name, full = false) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
const ROUTES = ['aujourdhui', 'programme', 'programme/jours', 'souffle', 'journal', 'voie', 'seance/kriya/basic-spinal', 'seance/kriya/om-swami', 'seance/bloc/1', 'seance/mini/sommeil'];

// 1. Toutes les pages, trois formats, clair et sombre.
for (const [w, h, scheme] of [[412, 915, 'light'], [412, 915, 'dark'], [915, 412, 'light'], [915, 412, 'dark'], [1280, 800, 'light'], [360, 640, 'light']]) {
  const tag = `${w}x${h}-${scheme}`;
  const { ctx, page } = await open(w, h, scheme);
  await page.goto(BASE); await page.waitForSelector('h1');
  for (const route of ROUTES) {
    await visit(page, '#/' + route);
    if (route === 'souffle' && await page.locator('dialog.help').count()) {
      await axe(page, tag + ' aide'); await layout(page, tag + ' aide'); await page.click('dialog.help .btn');
    }
    await layout(page, tag + ' ' + route); await axe(page, tag + ' ' + route);
    const name = route.replaceAll('/', '-');
    if (w !== 360 && !route.startsWith('seance')) await shot(page, `${name}-${tag}`);
    if (w === 412 && scheme === 'light') await shot(page, `full-${name}`, true);
  }
  await ctx.close();
}

// 2. Sélecteur d’intensité.
{
  const { ctx, page } = await open(412, 915);
  await page.goto(BASE); await page.waitForSelector('[data-kriya-duration]');
  const read = () => page.evaluate(() => ({ kriya: document.querySelector('[data-kriya-duration]').textContent, block: document.querySelector('[data-block-duration]').textContent, minis: [...document.querySelectorAll('[data-mini]')].map((e) => e.textContent).join(','), level: document.querySelector('[data-level][aria-pressed="true"]').dataset.level }));
  const std = await read(); ok(std.level === 'standard', 'niveau par défaut ' + std.level);
  await page.click('[data-level="doux"]'); const doux = await read();
  await page.click('[data-level="intense"]'); const intense = await read();
  ok(doux.block !== std.block || doux.minis !== std.minis, 'Doux change les durées des blocs ou pratiques ' + JSON.stringify({ std, doux }));
  ok(doux.kriya === std.kriya && intense.kriya === std.kriya, 'kriya : même durée aux trois niveaux');
  console.log('durées', JSON.stringify({ std, doux, intense }));
  await page.reload(); await page.waitForSelector('[data-level]');
  ok((await read()).level === 'intense', 'niveau conservé après rechargement');
  await ctx.close();
}

// 3. Lecteur → silence → journal → sauvegarde.
for (const [w, h, scheme] of [[412, 915, 'light'], [412, 915, 'dark'], [915, 412, 'light'], [915, 412, 'dark']]) {
  const tag = `${w}x${h}-${scheme}`;
  const { ctx, page } = await open(w, h, scheme);
  await page.goto(BASE + '#/pratique/kriya/basic-spinal'); await page.waitForSelector('[data-begin]'); await page.waitForSelector('.figure svg');
  await layout(page, tag + ' prêt'); await axe(page, tag + ' prêt'); await shot(page, 'lecteur-pret-' + tag);
  await page.click('[data-begin]'); await page.waitForTimeout(1300);
  ok(await page.locator('#nav').isHidden(), tag + ' menu caché en séance');
  await layout(page, tag + ' lecteur'); await axe(page, tag + ' lecteur'); await shot(page, 'lecteur-' + tag);
  const time = () => page.textContent('.ring [data-time]');
  await page.click('[data-pause]'); const a = await time(); await page.waitForTimeout(1300); ok(await time() === a, tag + ' pause fige le temps');
  await page.click('[data-pause]'); await page.waitForTimeout(1300); ok(await time() !== a, tag + ' reprise');
  const count = () => page.textContent('[data-count]');
  await page.click('[data-next]'); ok((await count()).startsWith('Étape 2 '), tag + ' passer');
  await page.click('[data-prev]'); ok((await count()).startsWith('Étape 1 '), tag + ' précédent');
  await page.click('[data-black]'); ok(await page.locator('.black').isVisible(), tag + ' écran noir'); await layout(page, tag + ' noir'); await axe(page, tag + ' noir'); await shot(page, 'ecran-noir-' + tag);
  await page.click('[data-wake]'); ok(await page.locator('.black').isHidden(), tag + ' rallumé');
  await page.click('[data-quit]'); ok(await page.locator('dialog.sheet').isVisible(), tag + ' confirmation de sortie'); await axe(page, tag + ' quitter');
  await page.click('dialog.sheet button:text-is("Continuer")');
  await ctx.close();
}
{
  const { ctx, page } = await open(412, 915);
  await page.goto(BASE + '?vitesse=60#/pratique/kriya/basic-spinal'); await page.click('[data-begin]');
  let holdSeen = false;
  const start = Date.now();
  while (!await page.locator('[data-skip]').count() && Date.now() - start < 90000) {
    if (!holdSeen && await page.locator('.hold:not([hidden])').count()) { holdSeen = true; await shot(page, 'lecteur-retiens'); }
    await page.waitForTimeout(150);
  }
  ok(await page.locator('[data-skip]').count() === 1, 'silence de fin atteint');
  ok(holdSeen, 'consigne de fin de bloc (retiens, serre le bas) affichée');
  await axe(page, 'silence'); await layout(page, 'silence'); await shot(page, 'silence');
  await page.click('[data-skip]'); await page.waitForSelector('form.journal');
  ok((await page.textContent('[data-recorded]')).includes('cochée dans ton parcours'), 'kriya cochée');
  await axe(page, 'journal de séance'); await layout(page, 'journal de séance'); await shot(page, 'journal-seance');
  await page.click('form.journal [type="submit"]'); ok((await page.textContent('.error')).length > 0, 'journal vide refusé');
  await page.click('label.chip:has(input[value]) >> nth=0');
  await page.fill('input[name="word"]', 'paisible'); await page.fill('textarea[name="note"]', 'Essai <b>sans HTML</b>');
  await page.click('form.journal [type="submit"]'); await page.waitForSelector('.item.entry');
  ok(page.url().endsWith('#/journal'), 'retour au journal');
  await page.reload(); await page.waitForSelector('.item.entry');
  ok((await page.textContent('.item.entry')).includes('paisible') && (await page.textContent('.item.entry')).includes('<b>sans HTML</b>'), 'note conservée après rechargement, HTML échappé');
  await axe(page, 'journal rempli'); await layout(page, 'journal rempli'); await shot(page, 'journal-rempli');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-export]')]);
  const file = OUT + '/export.json'; await dl.saveAs(file);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok(json.app === 'sadhana' && JSON.stringify(json).includes('paisible'), 'export JSON');
  await page.click('[data-reset]'); await page.click('dialog.sheet button:text-is("Annuler")'); ok(await page.locator('.item.entry').count() === 1, 'effacement annulable');
  await page.click('[data-reset]'); await page.click('dialog.sheet button:text-is("Effacer")'); await page.waitForTimeout(200); ok(await page.locator('.item.entry').count() === 0, 'effacé');
  await page.setInputFiles('[data-import]', file); await page.click('dialog.sheet button:text-is("Remplacer")'); await page.waitForSelector('.item.entry');
  ok((await page.textContent('.item.entry')).includes('paisible'), 'import JSON');
  await page.setInputFiles('[data-import]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"nope":1}') }); await page.click('dialog.sheet button:text-is("Remplacer")'); await page.waitForTimeout(200);
  ok(await page.locator('.item.entry').count() === 1, 'mauvais fichier refusé sans perte');
  await visit(page, '#/aujourdhui'); ok((await page.textContent('h1')).includes('1 / 30'), 'parcours 1 / 30');
  await shot(page, 'aujourdhui-fait');
  await ctx.close();
}

// 4. Souffle : minuterie, retour au calme, mantra.
{
  const { ctx, page } = await open(412, 915);
  await page.goto(BASE + '?vitesse=20#/souffle'); await page.click('dialog.help .btn');
  for (const id of ['long', 'fire', 'box', 'satnam']) {
    await page.click(`[data-breath="${id}"]`); await page.click('[data-min="1"]'); await page.click('[data-go]'); await page.waitForTimeout(700);
    const t1 = await page.textContent('dialog.pacer [data-time]'); await page.waitForTimeout(600);
    ok(t1 !== await page.textContent('dialog.pacer [data-time]'), 'minuterie ' + id);
    if (id === 'box') { await axe(page, 'pacer'); await layout(page, 'pacer'); await shot(page, 'souffle-pacer'); }
    if (id === 'long') { await page.waitForFunction(() => document.querySelector('dialog.pacer .phase')?.textContent === 'Retour au calme', null, { timeout: 8000 }).catch(() => {}); ok((await page.textContent('dialog.pacer .phase').catch(() => '')) === 'Retour au calme', 'retour au calme'); }
    await page.click('dialog.pacer [data-quit]'); await page.waitForTimeout(150); ok(await page.locator('dialog.pacer').count() === 0, 'pacer fermé ' + id);
  }
  await page.click('[data-mantra="sat"]'); await page.waitForTimeout(800); ok(await page.getAttribute('[data-mantra="sat"]', 'aria-pressed') === 'true', 'mantra en boucle'); await page.click('[data-mantra="sat"]');
  await ctx.close();
}

// 5. Hors ligne, manifest, tous les fichiers et tous les sons.
{
  const { ctx, page } = await open(412, 915);
  await page.goto(BASE); await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const info = await page.evaluate(async () => {
    const keys = await caches.keys(); const c = await caches.open('sadhana-v1.0.0'); const reqs = await c.keys();
    const m = await (await fetch('manifest.webmanifest')).json();
    const ac = new AudioContext(); const bad = []; let sounds = 0;
    for (const r of reqs.filter((r) => r.url.endsWith('.mp3'))) { try { await ac.decodeAudioData(await (await fetch(r.url)).arrayBuffer()); sounds++; } catch { bad.push(r.url); } }
    const range = await fetch(reqs.find((r) => r.url.endsWith('.mp3')).url, { headers: { Range: 'bytes=0-99' } });
    return { keys, n: reqs.length, sounds, bad, range: range.status, len: (await range.arrayBuffer()).byteLength, icons: await Promise.all(m.icons.map(async (i) => (await fetch(i.src)).status)), start: m.start_url, display: m.display };
  });
  console.log('cache', JSON.stringify(info));
  ok(info.keys.includes('sadhana-v1.0.0') && info.n > 150, 'cache complet');
  ok(info.sounds === 66 && !info.bad.length, 'les 66 sons se décodent ' + info.sounds);
  ok(info.range === 206 && info.len === 100, 'Range audio');
  ok(info.icons.every((s) => s === 200) && info.display === 'standalone', 'manifest et icônes');
  const cdp = await ctx.newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  ok(!installabilityErrors.filter((e) => e.errorId !== 'in-incognito').length, 'installable ' + JSON.stringify(installabilityErrors));
  await ctx.setOffline(true); await page.reload(); await page.waitForSelector('h1');
  for (const route of ['aujourdhui', 'programme', 'souffle', 'journal', 'voie', 'pratique/kriya/crown']) { await visit(page, '#/' + route); if (await page.locator('dialog.help').count()) await page.click('dialog.help .btn'); ok(await page.locator('#view h1').count() === 1, 'hors ligne ' + route); await layout(page, 'hors ligne ' + route); }
  await ctx.close();
}

await browser.close(); server?.close();
const out = { base: BASE, pass, fail: fails.length, fails, console: [...new Set(errors)], network: [...new Set(net)], axe: [...new Set(axeFound)] };
fs.writeFileSync(OUT + '/resultats.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
process.exit(fails.length || errors.length || net.length || axeFound.length ? 1 : 0);
