const KEY = 'anilha.v1';
export const blank = () => ({ v: 1, profile: null, gyms: [], gymId: null, est: {}, sessions: [], recovery: {}, favorites: [], excluded: [], templates: [], custom: [], customSplits: [], body: [], me: {}, videos: {}, notes: {}, diet: null, food: [], foods: [], cursor: 0, next: null, active: null });
export function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? { ...blank(), ...JSON.parse(raw) } : blank(); } catch { return blank(); }
}
/* Cada gravação vai para dois lugares: localStorage, na hora, e IndexedDB, logo depois, com uma versão por dia. */
let pending = null, timer = 0;
export function save(s) {
  if (s.profile) { pending = s; clearTimeout(timer); timer = setTimeout(flush, 400); }
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
const KEEP = 14, today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
/** Grava a segunda cópia já. Chamada também quando o app vai para segundo plano. */
export async function flush() {
  clearTimeout(timer); const data = pending; pending = null; if (!data) return;
  try {
    await vault('readwrite', (o) => { o.put({ id: 'agora', at: Date.now(), data }); return o.put({ id: today(), at: Date.now(), data }); });
    const days = (await versions()).slice(KEEP); if (days.length) await vault('readwrite', (o) => days.map((d) => o.delete(d.id))[0]);
  } catch { /* a primeira cópia continua valendo */ }
}
/** Versões guardadas por dia, da mais nova para a mais antiga. */
export const versions = async () => (await vault('readonly', (o) => o.getAll())).filter((v) => v.id !== 'agora').sort((a, b) => (a.id < b.id ? 1 : -1));
export const version = async (id) => { const v = await vault('readonly', (o) => o.get(id)); return v?.data?.profile ? { ...blank(), ...v.data } : null; };
/** Apaga a segunda cópia. Só para "Apagar tudo". */
export async function forget() { clearTimeout(timer); pending = null; await vault('readwrite', (o) => o.clear()); }
/** Pede ao navegador para não limpar os dados deste app. */
export const protect = async () => { try { return (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.()) || false; } catch { return false; } };
/** Confere um arquivo de cópia antes de substituir os dados atuais. */
export function parseBackup(text) {
  const d = JSON.parse(text);
  const lists = ['gyms', 'sessions', 'favorites', 'excluded'];
  if (d?.v !== 1 || !d.profile?.goal || !(d.profile.weight > 0) || lists.some((k) => !Array.isArray(d[k])) || !d.gyms.length || typeof d.est !== 'object') throw new Error('formato');
  return { ...blank(), ...d };
}
const toURL = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
/** Cópia completa, com as fotos dentro do arquivo. */
export async function backup(s) {
  const list = await photos.all().catch(() => []);
  return JSON.stringify({ ...s, photos: await Promise.all(list.map(async (p) => ({ id: p.id, at: p.at, src: await toURL(p.blob) }))) });
}
/** Devolve as fotos de uma cópia. Só aceita imagens embutidas. */
export async function restorePhotos(list) {
  const ready = await Promise.all(list.filter((p) => /^data:image\/(jpeg|png|webp);base64,/.test(p?.src) && p.id && p.at).map(async (p) => ({ id: String(p.id), at: +p.at, blob: await (await fetch(p.src)).blob() })));
  await photos.clear(); for (const p of ready) await photos.add(p);
}
/* Fotos ficam no IndexedDB. */
const open = (name, store) => new Promise((ok, no) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore(store, { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const runIn = (name, store) => async (mode, fn) => { const d = await open(name, store); try { return await new Promise((ok, no) => { const t = d.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
const run = runIn('anilha-fotos', 'fotos'), vault = runIn('anilha-dados', 'versoes');
export const photos = { all: async () => (await run('readonly', (o) => o.getAll())).sort((a, b) => a.at - b.at), add: (p) => run('readwrite', (o) => o.put(p)), del: (id) => run('readwrite', (o) => o.delete(id)), clear: () => run('readwrite', (o) => o.clear()) };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
