// Réglages, séances faites et journal : tout reste sur l’appareil (localStorage).
export const KEY = 'sadhana-v1';
const FEEL = ['chaleur', 'pression', 'calme', 'agitation'];
const DEF = () => ({ settings: { level: 'standard', theme: 'auto', voice: true, sound: true, haptic: true, volume: 0.8, ratio: '4-4' }, sessions: [], journal: [], helpSeen: false });
const str = (v, n = 200) => (typeof v === 'string' ? v.slice(0, n) : '');
const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

export function sanitize(raw) {
  const d = DEF(); const s = raw?.settings || {};
  if (['doux', 'standard', 'intense'].includes(s.level)) d.settings.level = s.level;
  if (['auto', 'light', 'dark'].includes(s.theme)) d.settings.theme = s.theme;
  for (const k of ['voice', 'sound', 'haptic']) if (typeof s[k] === 'boolean') d.settings[k] = s[k];
  if (Number.isFinite(s.volume)) d.settings.volume = Math.min(1, Math.max(0, s.volume));
  if (['4-4', '4-6', '4-8'].includes(s.ratio)) d.settings.ratio = s.ratio;
  d.helpSeen = raw?.helpSeen === true;
  d.sessions = (Array.isArray(raw?.sessions) ? raw.sessions : []).filter((x) => x && isDay(x.date)).map((x) => ({
    id: str(x.id, 40), date: x.date, kind: str(x.kind, 10), ref: str(x.ref, 40), title: str(x.title, 80), minutes: Math.max(0, Math.round(+x.minutes || 0)), level: str(x.level, 10) }));
  d.journal = (Array.isArray(raw?.journal) ? raw.journal : []).filter((x) => x && isDay(x.date)).map((x) => ({
    id: str(x.id, 40), date: x.date, ref: str(x.ref, 40), title: str(x.title, 80), feelings: (Array.isArray(x.feelings) ? x.feelings : []).filter((f) => FEEL.includes(f)),
    navel: str(x.navel, 12), spine: str(x.spine, 12), word: str(x.word, 40), note: str(x.note, 1000) }));
  return d;
}

let data;
try { data = sanitize(JSON.parse(localStorage.getItem(KEY))); } catch { data = DEF(); }
export const state = () => data;
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}
export function setSetting(k, v) { data.settings[k] = v; save(); }
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export function addSession(x) { data.sessions.push({ id: uid(), ...x }); return save(); }
export function addJournal(x) { data.journal.push({ id: uid(), ...x }); return save(); }
export function removeJournal(id) {
  const i = data.journal.findIndex((e) => e.id === id); if (i < 0) return null;
  const [e] = data.journal.splice(i, 1); save();
  return () => { data.journal.splice(i, 0, e); save(); };
}
export function resetAll() { const s = data.settings; data = { ...DEF(), settings: s, helpSeen: data.helpSeen }; save(); }
export const exportText = () => JSON.stringify({ app: 'sadhana', version: 1, ...data }, null, 2);
export function importText(text) {
  let raw; try { raw = JSON.parse(text); } catch { return 'Ce fichier n’est pas un JSON lisible.'; }
  if (raw?.app !== 'sadhana' || !Array.isArray(raw.sessions) || !Array.isArray(raw.journal)) return 'Ce fichier n’est pas une sauvegarde Sadhana.';
  data = sanitize(raw); save(); return null;
}
