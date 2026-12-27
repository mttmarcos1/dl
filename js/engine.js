// Regras do treino. Só funções puras: recebem o estado e devolvem valores.
import { MUSCLES, LOWER, EXERCISES, BY_ID, LOADS, GOALS, LEVELS, SPLITS } from './data.js';

const HOUR = 3600e3, DAY = 24 * HOUR;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const RIR = { 0: 0, 1: 1.5, 3: 3 }; // "quantas sobraram": nenhuma, 1 ou 2, 3 ou mais
const TARGET_RIR = 1.5;

export const activeGym = (s) => s.gyms.find((g) => g.id === s.gymId) || s.gyms[0];
/** 1RM estimada (Epley). Acima de 15 repetições a estimativa deixa de ser útil. */
export const e1rm = (kg, reps) => (reps <= 0 ? 0 : reps === 1 ? kg : kg * (1 + Math.min(reps, 15) / 30));

/** Máquinas e polias variam entre academias, então guardam uma marca para cada uma. */
export const estKey = (s, ex) => (ex.load === 'maquina' || ex.load === 'polia' ? `${ex.id}@${s.gymId}` : ex.id);
const sexK = (sex, muscle) => (sex === 'f' ? (LOWER.includes(muscle) ? 0.8 : 0.6) : 1);

export function startEstimate(p, ex) {
  if (ex.custom) return ex.start;
  const k = LEVELS[p.level].k;
  if (ex.load === 'corpo') return Math.max(5, ex.ratio * k * sexK(p.sex, ex.muscle));
  return ex.ratio * Math.min(p.weight, 110) * k * sexK(p.sex, ex.muscle);
}
export function estimate(s, ex) {
  const own = s.est[estKey(s, ex)];
  if (own) return own;
  const elsewhere = Object.keys(s.est).find((k) => k.startsWith(ex.id + '@'));
  return elsewhere ? s.est[elsewhere] : startEstimate(s.profile, ex);
}
const known = (s, ex) => Object.keys(s.est).some((k) => k === ex.id || k.startsWith(ex.id + '@'));

export function roundLoad(ex, kg) {
  const { step, min } = LOADS[ex.load];
  return step ? Math.max(min, Math.floor(kg / step + 0.3) * step) : 0;
}
export const positionFactor = (nth) => 1 - 0.03 * clamp(nth, 0, 3);

/** Carga e repetições de hoje. nth = quantos exercícios do mesmo músculo já vieram antes. */
export function prescribe(s, ex, nth = 0) {
  const [sets, reps, rest] = GOALS[s.profile.goal][ex.compound ? 'comp' : 'iso'];
  const est = estimate(s, ex) * positionFactor(nth);
  if (ex.load === 'corpo') return { sets, reps: clamp(Math.round(est - TARGET_RIR), 3, 30), kg: 0, rest, capped: false };
  const raw = est / (1 + Math.min(reps + TARGET_RIR, 15) / 30);
  let kg = roundLoad(ex, raw), out = reps, capped = false;
  const max = ex.load === 'halter' ? activeGym(s).maxDb : Infinity;
  if (kg > max) { // acabou o halter: compensa com repetições
    kg = max; capped = true;
    out = clamp(Math.floor((est / kg - 1) * 30 - TARGET_RIR), reps, 25);
  }
  return { sets, reps: out, kg, rest, capped, tooLight: !!LOADS[ex.load].bar && raw < LOADS[ex.load].min * 0.9 };
}

/** Nova marca depois de concluir um exercício. */
export function updatedEstimate(s, ex, entry, nth = 0) {
  const done = entry.sets.filter((x) => x.done && x.reps > 0 && !x.drop); // dropset não mede força
  if (!done.length) return null;
  const rir = RIR[entry.rir ?? 1], old = estimate(s, ex), body = ex.load === 'corpo';
  const measured = Math.max(...done.map((x) => (body ? x.reps + rir : e1rm(x.kg, x.reps + rir)))) / positionFactor(nth);
  if (!measured) return null;
  if (!known(s, ex)) return measured; // primeira vez: vale o que foi feito
  const hit = done.length >= entry.target.sets && done.every((x) => x.reps >= entry.target.reps && x.kg >= entry.target.kg);
  if (hit) {
    const up = { 0: 1, 1: 1.025, 3: 1.05 }[entry.rir ?? 1];
    return clamp(Math.max(measured, old * up), old, old * (body ? 1.2 : 1.1));
  }
  return clamp(measured, old * 0.9, old * 1.1);
}

/* ---------- recuperação ---------- */
const recoveryHours = (m) => (['quadriceps', 'posterior', 'gluteos', 'costas', 'peito'].includes(m) ? 72 : 48);
export function recovery(s, now = Date.now()) {
  const out = {};
  for (const m of Object.keys(MUSCLES)) {
    const span = recoveryHours(m) * HOUR, manual = s.recovery[m];
    let tired = 0;
    if (manual) tired += (1 - manual.value / 100) * clamp(1 - (now - manual.at) / span, 0, 1);
    for (const w of s.sessions) {
      if (now - w.end > span || (manual && w.end <= manual.at)) continue;
      let sets = 0;
      for (const e of w.exercises) {
        const ex = BY_ID[e.id], n = e.sets.filter((x) => x.done).length;
        if (!ex) continue;
        if (ex.muscle === m) sets += n * (e.rir === 0 ? 1.15 : e.rir === 3 ? 0.8 : 1);
        else if (ex.secondary.includes(m)) sets += n * 0.4;
      }
      for (const c of w.cardio || []) { // leve não cansa; o resto pesa pelo esforço e pela duração
        const arms = ['remo', 'natacao'].includes(c.type) && m === 'costas';
        if (LOWER.includes(m) || arms) sets += { 1: 0, 2: 2, 3: 4 }[c.effort] * Math.min(1.5, c.min / 40);
      }
      tired += Math.min(0.9, sets * 0.1) * clamp(1 - (now - w.end) / span, 0, 1);
    }
    out[m] = Math.round(100 * (1 - clamp(tired, 0, 1)));
  }
  return out;
}
export const avgRecovery = (rec, muscles) => Math.round(muscles.reduce((a, m) => a + rec[m], 0) / muscles.length);

/* ---------- montagem do treino ---------- */
export const available = (s, ex) => !ex.archived && ex.needs.every((n) => activeGym(s).equipment.includes(n));
const hash = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32; };

function ranked(s, muscle, seed) {
  const p = s.profile, lvl = LEVELS[p.level].n;
  return EXERCISES.filter((e) => e.muscle === muscle && e.level <= lvl && available(s, e) && !s.excluded.includes(e.id))
    .filter((e) => known(s, e) || !prescribe(s, e).tooLight)
    .map((e, i) => {
      let score = 100 - i; // a lista já está em ordem de preferência
      if (e.compound) score += 40;
      if (e.load === 'corpo') score -= p.goal === 'resistencia' ? 0 : 60;
      if (p.goal === 'forca' && e.load === 'barra') score += 25;
      const shuffle = p.variety === 'variado' ? 70 : p.variety === 'equilibrado' && !e.compound ? 50 : 0;
      score += hash(e.id + seed) * shuffle;
      if (s.favorites.includes(e.id)) score += 200;
      return [score, e];
    }).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}
export const exerciseSeconds = (t, warm = 0) => 75 + warm * 60 + t.sets * (20 + t.reps * 3) + (t.sets - 1) * t.rest;

/** Séries leves antes do primeiro composto de cada músculo. */
export function warmups(s, ex, nth = 0, first = false) {
  if (s.profile.warmup === false || !ex.compound || nth > 0 || ex.load === 'corpo') return [];
  const kg = prescribe(s, ex, nth).kg, plan = first ? [[0.5, 8], [0.75, 4]] : [[0.6, 6]];
  return plan.map(([k, reps]) => ({ kg: roundLoad(ex, kg * k), reps, done: false })).filter((x, i, a) => x.kg < kg && a.findIndex((y) => y.kg === x.kg) === i);
}
export function makeEntry(s, ex, nth = 0, first = false) {
  const t = prescribe(s, ex, nth);
  return { id: ex.id, target: t, rir: null, warm: warmups(s, ex, nth, first), sets: Array.from({ length: t.sets }, () => ({ kg: t.kg, reps: t.reps, done: false })) };
}
const nthOf = (list, i) => list.slice(0, i).filter((e) => BY_ID[e.id].muscle === BY_ID[list[i].id].muscle).length;
export { nthOf };

/** Preenche o tempo disponível passando pelos músculos em ordem. */
export function buildWorkout(s, { name, muscles, minutes = s.profile.minutes, seed = s.cursor, planned = false }) {
  const focus = (planned && s.profile.focus) || {};
  muscles = muscles.filter((m) => focus[m] !== 'fora').sort((a, b) => (focus[b] === 'mais') - (focus[a] === 'mais'));
  const pools = Object.fromEntries(muscles.map((m) => [m, ranked(s, m, seed)]));
  const picked = [], budget = minutes * 60, perMuscle = muscles.length >= 5 ? 2 : muscles.length >= 3 ? 3 : 5;
  let used = 0;
  for (let round = 0; round <= perMuscle; round++) {
    for (const m of muscles) {
      if (round === perMuscle && focus[m] !== 'mais') continue;
      const patterns = picked.filter((e) => e.muscle === m).map((e) => e.pattern);
      const ex = pools[m].find((e) => !picked.includes(e) && !patterns.includes(e.pattern))
        ?? (muscles.length <= 2 ? pools[m].find((e) => !picked.includes(e)) : null); // dia focado: aceita variação do mesmo movimento
      if (!ex) continue;
      const cost = exerciseSeconds(prescribe(s, ex, patterns.length), warmups(s, ex, patterns.length, !picked.length).length);
      if (picked.length && used + cost > budget * 1.05) continue;
      picked.push(ex); used += cost;
    }
  }
  picked.sort((a, b) => b.compound - a.compound); // ordem estável: compostos primeiro
  const count = {};
  const w = { name, muscles, exercises: picked.map((ex, i) => makeEntry(s, ex, (count[ex.muscle] = (count[ex.muscle] ?? -1) + 1), i === 0)) };
  for (const e of [...w.exercises].reverse()) if (workoutMinutes(w) > minutes * 1.05) e.warm = []; // a ordem final pode mudar o aquecimento
  return w;
}
export const workoutMinutes = (w) => Math.round(w.exercises.reduce((a, e) => a + exerciseSeconds({ ...e.target, sets: e.sets.length }, e.warm?.length), 0) / 60);

export const splitOf = (s) => SPLITS[s.profile.split] || (s.customSplits || []).find((x) => x.id === s.profile.split) || SPLITS.full;
export function dayAt(s, cursor, now = Date.now()) {
  const split = splitOf(s);
  if (s.profile.split !== 'adaptativo') return split.days[cursor % split.days.length];
  const rec = recovery(s, now);
  const order = [...split.days].sort((a, b) => avgRecovery(rec, b.muscles) - avgRecovery(rec, a.muscles));
  return order[(cursor - s.cursor) % order.length];
}
export const workoutAt = (s, cursor) => buildWorkout(s, { ...dayAt(s, cursor), seed: cursor, planned: true });
export const nextWorkout = (s) => workoutAt(s, s.cursor);

export function defaultSplit(days, level) {
  if (days <= 2) return 'full';
  if (days === 3) return LEVELS[level].n <= 1 ? 'full' : 'ppl';
  if (days === 4) return 'ul';
  return days === 5 ? 'pplul' : 'ppl';
}

export function alternatives(s, id, used = []) {
  const ex = BY_ID[id];
  const list = ranked(s, ex.muscle, 0).filter((e) => e.id !== id && !used.includes(e.id));
  return [...list.filter((e) => e.pattern === ex.pattern), ...list.filter((e) => e.pattern !== ex.pattern)];
}

/* ---------- fim do treino ---------- */
export function bestBefore(sessions, id, body) {
  let best = 0;
  for (const w of sessions) for (const e of w.exercises) if (e.id === id)
    for (const x of e.sets) if (x.done) best = Math.max(best, body ? x.reps : e1rm(x.kg, x.reps));
  return best;
}
export const volume = (w) => Math.round(w.exercises.reduce((a, e) => a + (BY_ID[e.id]?.load === 'halter' ? 2 : 1) * e.sets.reduce((b, x) => b + (x.done ? x.kg * x.reps : 0), 0), 0));

/** Fecha o treino: guarda só o que foi feito, atualiza as marcas e aponta recordes. */
export function finish(s, now = Date.now()) {
  const a = s.active, est = { ...s.est }, prs = [];
  a.exercises.forEach((entry, i) => {
    const ex = BY_ID[entry.id], next = updatedEstimate(s, ex, entry, nthOf(a.exercises, i));
    if (next) est[estKey(s, ex)] = next;
    const body = ex.load === 'corpo', before = bestBefore(s.sessions, ex.id, body);
    const today = bestBefore([{ exercises: [entry] }], ex.id, body);
    if (before && today > before + 0.01) prs.push(ex.id);
  });
  const session = {
    id: a.id, name: a.name, start: a.start, end: now, gymId: s.gymId, bodyweight: s.profile.weight, prs,
    cardio: a.cardio || [],
    exercises: a.exercises.map(({ warm, ss, ...e }) => ({ ...e, sets: e.sets.filter((x) => x.done) })).filter((e) => e.sets.length),
  };
  const next = { ...s, est, active: null, sessions: [...s.sessions, session], cursor: s.cursor + (a.planned ? 1 : 0) };
  next.next = nextWorkout(next);
  return { state: next, session };
}

/* ---------- progresso ---------- */
export const SCORE_LEVELS = [[0, 'Base'], [40, 'Firme'], [70, 'Forte'], [100, 'Muito forte'], [130, 'Excepcional']];
export const scoreLevel = (v) => SCORE_LEVELS.filter(([min]) => v >= min).pop()[1];
/** Índice de força: 100 = 1RM de referência para seu peso e sexo. Só cargas livres, últimos 90 dias. */
export function strength(s, now = Date.now()) {
  const best = {};
  for (const w of s.sessions) {
    if (now - w.end > 90 * DAY || w.end > now) continue;
    for (const e of w.exercises) {
      const ex = BY_ID[e.id];
      if (!ex || ex.custom || !['barra', 'barraw', 'halter'].includes(ex.load)) continue;
      const ref = ex.ratio * Math.min(w.bodyweight, 110) * sexK(s.profile.sex, ex.muscle);
      for (const x of e.sets) if (x.done) best[ex.id] = Math.max(best[ex.id] || 0, (100 * e1rm(x.kg, x.reps)) / ref);
    }
  }
  const byExercise = Object.fromEntries(Object.entries(best).map(([k, v]) => [k, Math.round(v)]));
  const byMuscle = {};
  for (const [id, v] of Object.entries(best)) (byMuscle[BY_ID[id].muscle] ??= []).push(v);
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  for (const m in byMuscle) byMuscle[m] = Math.round(mean(byMuscle[m]));
  const vals = Object.values(byMuscle);
  return { total: vals.length ? Math.round(mean(vals)) : null, byMuscle, byExercise };
}
export function weekStart(t = Date.now()) {
  const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime();
}
export const inWeek = (s, from = weekStart()) => { const to = new Date(from); to.setDate(to.getDate() + 7); return s.sessions.filter((w) => w.end >= from && w.end < to.getTime()); };
export function weeklySets(s, from = weekStart()) {
  const out = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, 0]));
  for (const w of inWeek(s, from)) for (const e of w.exercises) if (BY_ID[e.id]) out[BY_ID[e.id].muscle] += e.sets.length;
  return out;
}
export function history(s, id) {
  const body = BY_ID[id].load === 'corpo';
  return s.sessions.filter((w) => w.exercises.some((e) => e.id === id)).map((w) => {
    const sets = w.exercises.filter((e) => e.id === id).flatMap((e) => e.sets);
    return { at: w.end, sets, best: Math.max(...sets.map((x) => (body ? x.reps : e1rm(x.kg, x.reps)))) };
  });
}

/** Refaz a lista de recordes em ordem de data, depois de editar ou apagar um treino. */
export function recalcRecords(sessions) {
  const best = {};
  return [...sessions].sort((a, b) => a.end - b.end).map((w) => {
    const prs = [];
    for (const id of new Set(w.exercises.map((e) => e.id))) {
      const today = bestBefore([w], id, BY_ID[id]?.load === 'corpo');
      if (best[id] && today > best[id] + 0.01) prs.push(id);
      best[id] = Math.max(best[id] || 0, today);
    }
    return { ...w, prs };
  });
}
/** Grava um treino editado ou antigo. A marca só muda se ele for o registro mais recente do exercício. */
export function saveSession(s, w) {
  const old = s.sessions.find((x) => x.id === w.id), est = { ...s.est };
  const sessions = recalcRecords([...s.sessions.filter((x) => x.id !== w.id), w]);
  w.exercises.forEach((e, i) => {
    const ex = BY_ID[e.id], was = old?.exercises.find((x) => x.id === e.id);
    if (!ex || (was && JSON.stringify(was.sets) === JSON.stringify(e.sets)) || sessions.some((x) => x.end > w.end && x.exercises.some((y) => y.id === e.id))) return;
    const rir = RIR[e.rir ?? 1], v = Math.max(0, ...e.sets.filter((x) => !x.drop && x.reps > 0).map((x) => (ex.load === 'corpo' ? x.reps + rir : e1rm(x.kg, x.reps + rir)))) / positionFactor(nthOf(w.exercises, i));
    if (v) est[estKey({ gymId: w.gymId }, ex)] = v;
  });
  return { ...s, sessions, est };
}
export const calories = (kg, minutes) => Math.round((5 * kg * minutes) / 60);

/** Anilhas de cada lado da barra. */
export function plates(kg, bar) {
  let side = (kg - bar) / 2; const out = [];
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9) { out.push(p); side -= p; }
  return out;
}
