import { kriyaSession } from '../js/core/engine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { session, progress, recommend, breathPhase, isoDay } from '../js/core/engine.js';
import { KRIYAS, WEEK, HOLD_AUDIO } from '../js/data/kriyas.js';
import { DAYS, EXERCISES } from '../js/data/targeted.js';
import { AUDIO } from '../js/data/audio.js';

const root = new URL('../', import.meta.url);
const exists = (p) => fs.existsSync(new URL(p, root));
const all = () => [
  ...KRIYAS.map((k) => ['kriya', k.id]),
  ...DAYS.map((d, i) => ['bloc', i + 1]),
  ...['eveil', 'anxiete', 'sommeil', 'serie'].map((m) => ['mini', m]),
];

test('30 jours, 5 kriyas, 7 jours de semaine', () => {
  assert.equal(DAYS.length, 30); assert.equal(KRIYAS.length, 5); assert.equal(WEEK.length, 7);
  assert.ok(Object.keys(EXERCISES).length > 10);
});

test('chaque séance a des durées, des textes et des figures qui existent', () => {
  for (const level of ['doux', 'standard', 'intense']) for (const [kind, ref] of all()) {
    const s = session(kind, String(ref), level);
    assert.ok(s, kind + ref); assert.ok(s.total > 0);
    for (const x of s.steps) {
      assert.ok(x.dur > 0 && x.name && x.cue, kind + ref + ' ' + x.name);
      for (const f of [x.fig, ...(x.figs || [])]) assert.ok(exists('exercises/svg/' + f + '.svg') || exists('exercises/svg/' + f + '-1.svg') || exists('exercises/svg/' + f + '-a.svg'), 'figure ' + f);
    }
  }
});

test('les kriyas gardent les mêmes durées à tous les niveaux, les blocs Doux changent', () => {
  for (const k of KRIYAS) assert.equal(session('kriya', k.id, 'doux').total, session('kriya', k.id, 'standard').total);
  assert.equal(session('kriya', 'basic-spinal', 'standard').total, 1305);
  const diff = DAYS.filter((_, i) => session('bloc', String(i + 1), 'doux').total !== session('bloc', String(i + 1), 'standard').total);
  assert.ok(diff.length > 0, 'au moins un bloc change en Doux');
});

test('progression : seules les kriyas cochent, une fois par jour', () => {
  const k = (date) => ({ date, kind: 'kriya', ref: 'basic-spinal' });
  assert.equal(progress([], '2026-12-25').done, 0);
  assert.equal(progress([{ date: '2026-12-25', kind: 'mini' }], '2026-12-25').done, 0);
  assert.equal(progress([k('2026-12-24'), k('2026-12-25'), k('2026-12-25')], '2026-12-25').done, 2);
  assert.equal(recommend([k('2026-12-01')], [], '2026-12-25').id, 'basic-spinal');
  assert.equal(recommend([{ date: '2026-12-24', kind: 'kriya', ref: 'third-eye' }], [{ date: '2026-12-24', feelings: ['pression'] }], isoDay(new Date('2026-12-25T12:00'))).options.length > 0, true);
});

test('souffle : carrée et Sat Nam', () => {
  assert.equal(breathPhase('box', 1).label, 'Inspire');
  assert.equal(breathPhase('box', 5).label, 'Retiens');
  assert.equal(breathPhase('box', 9).label, 'Expire');
  assert.equal(breathPhase('box', 13).label, 'Vide');
  assert.equal(breathPhase('satnam', 0.1).label, 'Sat');
  assert.equal(breathPhase('satnam', 1).label, 'Nam');
});

test('voix : 115 sons, tous présents', () => {
  assert.equal(AUDIO.length, 115);
  for (const a of AUDIO) assert.ok(exists('audio/' + a + '.mp3'), a);
  for (const x of Object.values(EXERCISES)) if (x.audio) assert.ok(AUDIO.includes(x.audio), x.audio);
});

test('voix des kriyas : chaque étape, rétention et repère a son MP3 (aucune synthèse vocale)', () => {
  const need = (name, what) => assert.ok(name && AUDIO.includes(name) && exists('audio/' + name + '.mp3'), what + ' : ' + name);
  let steps = 0, events = 0;
  for (const k of KRIYAS) for (const level of ['doux', 'standard', 'intense']) for (const x of kriyaSession(k.id, level).steps) {
    need(x.audio, k.id + ' / ' + x.name); steps++;
    for (const e of x.events) { need(e.audio, k.id + ' / ' + e.text); events++; }
  }
  assert.ok(steps > 100 && events === 24, steps + ' ' + events);
  need(HOLD_AUDIO, 'rétention');
  for (const n of ['change-sens', 'inspire', 'expire', 'hold', 'empty', 'sat', 'nam']) need(n, 'repère ' + n);
});
