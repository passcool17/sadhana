// Génère js/data/targeted.js depuis l’archive fidèle (docs/source-archive.json).
// Retraits voulus : « Fermeture » (Long Time Sun) remplacée par Sat Nam ; mantra d’ouverture écrit « Om Namo Gurudev Namo ».
import fs from 'node:fs';
const s = JSON.parse(fs.readFileSync(new URL('../docs/source-archive.json', import.meta.url)));
const ex = {};
for (const [k, x] of Object.entries(s.exercises)) {
  if (k === 'tune-out' || k === 'tune-in') continue;
  const key = k === 'tune-out (Sat Nam)' ? 'sat-nam' : k === 'long-deep (Expiration allongée)' ? 'long-exhale' : k;
  const { id, name, aka, breath, setup, voice, contract, steps, caution, mantra } = x;
  ex[key] = { name, aka, breath, setup, voice, contract, steps, caution, mantra, audio: ['sat-nam', 'long-exhale'].includes(key) ? undefined : id, cues: s.breathCues[id] };
}
ex['sat-nam'].cues = ['Assis. Trois longs Sat Nam.', 'Puis l’espace entre les sons.'];
ex['open'] = { name: 'Ouverture', breath: 'mantra', mantra: 'Om Namo Gurudev Namo', setup: 'Assis, colonne longue. Mains jointes au cœur.', voice: 'Ouverture. Mains jointes au cœur. Om Namo Gurudev Namo, trois fois.', steps: ['Chante « Om Namo Gurudev Namo » trois fois.'] };
ex['close'] = { name: 'Fermeture · Sat Nam', breath: 'mantra', mantra: 'Sat Nam', setup: 'Assis, mains jointes au cœur.', voice: 'Mains jointes au cœur. Grande inspiration, et chante Sat Nam. Menton vers la poitrine. Gratitude.', steps: ['Grande inspiration, chante Sat Nam.', 'Menton vers la poitrine, gratitude.'] };
const list = (d) => d.exercises.map((e) => {
  const id = e.id === 'tune-in' ? 'open' : e.id === 'tune-out' ? (e.name === 'Sat Nam' ? 'sat-nam' : 'close') : e.name === 'Expiration allongée' ? 'long-exhale' : e.id;
  return [id, e.durationSec, e.softSec];
});
const day = (d) => ({ title: d.title, intention: d.intention, focus: d.focus, restore: d.kind === 'restore', items: list(d) });
const out = { days: s.days.map((d) => ({ n: d.day, week: d.week, ...day(d) })), extras: Object.fromEntries(Object.entries(s.extras).map(([k, d]) => [k, day(d)])), weeks: s.weeks };
fs.writeFileSync(new URL('../js/data/targeted.js', import.meta.url),
  '// Généré par tools/gen-targeted.mjs : ne pas modifier à la main. [exercice, secondes, secondes en Doux]\n' +
  'export const EXERCISES = ' + JSON.stringify(ex, null, 1) + ';\nexport const DAYS = ' + JSON.stringify(out.days) + ';\nexport const EXTRAS = ' + JSON.stringify(out.extras) + ';\nexport const WEEKS = ' + JSON.stringify(out.weeks) + ';\n');
