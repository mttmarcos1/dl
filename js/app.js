import * as D from './data.js';
import * as E from './engine.js';
import * as S from './store.js';
import { bodyPair, bodyFills, thumb } from './body.js';
import { videoOf, ytId } from './videos.js';
import { FOODS, MEALS, AIMS, targets, sum, portion, searchOFF, codeOFF } from './food.js';

const { MUSCLES, LOWER, EQUIPMENT, GYM_PRESETS, GOALS, LEVELS, VARIETY, SPLITS, BY_ID, LOADS, EXERCISES, CARDIO, MEASURES, READY } = D;
let s = S.load();
D.registerCustom(s.custom);
// work: null = início, 'list' = visão do treino, número = exercício aberto
const ui = { tab: 'treino', work: null, ex: null, session: null, draft: null, q: '', muscle: '', onlyMine: true, step: 0, form: null, sheet: null, swap: null, metric: 'weight', day: null, found: null };
const $ = (q, el = document) => el.querySelector(q);
const root = $('#app'), sheet = $('#sheet'), toastEl = $('#toast');

/* ---------- utilidades ---------- */
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 1) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: d });
const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const date = (t, o = { day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('pt-BR', o);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const names = (ms) => ms.map((m) => MUSCLES[m]).join(', ');
const isBody = (id) => BY_ID[id]?.load === 'corpo';
const mins = (w) => Math.max(1, Math.round((w.end - w.start) / 60000));
const setText = (id, x) => (isBody(id) ? plural(x.reps, 'repetição', 'repetições') : `${fmt(x.kg, 2)} kg × ${x.reps}`) + (x.drop ? ' (drop)' : '');
const loadText = (e) => { const x = e.sets[0]; return x ? `${plural(e.sets.length, 'série', 'séries')} · ${x.reps} reps${isBody(e.id) ? '' : ` · ${fmt(x.kg, 2)} kg`}` : 'Sem séries'; };
const cardioText = (c) => `${c.min} min${c.km ? ` · ${fmt(c.km, 2)} km` : ''} · ${{ 1: 'leve', 2: 'moderado', 3: 'forte' }[c.effort]}`;
const localISO = (t) => new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); }
function commit(next, draw = true) { s = next; if (!S.save(s)) toast('Não foi possível salvar. Libere espaço no navegador.'); syncRest(); if (draw) render(); }
const patch = (o, draw) => commit({ ...s, ...o }, draw);
/** Muda algo que afeta o plano e refaz o próximo treino. */
function replan(o) { const n = { ...s, ...o }; n.next = E.nextWorkout(n); commit(n); }

const P = {
  treino: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>', progresso: '<rect x="4" y="13" width="4" height="7" rx="1"/><rect x="10" y="9" width="4" height="11" rx="1"/><rect x="16" y="4" width="4" height="16" rx="1"/>',
  exercicios: '<path d="M5 4v16M9 4v16M13 5l5 14.500"/><path d="M3 20h18"/>', ajustes: '<circle cx="12" cy="8" r="4"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 13l5 5L20 7"/>', next: '<path d="M9 5l7 7-7 7"/>', all: '<path d="M2 13l4 4L15 7M11 16l1 1L22 7"/>',
  dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', plus: '<path d="M12 5v14M5 12h14"/>', list: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6M9 10h6M9 14h6"/>',
  run: '<circle cx="15" cy="4.500" r="1.500"/><path d="M8 21l3-5-2-4 3-4 3 3h3M11 16l3 1v4M12 8L8 8l-2 3"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', food: '<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 21v-7h-2V7c0-2 1-4 2-4z"/>', camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>', feed: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>',
  heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>', timer: '<circle cx="12" cy="13" r="7"/><path d="M12 13V9M10 3h4"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor"/>',
};
const icon = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const act = (a, v) => `data-act="${a}"${v === undefined ? '' : ` data-v="${esc(v)}"`}`;
const round = (ic, label, a, v, cls = '') => `<button class="round ${cls}" ${act(a, v)} aria-label="${label}">${icon(ic)}</button>`;
const opts = (name, map, cur, a = 'form') => `<div class="opts">${Object.entries(map).map(([k, o]) => `<button class="opt" ${act(a, `${name}:${k}`)} aria-pressed="${String(cur) === k}"><span><strong>${esc(o.label)}</strong><span class="small muted">${esc(o.hint || '')}</span></span></button>`).join('')}</div>`;
const chips = (name, list, cur, a = 'form') => `<div class="chips">${list.map(([k, l]) => `<button class="chip" ${act(a, `${name}:${k}`)} aria-pressed="${String(cur) === String(k)}">${esc(l)}</button>`).join('')}</div>`;
const top = (title, right = '<span></span>', back = 'back') => `<div class="top">${round('back', 'Voltar', back, undefined, 'lime')}<h1>${title}</h1>${right}</div>`;
const select = (id, attr, map, cur) => `<select id="${id}" ${attr}>${Object.entries(map).map(([v, o]) => `<option value="${esc(v)}" ${String(cur) === v ? 'selected' : ''}>${esc(o.label ?? o)}</option>`).join('')}</select>`;
const field = (id, l, c, hint) => `<div class="field"><label for="${id}">${l}</label>${c}${hint ? `<p class="small muted">${hint}</p>` : ''}</div>`;
const ring = (v) => `<svg class="ring" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="16" fill="none" stroke="var(--border)" stroke-width="3"/><circle cx="19" cy="19" r="16" fill="none" stroke="${v < 60 ? 'var(--warn)' : 'var(--success)'}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${v * 1.005} 101" transform="rotate(-90 19 19)"/><text x="19" y="23" text-anchor="middle">${v}</text></svg>`;
function barbell(ex, kg) {
  const bar = LOADS[ex.load].bar; if (!bar || kg < bar) return '';
  const ps = E.plates(kg, bar);
  return `<div class="row"><div class="bar" aria-hidden="true">${ps.map((p) => `<i class="p${String(p).replace('.', '-')}"></i>`).join('')}</div><p class="small muted">${ps.length ? `Cada lado: ${ps.map((p) => fmt(p, 2)).join(' + ')} kg` : 'Só a barra'}<br>Barra de ${bar} kg</p></div>`;
}

/* ---------- vídeo de execução ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const embed = (id, extra = '') => `<iframe src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&loop=1&playlist=${id}${extra}" title="Vídeo de execução" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
/** Topo do exercício. data-media identifica o vídeo, para ele não recomeçar quando a tela é redesenhada. */
function hero(ex, back) {
  const v = videoOf(s, ex.id), auto = s.profile.autoplay !== false && !calm && navigator.onLine, low = LOWER.includes(ex.muscle) ? 'low' : '';
  const nav = round('back', 'Voltar', back, undefined, 'lime');
  if (v?.kind === 'y' && auto) return `<div class="exhero yt" data-media="${back}:${v.id}">${nav}${embed(v.id, '&autoplay=1&mute=1')}</div>`;
  const film = v?.kind === 'w' && auto ? `<video muted autoplay playsinline preload="auto" data-from="${v.start}" src="${v.src}#t=${v.start}"></video>` : '';
  return `<div class="exhero ${low} ${film ? 'film' : ''}" data-media="${back}:${ex.id}:${film ? 1 : 0}">${bodyPair([ex.muscle], ex.secondary)}${film}${v ? `<button class="watch" ${act('sheet', 'video')} aria-label="Abrir vídeo com controles">${film ? '' : icon('play')}</button>` : ''}${nav}</div>`;
}
const openEx = () => BY_ID[ui.ex || s.active?.exercises[ui.work]?.id];
document.addEventListener('canplay', (ev) => { const v = ev.target; if (v.dataset?.from !== undefined && v.paused) v.play().catch(() => {}); }, true);
document.addEventListener('ended', (ev) => { const v = ev.target; if (v.dataset?.from !== undefined) { v.currentTime = +v.dataset.from; v.play().catch(() => {}); } }, true);
document.addEventListener('error', (ev) => { if (ev.target.tagName === 'VIDEO') { ev.target.closest('.exhero')?.classList.remove('film'); ev.target.closest('.player')?.insertAdjacentHTML('beforeend', '<p class="muted small">O vídeo não abriu. Confira sua internet.</p>'); ev.target.remove(); } }, true);

/* ---------- perfil inicial ---------- */
const DAYS = [1, 2, 3, 4, 5, 6, 7].map((n) => [n, String(n)]), MINS = [30, 45, 60, 75, 90].map((n) => [n, `${n} min`]), SEX = [['m', 'Masculino'], ['f', 'Feminino']];
const steps = [
  (f) => ['O que você quer alcançar?', 'Define as repetições, a carga e o descanso.', opts('goal', GOALS, f.goal), f.goal],
  (f) => ['Quanto você já treinou?', 'Seja realista: a primeira carga sai daqui.', opts('level', LEVELS, f.level), f.level],
  (f) => ['Seu corpo', 'Usado para estimar a carga inicial, a energia e seu índice de força.', `<div class="field"><strong>Sexo biológico</strong>${chips('sex', SEX, f.sex)}</div>${field('w', 'Peso (kg)', `<input id="w" inputmode="decimal" data-form="weight" value="${esc(f.weight)}" placeholder="Ex.: 72">`)}`, f.sex && num(f.weight) >= 30 && num(f.weight) <= 300],
  (f) => ['Sua rotina', 'Conte com os dias que você consegue manter.', `<div class="field"><strong>Dias por semana</strong>${chips('days', DAYS, f.days)}</div><div class="field"><strong>Tempo por treino</strong>${chips('minutes', MINS, f.minutes)}</div>`, f.days && f.minutes],
  (f) => ['Onde você treina?', 'Só entram exercícios que dá para fazer aí. Você ajusta os equipamentos depois.', opts('gym', GYM_PRESETS, f.gym), f.gym],
];
function onboarding() {
  const f = (ui.form ??= { weight: '' }), [t, d, body, ok] = steps[ui.step](f);
  return `<main><div class="row" style="min-height:44px">${ui.step ? round('back', 'Voltar', 'step', -1, 'lime') : ''}<div class="week grow" role="img" aria-label="Etapa ${ui.step + 1} de ${steps.length}">${steps.map((_, i) => `<i class="${i <= ui.step ? 'on' : ''}"></i>`).join('')}</div></div>
  <div class="stack tight"><h1>${t}</h1><p class="muted">${d}</p></div>${body}</main>
  <div class="dock"><div><button class="btn primary" ${act('step', 1)} ${ok ? '' : 'disabled'}>${ui.step === steps.length - 1 ? 'Montar meu plano' : 'Continuar'}</button></div></div>`;
}
function finishOnboarding() {
  const f = ui.form, g = GYM_PRESETS[f.gym], id = S.uid();
  const profile = { goal: f.goal, level: f.level, sex: f.sex, weight: num(f.weight), days: +f.days, minutes: +f.minutes, variety: 'consistente', askEffort: true, sound: true, warmup: true, focus: {} };
  profile.split = E.defaultSplit(profile.days, profile.level);
  ui.form = null; ui.step = 0; S.protect();
  replan({ profile, gyms: [{ id, name: g.label, equipment: [...g.equipment], maxDb: g.maxDb }], gymId: id, body: [{ id: S.uid(), at: Date.now(), weight: profile.weight }] });
}

/* ---------- início ---------- */
const count = (w) => w.exercises.reduce((a, e) => a + e.sets.length, 0);
const second = (w) => [...new Set(w.exercises.flatMap((e) => BY_ID[e.id]?.secondary || []))].filter((m) => !w.muscles?.includes(m));
const line = (w, m) => `${m} min · ${plural(w.exercises.length, 'exercício', 'exercícios')} · ${plural(count(w), 'série', 'séries')}`;
function heroCard(w, kind, i) {
  const ms = kind === 'past' ? [...new Set(w.exercises.map((e) => BY_ID[e.id]?.muscle).filter(Boolean))] : w.muscles, rec = kind === 'past' ? 0 : E.avgRecovery(E.recovery(s), ms.length ? ms : ['peito']);
  const tag = { past: cap(date(w.end || 0, { weekday: 'long' })), next: s.active ? 'Em andamento' : 'Próximo treino', later: 'Depois' }[kind];
  return `<article class="hero ${kind}" ${kind === 'next' ? 'data-next' : ''}>${bodyPair(ms, second({ ...w, muscles: ms }))}
    <button class="hero-open" ${kind === 'past' ? act('session', w.id) : kind === 'next' ? act('open') : act('later', i)} aria-label="Abrir ${esc(w.name)}"></button>
    <div class="hero-top"><span class="tag ${kind === 'next' ? '' : 'off'}">${tag}</span>${kind === 'next' && !s.active ? `<button class="round" ${act('sheet', 'next')} aria-label="Opções do próximo treino">${icon('dots')}</button>` : ''}</div>
    <div class="hero-text"><p class="lime"><strong>${esc(w.name)}</strong></p><h2>${names(ms.slice(0, 3))}${ms.length > 3 ? ` e mais ${ms.length - 3}` : ''}</h2><p class="small muted">${line(w, kind === 'past' ? mins(w) : E.workoutMinutes(w))}</p>
    ${kind === 'past' ? '' : `<button class="ready" ${act('sheet', 'ready')}>${ring(rec)}<span class="grow">${rec < 60 ? 'Melhor descansar hoje' : 'Pronto para treinar'}</span>${icon('next', 'lime" style="width:16px;height:16px')}</button>`}</div></article>`;
}
/** Lembra da cópia a cada 8 treinos sem guardar. */
const needsBackup = () => s.sessions.filter((w) => w.end > (s.backupAt || 0)).length >= 8;
function home() {
  const week = E.inWeek(s).filter((w) => w.exercises.length), done = week.length, goal = s.profile.days, g = E.activeGym(s);
  const later = [1, 2, 3].slice(0, Math.max(1, goal - done - 1));
  const tile = (a, v, ic, t, d) => `<button class="tile" ${act(a, v)}>${icon(ic)}<span><strong>${t}</strong><small>${d}</small></span></button>`;
  return `<main><h1 hidden>Treino</h1><div class="pills"><button class="pill" ${act('sheet', 'gyms')}><span class="badge" aria-hidden="true">${esc(g.name[0].toUpperCase())}</span><span><small>Academia</small><strong>${esc(cap(g.name.replace(/^academia (?=\S)/i, '')))}</strong></span></button>
    <button class="pill" ${act('sheet', 'plan')}>${icon('sliders')}<span><small>Plano</small><strong>${esc(E.splitOf(s).label.replace('Superiores', 'Sup.').replace('Inferiores', 'Inf.'))}</strong></span></button></div>
  <div class="stack" style="gap:10px"><h2>Esta semana</h2><div class="week" aria-hidden="true">${Array.from({ length: goal }, (_, i) => `<i class="${i < done ? 'on' : i === done ? 'now' : ''}"></i>`).join('')}</div><p class="small muted">${done >= goal ? 'Meta da semana cumprida' : `${done} de ${plural(goal, 'treino feito', 'treinos feitos')}`}</p></div>
  <div class="reel" tabindex="0" role="group" aria-label="Treinos da semana">${week.map((w) => heroCard(w, 'past')).join('')}${heroCard(s.active || s.next, 'next')}${later.map((i) => heroCard(E.workoutAt(s, s.cursor + i), 'later', i)).join('')}</div>
  ${needsBackup() ? `<section class="card row"><div class="grow"><h3>Guarde uma cópia</h3><p class="small muted">Seus treinos novos ainda não estão em arquivo.</p></div><button class="btn quiet mini" ${act('export')}>Guardar</button></section>` : ''}
  <h2>Quer algo diferente?</h2><div class="tiles">${tile('empty', undefined, 'plus', 'Vazio', 'Monte na hora')}${tile('sheet', 'templates', 'list', 'Rotinas', 'Treinos salvos')}${tile('sheet', 'cardio', 'run', 'Cardio', 'Corrida, bike, remo')}${tile('sheet', 'builder', 'target', 'Montar', 'Músculos e tempo')}${tile('food', 0, 'food', 'Nutrição', 'Calorias e macros')}${tile('photo-add', undefined, 'camera', 'Foto', 'Registrar evolução')}</div></main>`;
}

/* ---------- treino ---------- */
function begin(w, planned) {
  if (s.active) { toast('Termine o treino em andamento primeiro.'); return; }
  closeSheet(); Object.assign(ui, { tab: 'treino', ex: null, session: null, work: 'list', day: null });
  patch({ active: { cardio: [], ...structuredClone(w), id: S.uid(), start: Date.now(), planned, restEnd: 0 } }); scrollTo(0, 0); keepAwake();
}
const allSets = (e) => [...(e.warm || []), ...e.sets];
const openSets = (e) => e.sets.filter((x) => !x.done).length;
const current = () => s.active || s.next;
/** Edita o treino em andamento ou, antes de começar, o próximo. */
const editW = (fn, draw = true) => { const k = s.active ? 'active' : 'next', w = structuredClone(s[k]); fn(w); patch({ [k]: w }, draw); };
const doneOnly = (w) => ({ ...w, exercises: w.exercises.map((e) => ({ ...e, sets: e.sets.filter((x) => x.done) })) });

function overview() {
  const live = !!s.active, w = current(), scores = E.strength(s).byExercise;
  const row = (e, i) => {
    const ex = BY_ID[e.id], done = e.sets.length - openSets(e), full = done === e.sets.length && done > 0;
    return `<li class="exrow ${e.ss ? 'linked' : ''}"><button class="item" ${live ? act('exercise', i) : act('ex', e.id)}><span class="pic">${thumb(ex)}${done ? `<i class="${full ? 'full' : ''}">${icon('check')}</i>` : ''}</span><span class="grow">${scores[e.id] ? `<span class="small"><span class="lime" aria-hidden="true">⬢</span> ${scores[e.id]}</span><br>` : ''}<strong>${esc(ex.name)}</strong><br><span class="small ${done ? 'ok' : 'muted'}">${done && !full ? `${done} de ${e.sets.length} feitas` : loadText(e)}</span></span></button>
    ${s.favorites.includes(e.id) ? `<span style="width:18px;color:var(--danger)">${icon('heart')}</span>` : ''}<button class="dots" ${act('menu', i)} aria-label="Opções de ${esc(ex.name)}">${icon('dots')}</button></li>`;
  };
  return `<main>${top(live ? esc(w.name) : 'Próximo treino', live ? round('close', 'Descartar treino', 'sheet', 'discard', 'warn') : round('dots', 'Opções', 'sheet', 'next'), 'minimize')}
  ${live ? `<div class="stats"><div><small>Duração</small><span class="num live" data-elapsed></span></div><div><small>Energia</small><span class="num" data-kcal></span></div><div><small>Volume</small><span class="num">${fmt(E.volume(doneOnly(w)), 0)} kg</span></div></div>` : `<div class="center stack tight"><h2 style="font-size:24px">${esc(w.name)}</h2><p class="muted">${line(w, E.workoutMinutes(w))}</p></div>`}
  <div class="row"><h2 class="grow">${plural(w.exercises.length, 'exercício', 'exercícios')}</h2><button class="btn quiet mini" ${act('add')}>+ Adicionar</button></div>
  ${w.exercises.length ? `<ul class="list" style="display:grid;gap:4px">${w.exercises.map(row).join('')}</ul>` : `<p class="muted">${live ? 'Adicione o primeiro exercício para começar.' : 'Nenhum exercício combina com seus equipamentos e músculos escolhidos. Revise o plano.'}</p>`}
  ${live ? `<div class="sec"><h2>Cardio</h2><button class="link" ${act('sheet', 'cardio')}>Adicionar</button></div>${w.cardio?.length ? `<ul class="list">${w.cardio.map((c, i) => `<li class="row"><span class="item"><span><strong>${CARDIO[c.type]}</strong><br><span class="small muted">${cardioText(c)}</span></span></span><button class="dots" ${act('del-cardio', i)} aria-label="Remover ${CARDIO[c.type]}">${icon('close')}</button></li>`).join('')}</ul>` : ''}` : ''}</main>
  <div class="dock"><div data-dock="${live ? 'list' : 'start'}">${live ? '' : `<button class="btn primary" ${act('start')} ${w.exercises.length ? '' : 'disabled'}>Começar treino</button>`}</div></div>`;
}
function exercise() {
  const i = ui.work, e = s.active.exercises[i], ex = BY_ID[e.id], body = isBody(e.id), warm = e.warm || [], score = E.strength(s).byExercise[e.id], fav = s.favorites.includes(e.id);
  const nowWarm = warm.findIndex((x) => !x.done), nowSet = nowWarm < 0 ? e.sets.findIndex((x) => !x.done) : -1;
  const row = (x, j, list, now) => { const what = list === 'warm' ? 'aquecimento' : 'série'; return `<div class="set ${body ? 'nokg' : ''} ${x.done ? 'done' : now ? 'now' : ''}"><button class="mark" ${act('check', `${i}:${list}:${j}`)} aria-pressed="${x.done}" aria-label="Marcar ${what} ${j + 1}">${x.done ? icon('check') : x.drop ? 'D' : j + 1}</button><input inputmode="numeric" aria-label="Repetições, ${what} ${j + 1}" data-set="${i}:${list}:${j}:reps" value="${x.reps}">${body ? '' : `<input inputmode="decimal" aria-label="Carga em kg, ${what} ${j + 1}" data-set="${i}:${list}:${j}:kg" value="${fmt(x.kg, 2)}">`}</div>`; };
  const headRow = `<div class="set head ${body ? 'nokg' : ''}" aria-hidden="true"><span>Série</span><span>Reps</span>${body ? '' : `<span>${ex.load === 'halter' ? 'kg por halter' : 'kg'}</span>`}</div>`;
  const pairOf = e.ss && s.active.exercises.find((x, k) => k !== i && x.ss === e.ss), cur = e.sets.find((x) => !x.done) || e.sets[0];
  return `<main>${hero(ex, 'open')}
  <div class="extitle"><h1>${esc(ex.name)}</h1><button class="dots" ${act('heart', e.id)} aria-pressed="${fav}" aria-label="Priorizar no plano" style="${fav ? 'color:var(--danger)' : ''}">${icon('heart')}</button><button class="dots" ${act('menu', i)} aria-label="Mais opções">${icon('dots')}</button></div>
  <div class="chipbar">${score ? `<span class="c"><span class="lime" aria-hidden="true">⬢</span>${score} pontos</span>` : ''}<button ${act('why', i)}>${icon('bolt')}Por que esta carga?</button><button ${act('sheet', 'rest')}>${icon('timer')}${clock(e.target.rest)}</button><button ${act('sheet', 'video')}>${icon('play')}Vídeo</button><button ${act('sheet', 'how')}>${icon('help')}Como fazer</button><button ${act('swap', i)}>Trocar</button></div>
  ${pairOf ? `<p class="small"><strong class="lime">Superset</strong> com ${esc(BY_ID[pairOf.id].name)}. O descanso vem depois dos dois.</p>` : ''}
  ${warm.length ? `<section class="sets"><div class="sec"><h2>Aquecimento</h2><button class="link" ${act('nowarm', i)}>Remover</button></div>${headRow}${warm.map((x, j) => row(x, j, 'warm', j === nowWarm)).join('')}</section>` : ''}
  <section class="sets"><div class="sec"><h2>Séries</h2>${cur?.kg ? `<span class="small muted">Volume ${fmt(E.volume({ exercises: [{ id: e.id, sets: e.sets }] }), 0)} kg</span>` : ''}</div>${headRow}${e.sets.map((x, j) => row(x, j, 'sets', j === nowSet)).join('')}<button class="dash" ${act('set+', i)}>+ Adicionar série</button></section>
  ${cur ? `<div data-bar>${barbell(ex, cur.kg)}</div>` : ''}</main><div class="dock"><div data-dock="exercise"></div></div>`;
}
function dock() {
  const a = s.active; if (!a) return;
  const mm = Math.floor((Date.now() - a.start) / 60000);
  document.querySelectorAll('[data-elapsed]').forEach((t) => { t.textContent = `${mm} min`; });
  const k = $('[data-kcal]'); if (k) k.textContent = `~${E.calories(s.profile.weight, mm)} kcal`;
  const el = $('[data-dock]'); if (!el || el.dataset.dock === 'start') return;
  const left = Math.ceil((a.restEnd - Date.now()) / 1000), e = a.exercises[ui.work], open = e && allSets(e).some((x) => !x.done);
  const mode = a.held ? 'held' : left > 0 ? 'rest' : el.dataset.dock === 'list' ? 'finish' : open ? 'log' : 'next';
  if (el.dataset.mode !== mode) {
    el.dataset.mode = mode;
    el.innerHTML = { held: `<div class="restbar"><button ${act('resume')}><strong class="lime">Retomar</strong></button><button ${act('rest', -15)}>−15 s</button><span class="num" data-rest role="timer"></span><button ${act('rest', 15)}>+15 s</button>${round('stop', 'Pular descanso', 'rest', 0)}</div>`,
      rest: `<div class="restbar"><strong class="small lime">Descanso</strong><button ${act('rest', -15)}>−15 s</button><span class="num" data-rest role="timer"></span><button ${act('rest', 15)}>+15 s</button>${round('stop', 'Pular descanso', 'rest', 0)}</div>`,
      finish: `<button class="btn primary" ${act('finish')}>Terminar treino</button>`, log: `<button class="btn primary" ${act('log')}>Registrar série</button>${round('all', 'Registrar todas as séries', 'log-all')}`, next: `<button class="btn primary" ${act('onward')}>${a.exercises.some(openSets) ? 'Próximo exercício' : 'Ver treino'}</button>` }[mode];
  }
  if (a.held) $('[data-rest]').textContent = clock(Math.ceil(a.held.left / 1000));
  else if (left > 0) $('[data-rest]').textContent = clock(left);
}
/* O descanso é uma faixa de áudio em silêncio que termina com o aviso. Enquanto ela toca, o celular mostra o player
   na tela bloqueada, com o tempo e os botões. A faixa é sempre a mesma: mudar o descanso só muda o ponto dela. */
const track = new Audio(), LEN = 900, TAIL = 1; let trackEnd = 0, trackOn = false, trackKind = null;
function restTrack(sound) {
  const rate = 8000, n = (LEN + TAIL) * rate, h = new Uint8Array(44), v = new DataView(h.buffer), tag = (o, x) => [...x].forEach((c, i) => { h[o + i] = c.charCodeAt(0); });
  tag(0, 'RIFF'); v.setUint32(4, 36 + n, true); tag(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); tag(36, 'data'); v.setUint32(40, n, true);
  const quiet = new Uint8Array(rate).fill(128), tail = new Uint8Array(TAIL * rate).fill(128);
  if (sound) for (const at of [0, 0.24, 0.48]) for (let i = 0; i < 0.16 * rate; i++) tail[Math.round(at * rate) + i] = 128 + 90 * Math.sin((i / rate) * 2 * Math.PI * 880);
  return new Blob([h, ...Array(LEN).fill(quiet), tail], { type: 'audio/wav' });
}
const beginRest = (a, ms) => { const now = Date.now(); a.held = null; a.restEnd = ms ? now + ms : 0; a.restStart = now; };
function moveRest(a, sec) {
  if (!sec) { beginRest(a, 0); return; }
  const max = LEN * 1000;
  if (a.held) a.held.left = Math.min(max, Math.max(1000, a.held.left + sec * 1000));
  else if (a.restEnd > Date.now()) a.restEnd = Math.min(Date.now() + max, Math.max(Date.now() + 1200, a.restEnd + sec * 1000));
}
function holdRest(a) { const now = Date.now(); if (!a.held && a.restEnd - now > 1000) { a.held = { left: a.restEnd - now, at: now }; a.restEnd = 0; } }
function resumeRest(a) { const now = Date.now(); if (a.held) { a.restStart = (a.restStart || a.held.at) + now - a.held.at; a.restEnd = now + a.held.left; a.held = null; } }
const media = navigator.mediaSession;
/** O que vem depois do descanso, para ler sem desbloquear. */
function upNext(a) {
  const e = a.exercises[ui.work] && openSets(a.exercises[ui.work]) ? a.exercises[ui.work] : a.exercises.find(openSets), x = e && allSets(e).find((q) => !q.done);
  return x ? `${BY_ID[e.id].name} · ${x.kg ? `${fmt(x.kg)} kg × ` : ''}${x.reps}${x.kg ? '' : ' repetições'}` : a.name;
}
function showRest(title) {
  if (!media || !window.MediaMetadata) return;
  const a = s.active; if (!a) { media.metadata = null; return; }
  media.metadata = new MediaMetadata({ title, artist: upNext(a), album: a.name, artwork: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] });
  const now = a.held ? a.held.at : Date.now(), left = Math.max(0, a.held ? a.held.left : a.restEnd - now) / 1000, gone = Math.max(0, now - (a.restStart || now)) / 1000;
  media.playbackState = a.held ? 'paused' : 'playing';
  try { if (left) media.setPositionState({ duration: gone + left, position: gone, playbackRate: 1 }); } catch { /* aparelho sem barra de tempo */ }
}
const seekRest = () => { const left = (trackEnd - Date.now()) / 1000; if (left > 0) track.currentTime = LEN - Math.min(LEN, left); };
track.addEventListener('loadedmetadata', seekRest);
function syncRest() {
  const a = s.active, end = a?.restEnd || 0, left = (end - Date.now()) / 1000;
  if (a?.held) { trackEnd = 0; trackOn = false; if (!track.paused) track.pause(); showRest('Descanso em pausa'); return; }
  /* Sem o player, o app se mistura à música em vez de interrompê-la. */
  try { if (navigator.audioSession) navigator.audioSession.type = s.profile?.lockPlayer ? 'playback' : 'ambient'; } catch { /* opcional */ }
  if (!a && media) media.metadata = null;
  if (end === trackEnd) return;
  trackEnd = end;
  if (left < 1 || !s.profile?.lockPlayer) { trackOn = false; track.pause(); if (media) { media.metadata = null; media.playbackState = 'none'; } return; }
  const kind = !!s.profile?.sound;
  if (trackKind !== kind) { if (track.src) URL.revokeObjectURL(track.src); track.src = URL.createObjectURL(restTrack(kind)); trackKind = kind; }
  seekRest();
  if (track.paused) track.play().then(() => { trackOn = true; showRest('Descanso'); }, () => { trackOn = false; });
  showRest('Descanso');
}
track.addEventListener('ended', () => { trackOn = false; if (s.active && !s.active.held && !s.active.restEnd) { showRest('Hora da próxima série'); if (media) media.playbackState = 'paused'; } });
/** Muda o descanso a partir da tela bloqueada, sem depender da tela aberta no app. */
function fromLock(fn) { if (!s.active) return; const a = structuredClone(s.active); fn(a); commit({ ...s, active: a }, false); dock(); }
const onLock = (name, fn) => { try { media?.setActionHandler(name, fn); } catch { /* botão que este aparelho não tem */ } };
onLock('seekbackward', (d) => fromLock((a) => moveRest(a, -(d?.seekOffset || 15))));
onLock('seekforward', (d) => fromLock((a) => moveRest(a, d?.seekOffset || 15)));
onLock('pause', () => fromLock(holdRest));
onLock('play', () => fromLock(resumeRest));
onLock('stop', () => fromLock((a) => beginRest(a, 0)));
onLock('seekto', (d) => fromLock((a) => { if (a.restEnd > Date.now()) a.restEnd = Math.max(Date.now() + 1200, a.restEnd - (d.seekTime * 1000 - (Date.now() - a.restStart))); }));
let audio;
function beep() {
  navigator.vibrate?.([200, 100, 200]);
  if (trackOn) return;
  if (!s.profile.sound || !audio) return;
  [0, 0.22].forEach((d) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.2, audio.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d + 0.18); o.connect(g).connect(audio.destination); o.start(audio.currentTime + d); o.stop(audio.currentTime + d + 0.2); });
}
setInterval(() => {
  if (!s.active) return;
  if (s.active.restEnd && s.active.restEnd <= Date.now()) { if (Date.now() - s.active.restEnd < 5000) beep(); s.active.restEnd = trackEnd = 0; S.save(s); }
  dock();
}, 250);
let lock;
async function keepAwake() { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* opcional */ } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && s.active) { keepAwake(); dock(); } });

function runTemplate(t) {
  const seen = {}, ids = t.ids.filter((x) => BY_ID[x]);
  begin({ name: t.name, muscles: [...new Set(ids.map((x) => BY_ID[x].muscle))], exercises: ids.map((x, i) => { const m = BY_ID[x].muscle; seen[m] = (seen[m] ?? -1) + 1; return E.makeEntry(s, BY_ID[x], seen[m], i === 0); }) }, false);
}
const doneCount = (e) => e.sets.filter((x) => x.done).length;
function onward(a, i) { const n = a.exercises.findIndex((e, k) => k > i && openSets(e)), f = a.exercises.findIndex((e) => openSets(e)); ui.work = n >= 0 ? n : f >= 0 ? f : 'list'; }
function check(i, list, j) {
  let ask = false, moved = false;
  editW((a) => {
    const e = a.exercises[i], x = e[list][j]; x.done = !x.done;
    if (!x.done) { beginRest(a, 0); return; }
    if (!(x.reps > 0)) { x.done = false; toast('Informe as repetições antes de marcar.'); return; }
    if (list === 'warm') { beginRest(a, 45000); return; }
    const next = e.sets[j + 1], p = e.ss ? a.exercises.findIndex((q, k) => k !== i && q.ss === e.ss) : -1, partner = a.exercises[p];
    const goPartner = partner && openSets(partner) && doneCount(partner) < doneCount(e);
    beginRest(a, goPartner || (next?.drop && !next.done) || a.exercises.every((q) => !openSets(q)) ? 0 : e.target.rest * 1000);
    if (!openSets(e)) ask = s.profile.askEffort && e.rir == null;
    if (ask) return;
    if (goPartner) { ui.work = p; moved = true; } else if (!openSets(e)) { onward(a, i); moved = true; } else if (partner && openSets(partner)) { ui.work = Math.min(i, p); moved = ui.work !== i; }
  });
  if (ask) openSheet('effort', i); else if (moved) scrollTo(0, 0);
}
const usedIds = () => (ui.swap?.mode === 'draft' ? ui.draft : current()).exercises.map((e) => e.id);
function closeWorkout() {
  const { state, session } = E.finish(s); ui.work = null; lock?.release?.(); commit(state); scrollTo(0, 0); openSheet('summary', session.id);
}

/* ---------- progresso ---------- */
function lineChart(points, unit, label) {
  if (points.length < 2) return '<p class="muted small">O gráfico aparece a partir do segundo registro.</p>';
  const W = 340, H = 150, l = 36, r = 10, t = 10, b = 24, ys = points.map((p) => p.y);
  let lo = Math.min(...ys), hi = Math.max(...ys); const pad = (hi - lo) * 0.15 || hi * 0.05 || 1; lo = Math.max(0, lo - pad); hi += pad;
  const t0 = points[0].x, t1 = points[points.length - 1].x, X = (v) => l + ((v - t0) / (t1 - t0 || 1)) * (W - l - r), Y = (v) => t + (1 - (v - lo) / (hi - lo)) * (H - t - b);
  const tip = (p) => `${date(p.x)}: ${fmt(p.y)} ${unit}`;
  return `<div><svg class="chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(label)}">
    ${[lo, (lo + hi) / 2, hi].map((v) => `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--border)"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v, hi - lo < 4 ? 1 : 0)}</text>`).join('')}
    <text x="${l}" y="${H - 4}">${date(t0)}</text><text x="${W - r}" y="${H - 4}" text-anchor="end">${date(t1)}</text>
    <polyline fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" points="${points.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')}"/>
    ${points.map((p) => `<g class="pt" tabindex="0" role="img" aria-label="${tip(p)}" data-tip="${tip(p)}"><circle class="dot" cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/><circle class="hit" cx="${X(p.x)}" cy="${Y(p.y)}" r="16"/></g>`).join('')}</svg>
    <p class="small muted readout" data-readout>${tip(points[points.length - 1])}</p></div>`;
}
function progress() {
  const st = E.strength(s), rec = E.recovery(s), sets = E.weeklySets(s), max = Math.max(12, ...Object.values(sets));
  const score = s.sessions.map((w) => ({ x: w.end, y: E.strength(s, w.end).total })).filter((p) => p.y != null);
  const meter = (m, w, txt, low) => `<div class="mrow"><span>${MUSCLES[m]}</span><div class="meter"><i class="${low ? 'low' : ''}" style="width:${Math.min(100, w)}%"></i></div><span class="num right">${txt}</span></div>`;
  const fills = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, rec[m] < 60 ? ['var(--warn)', 0.95] : ['var(--accent)', 0.3 + ((rec[m] - 60) / 40) * 0.6]]));
  const pts = s.body.filter((b) => b[ui.metric]).sort((a, b) => a.at - b.at).map((b) => ({ x: b.at, y: b[ui.metric] })), [ml, mu] = MEASURES[ui.metric];
  return `<main><h1>Progresso</h1>
  <section class="card stack"><h2>Índice de força</h2>${st.total == null ? '<p class="muted">Registre um treino com barra ou halteres para ver seu índice.</p>' : `<div class="row"><span class="num big">${st.total}</span><div><strong class="lime">${E.scoreLevel(st.total)}</strong><p class="small muted">100 é a referência para seu peso e sexo. Conta barra e halteres dos últimos 90 dias.</p></div></div>${lineChart(score, 'pontos', 'Índice de força ao longo do tempo')}<div>${Object.entries(st.byMuscle).sort((a, b) => b[1] - a[1]).map(([m, v]) => meter(m, v / 1.5, v)).join('')}</div>`}</section>
  <section class="card stack"><div class="row"><h2 class="grow">Recuperação</h2><button class="btn quiet mini" ${act('sheet', 'recovery')}>Corrigir</button></div>${bodyFills(fills, 'Mapa de recuperação muscular. Os valores estão na lista abaixo.')}<p class="small muted">Laranja: ainda cansado. Verde mais vivo: mais descansado.</p><div>${Object.keys(MUSCLES).map((m) => meter(m, rec[m], rec[m] + '%', rec[m] < 60)).join('')}</div></section>
  <section class="card stack"><h2>Séries nesta semana</h2><div>${Object.keys(MUSCLES).map((m) => meter(m, (sets[m] / max) * 100, sets[m])).join('')}</div></section>
  <section class="card stack"><div class="row"><h2 class="grow">Medidas</h2><button class="btn quiet mini" ${act('sheet', 'measure')}>Registrar</button></div>${field('metric', 'Mostrar', select('metric', 'data-ui="metric"', Object.fromEntries(Object.entries(MEASURES).map(([k, [l]]) => [k, l])), ui.metric))}${pts.length ? `<p><span class="num" style="font-size:28px">${fmt(pts[pts.length - 1].y)}</span> ${mu}</p>${lineChart(pts, mu, ml + ' ao longo do tempo')}` : '<p class="muted small">Nenhum registro desta medida.</p>'}</section>
  <section class="card stack"><div class="row"><h2 class="grow">Fotos</h2><button class="btn quiet mini" ${act('photo-add')}>Adicionar</button></div><div data-photos></div><p class="small muted">Ficam só neste aparelho e entram na cópia de segurança.</p></section>
  <section class="card stack"><div class="row"><h2 class="grow">Histórico</h2><button class="btn quiet mini" ${act('past')}>Registrar antigo</button></div>${s.sessions.length ? `<ul class="list">${[...s.sessions].reverse().map((w) => `<li><button class="item" ${act('session', w.id)}><span class="grow"><strong>${esc(w.name)}</strong><br><span class="small muted">${date(w.end, { weekday: 'short', day: 'numeric', month: 'short' })} · ${mins(w)} min${w.exercises.length ? ` · ${fmt(E.volume(w), 0)} kg` : ''}</span></span>${w.prs.length ? `<span class="small lime"><strong>${plural(w.prs.length, 'recorde', 'recordes')}</strong></span>` : ''}${icon('next', 'chev')}</button></li>`).join('')}</ul>` : '<p class="muted">Seus treinos concluídos aparecem aqui.</p>'}</section></main>`;
}
const stats = (w) => `<div class="stats"><div><small>Duração</small><span class="num">${mins(w)} min</span></div><div><small>Séries</small><span class="num">${count(w)}</span></div><div><small>Volume</small><span class="num">${fmt(E.volume(w), 0)} kg</span></div></div>`;
function sessionView() {
  const w = s.sessions.find((x) => x.id === ui.session); if (!w) { ui.session = null; return progress(); }
  return `<main>${top(esc(w.name), round('dots', 'Opções', 'sheet', 'session'))}<p class="muted center">${cap(date(w.end, { weekday: 'long', day: 'numeric', month: 'long' }))}</p>${stats(w)}
  <ul class="list">${w.exercises.map((e) => `<li class="item" style="gap:14px"><span class="pic">${BY_ID[e.id] ? thumb(BY_ID[e.id]) : ''}</span><span><strong>${esc(BY_ID[e.id]?.name || 'Exercício removido')}</strong>${w.prs.includes(e.id) ? ' <strong class="small lime">Recorde</strong>' : ''}<br><span class="small muted">${e.sets.map((x) => setText(e.id, x)).join(' · ')}</span></span></li>`).join('')}${(w.cardio || []).map((c) => `<li class="item"><span><strong>${CARDIO[c.type]}</strong><br><span class="small muted">${cardioText(c)}</span></span></li>`).join('')}</ul>
  ${field('note', 'Anotação', `<input id="note" data-note="${w.id}" maxlength="280" value="${esc(s.notes[w.id] || '')}" placeholder="Como foi o treino?">`)}<button class="btn primary block" ${act('share', w.id)}>Compartilhar</button><button class="btn quiet block" ${act('edit')}>Editar treino</button></main>`;
}
/* ---------- feed ---------- */
/** Semanas seguidas com a meta cumprida. A atual só conta depois de cumprida. */
function streak() {
  const by = {}; s.sessions.filter((w) => w.exercises.length).forEach((w) => { const k = new Date(E.weekStart(w.end)).toDateString(); by[k] = (by[k] || 0) + 1; });
  const d = new Date(E.weekStart(Date.now())), ok = () => (by[d.toDateString()] || 0) >= s.profile.days; let n = ok() ? 1 : 0;
  for (d.setDate(d.getDate() - 7); ok(); d.setDate(d.getDate() - 7)) n++;
  return n;
}
const month = (back) => { const d = new Date(), a = new Date(d.getFullYear(), d.getMonth() - back, 1).getTime(), b = new Date(d.getFullYear(), d.getMonth() - back + 1, 1).getTime(), ws = s.sessions.filter((w) => w.end >= a && w.end < b); return { n: ws.length, vol: ws.reduce((x, w) => x + E.volume(w), 0), time: ws.reduce((x, w) => x + mins(w), 0), prs: ws.reduce((x, w) => x + w.prs.length, 0) }; };
function medals() {
  const n = s.sessions.length, vol = s.sessions.reduce((x, w) => x + E.volume(w), 0) / 1000, prs = s.sessions.reduce((x, w) => x + w.prs.length, 0), st = streak();
  return [[1, 'Primeiro treino', n], [10, '10 treinos', n], [50, '50 treinos', n], [100, '100 treinos', n], [10, '10 toneladas', vol], [100, '100 toneladas', vol], [500, '500 toneladas', vol], [5, '5 recordes', prs], [25, '25 recordes', prs], [4, '4 semanas seguidas', st], [12, '12 semanas seguidas', st]].map(([goal, label, v]) => ({ label, goal, v: Math.min(goal, v) }));
}
function feed() {
  const a = month(0), b = month(1), n = streak(), ms = medals(), won = ms.filter((m) => m.v >= m.goal), nextUp = ms.filter((m) => m.v < m.goal).sort((x, y) => y.v / y.goal - x.v / x.goal).slice(0, 2);
  const row = (l, x, y, u = '') => `<li class="row" style="min-height:48px"><span class="grow">${l}</span><span class="small muted">${fmt(y, 0)}${u}</span><strong class="num ${x > y ? 'lime' : ''}" style="min-width:86px;text-align:right">${fmt(x, 0)}${u}</strong></li>`;
  return `<main><h1>Feed</h1><section class="card row"><span class="num big">${n}</span><div><h2>${n === 1 ? 'semana seguida' : 'semanas seguidas'}</h2><p class="small muted">Com a meta de ${plural(s.profile.days, 'treino', 'treinos')} cumprida.</p></div></section>
  <section class="card stack tight"><div class="row"><h2 class="grow">Você contra você</h2><span class="small muted">Mês passado</span><span class="small" style="min-width:86px;text-align:right">Este mês</span></div><ul class="list">${row('Treinos', a.n, b.n)}${row('Volume', a.vol, b.vol, ' kg')}${row('Tempo', a.time, b.time, ' min')}${row('Recordes', a.prs, b.prs)}</ul></section>
  <section class="card stack"><h2>Conquistas</h2>${won.length ? `<div class="chips">${won.map((m) => `<span class="tag">${m.label}</span>`).join('')}</div>` : ''}${nextUp.map((m) => `<div class="stack tight"><div class="row small"><span class="grow">${m.label}</span><span class="muted">${fmt(m.v, 1)} de ${m.goal}</span></div><div class="meter"><i style="width:${(m.v / m.goal) * 100}%"></i></div></div>`).join('')}</section>
  <h2>Atividade</h2>${s.sessions.length ? [...s.sessions].reverse().slice(0, 30).map((w) => `<article class="card stack"><div class="row">${s.me.photo ? `<img class="badge" src="${esc(s.me.photo)}" alt="">` : `<span class="badge" aria-hidden="true">${icon('treino')}</span>`}<div class="grow"><h3>${esc(w.name)}</h3><p class="small muted">${cap(date(w.end, { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div><button class="dots" ${act('share', w.id)} aria-label="Compartilhar ${esc(w.name)}">${icon('share')}</button></div>${s.notes[w.id] ? `<p>${esc(s.notes[w.id])}</p>` : ''}${stats(w)}${w.prs.length ? `<p class="small"><strong class="lime">${plural(w.prs.length, 'recorde', 'recordes')}</strong> ${w.prs.map((id) => esc(BY_ID[id]?.name || '')).join(', ')}</p>` : ''}<button class="btn quiet" ${act('session', w.id)}>Ver treino</button></article>`).join('') : '<p class="muted">Seus treinos concluídos aparecem aqui.</p>'}</main>`;
}
async function shareCard(w) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350;
  const put = (t, y, size, color, weight = 700) => { x.fillStyle = color; x.font = `${weight} ${size}px system-ui, sans-serif`; while (x.measureText(t).width > 920 && size > 24) x.font = `${weight} ${size -= 2}px system-ui, sans-serif`; x.fillText(t, 80, y); };
  x.fillStyle = '#0c0c0d'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#c9f24b'; x.fillRect(80, 90, 120, 12);
  put(w.name, 200, 84, '#f6f6f7'); put(cap(date(w.end, { weekday: 'long', day: 'numeric', month: 'long' })), 262, 38, '#a6a6ae', 400);
  [[`${mins(w)} min`, 'Duração'], [String(count(w)), 'Séries'], [`${fmt(E.volume(w), 0)} kg`, 'Volume']].forEach(([v, l], i) => { x.textAlign = 'left'; x.fillStyle = '#c9f24b'; x.font = '700 60px system-ui, sans-serif'; x.fillText(v, 80 + i * 320, 400, 300); x.fillStyle = '#a6a6ae'; x.font = '400 32px system-ui, sans-serif'; x.fillText(l, 80 + i * 320, 446); });
  w.exercises.slice(0, 9).forEach((e, i) => { const best = [...e.sets].sort((a, b) => E.e1rm(b.kg || 1, b.reps) - E.e1rm(a.kg || 1, a.reps))[0]; put(BY_ID[e.id]?.name || 'Exercício', 560 + i * 80, 38, '#f6f6f7', 600); x.textAlign = 'left'; put(`${plural(e.sets.length, 'série', 'séries')} · melhor ${setText(e.id, best)}${w.prs.includes(e.id) ? ' · recorde' : ''}`, 594 + i * 80, 28, '#a6a6ae', 400); });
  return new File([await new Promise((ok) => c.toBlob(ok, 'image/png'))], 'treino.png', { type: 'image/png' });
}

/* ---------- nutrição ---------- */
const dayOf = (back) => { const d = new Date(); d.setDate(d.getDate() - back); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const macros = (x) => `${fmt(x.kcal, 0)} kcal · P ${fmt(x.p, 0)} · C ${fmt(x.c, 0)} · G ${fmt(x.f, 0)} g`;
const goals = () => ({ ...targets(s.profile, s.diet), ...(s.diet.kcal ? { kcal: s.diet.kcal } : {}) });
function nutrition() {
  if (!s.diet) return `<main>${top('Nutrição')}<p class="muted">Para calcular sua meta de calorias e macros, faltam três informações.</p>${dietForm({ height: '', age: '', aim: 'manter' })}</main>`;
  const day = dayOf(ui.day), list = s.food.filter((e) => e.day === day), t = sum(list), g = goals(), pct = Math.min(1, t.kcal / g.kcal), left = g.kcal - t.kcal;
  const name = ui.day === 0 ? 'Hoje' : ui.day === 1 ? 'Ontem' : cap(date(new Date(day + 'T12:00').getTime(), { weekday: 'short', day: 'numeric', month: 'short' }));
  const bar = (l, k) => `<div class="mrow"><span>${l}</span><div class="meter"><i class="${t[k] > g[k] * 1.1 ? 'low' : ''}" style="width:${Math.min(100, (t[k] / (g[k] || 1)) * 100)}%"></i></div><span class="num right small">${fmt(t[k], 0)}/${fmt(g[k], 0)}</span></div>`;
  const past = [6, 5, 4, 3, 2, 1, 0].map((b) => ({ b, v: sum(s.food.filter((e) => e.day === dayOf(b))).kcal })), avg = past.filter((x) => x.v);
  return `<main>${top('Nutrição', round('sliders', 'Ajustar meta', 'sheet', 'diet'))}<div class="row">${round('back', 'Dia anterior', 'food', ui.day + 1)}<h2 class="grow center">${name}</h2><button class="round" ${act('food', ui.day - 1)} aria-label="Próximo dia" ${ui.day ? '' : 'disabled style="opacity:.35"'}>${icon('next')}</button></div>
  <section class="card stack"><div class="row" style="gap:20px"><svg width="116" height="116" viewBox="0 0 116 116" aria-hidden="true"><circle cx="58" cy="58" r="50" fill="none" stroke="var(--border)" stroke-width="10"/><circle cx="58" cy="58" r="50" fill="none" stroke="${left < -g.kcal * 0.1 ? 'var(--warn)' : 'var(--accent)'}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${pct * 314.2} 320" transform="rotate(-90 58 58)"/></svg><div><p class="num" style="font-size:34px;line-height:1.1">${fmt(Math.abs(left), 0)}</p><p class="muted">kcal ${left >= 0 ? 'restantes' : 'acima da meta'}</p><p class="small muted">${fmt(t.kcal, 0)} de ${fmt(g.kcal, 0)}</p></div></div><div>${bar('Proteína (g)', 'p')}${bar('Carbo (g)', 'c')}${bar('Gordura (g)', 'f')}</div></section>
  ${Object.entries(MEALS).map(([k, l]) => { const es = list.filter((e) => e.meal === k); return `<section class="card stack tight"><div class="row"><div class="grow"><h2>${l}</h2>${es.length ? `<p class="small muted">${macros(sum(es))}</p>` : ''}</div><button class="btn quiet mini" ${act('food-add', k)} aria-label="Adicionar em ${l}">+ Adicionar</button></div>${es.length ? `<ul class="list">${es.map((e) => `<li class="row"><button class="item" ${act('food-edit', e.id)}><span><strong>${esc(e.name)}</strong><br><span class="small muted">${fmt(e.g, 0)} g · ${macros(e)}</span></span></button><button class="dots" ${act('food-del', e.id)} aria-label="Remover ${esc(e.name)}">${icon('close')}</button></li>`).join('')}</ul>` : ''}</section>`; }).join('')}
  <section class="card stack"><h2>Últimos 7 dias</h2><div class="days" role="img" aria-label="Calorias por dia: ${past.map((x) => fmt(x.v, 0)).join(', ')}">${past.map((x) => `<span><i style="height:${Math.min(100, (x.v / (g.kcal * 1.3)) * 100)}%"></i><small>${date(new Date(dayOf(x.b) + 'T12:00').getTime(), { weekday: 'narrow' })}</small></span>`).join('')}</div><p class="small muted">${avg.length ? `Média de ${fmt(avg.reduce((x, y) => x + y.v, 0) / avg.length, 0)} kcal nos dias registrados.` : 'Nada registrado ainda.'}</p></section>
  <p class="small muted">Metas e valores são estimativas e não substituem um nutricionista. A busca de produtos usa o Open Food Facts.</p></main>`;
}
const dietForm = (d) => `<div class="two">${field('di-h', 'Altura (cm)', `<input id="di-h" inputmode="numeric" value="${esc(d.height)}">`)}${field('di-a', 'Idade', `<input id="di-a" inputmode="numeric" value="${esc(d.age)}">`)}</div>${field('di-g', 'Objetivo', select('di-g', '', AIMS, d.aim))}${s.diet ? field('di-k', 'Meta própria de calorias (opcional)', `<input id="di-k" inputmode="numeric" value="${esc(d.kcal || '')}" placeholder="${targets(s.profile, s.diet).kcal}">`) : ''}<button class="btn primary block" ${act('diet-save')}>${s.diet ? 'Salvar meta' : 'Calcular minha meta'}</button>`;
const foodRow = (f, k) => `<li><button class="item" ${act('food-pick', k)}><span><strong>${esc(f.name)}</strong><br><span class="small muted">100 g: ${macros(f)}</span></span></button></li>`;
/** Lista mostrada na folha de busca: recentes, seus alimentos, tabela e produtos encontrados. */
let shown = [];
function foodList(q) {
  const recent = [...new Map([...s.food].reverse().map((e) => [e.name, e.base])).values()];
  shown = q ? [...(ui.found || []), ...[...s.foods, ...recent, ...FOODS].filter((f, i, a) => plain(f.name).includes(plain(q)) && a.findIndex((x) => x.name === f.name) === i)] : [...recent.slice(0, 8), ...FOODS.filter((f) => !recent.some((x) => x.name === f.name))];
  return shown.length ? `<ul class="list">${shown.slice(0, 60).map(foodRow).join('')}</ul>` : '<p class="muted">Não está na lista básica. Procure em produtos ou crie o alimento.</p>';
}

/* editor de treino concluído ou antigo */
function editor() {
  const d = ui.draft;
  return `<main>${top(d.id ? 'Editar treino' : 'Treino antigo', '<span></span>', 'draft-cancel')}
  ${field('d-name', 'Nome', `<input id="d-name" data-draft="name" maxlength="50" value="${esc(d.name)}">`)}${field('d-at', 'Início', `<input id="d-at" type="datetime-local" data-draft="at" max="${localISO(Date.now())}" value="${d.at}">`)}${field('d-min', 'Duração (min)', `<input id="d-min" inputmode="numeric" data-draft="min" value="${d.min}">`)}
  ${d.exercises.map((e, i) => { const body = isBody(e.id); return `<section class="card sets"><div class="row"><h2 class="grow">${esc(BY_ID[e.id]?.name || 'Exercício removido')}</h2><button class="dots" ${act('d-remove', i)} aria-label="Remover ${esc(BY_ID[e.id]?.name || 'exercício')}">${icon('close')}</button></div><div class="set head ed ${body ? 'nokg' : ''}" aria-hidden="true"><span></span><span>Reps</span>${body ? '' : '<span>kg</span>'}<span></span></div>${e.sets.map((x, j) => `<div class="set ed ${body ? 'nokg' : ''}"><span class="center num">${x.drop ? 'D' : j + 1}</span><input inputmode="numeric" aria-label="Repetições, série ${j + 1}" data-ed="${i}:${j}:reps" value="${x.reps}">${body ? '' : `<input inputmode="decimal" aria-label="Carga, série ${j + 1}" data-ed="${i}:${j}:kg" value="${fmt(x.kg, 2)}">`}<button class="dots" ${act('d-del', `${i}:${j}`)} aria-label="Apagar série ${j + 1}">${icon('close')}</button></div>`).join('')}<button class="dash" ${act('d-set', i)}>+ Adicionar série</button></section>`; }).join('')}
  <button class="btn quiet block" ${act('d-add')}>Adicionar exercício</button></main><div class="dock"><div><button class="btn primary" ${act('draft-save')}>Salvar treino</button></div></div>`;
}
function openDraft(w) { ui.draft = w ? { id: w.id, name: w.name, at: localISO(w.start), min: mins(w), exercises: structuredClone(w.exercises) } : { id: null, name: 'Treino', at: localISO(Date.now() - 864e5), min: s.profile.minutes, exercises: [] }; closeSheet(); render(); scrollTo(0, 0); }
function saveDraft() {
  const d = ui.draft, start = new Date(d.at).getTime(), min = Math.round(num(d.min)), old = s.sessions.find((w) => w.id === d.id);
  const exercises = d.exercises.map((e) => ({ ...e, sets: e.sets.filter((x) => x.reps > 0) })).filter((e) => e.sets.length);
  if (!start || !(min > 0 && min <= 600)) return toast('Confira a data e a duração.');
  if (start + min * 60000 > Date.now()) return toast('O treino não pode terminar no futuro.');
  if (!exercises.length && !old?.cardio?.length) return toast('Adicione ao menos um exercício com repetições.');
  const w = { gymId: s.gymId, bodyweight: s.profile.weight, cardio: [], prs: [], ...old, id: d.id || S.uid(), name: d.name.trim() || 'Treino', start, end: start + min * 60000, exercises };
  ui.draft = null; ui.session = w.id; replan(E.saveSession(s, w)); scrollTo(0, 0); toast('Treino salvo');
}
/* fotos */
let shots = [], urls = new Map();
const src = (p) => { if (!urls.has(p.id)) urls.set(p.id, URL.createObjectURL(p.blob)); return urls.get(p.id); };
async function paintPhotos() {
  const el = $('[data-photos]'); if (!el) return;
  try { shots = await S.photos.all(); } catch { el.innerHTML = '<p class="small muted">Este navegador não permite guardar fotos aqui.</p>'; return; }
  el.innerHTML = shots.length ? `${shots.length > 1 ? `<button class="link" ${act('sheet', 'compare')}>Comparar primeira e última</button>` : ''}<div class="photos">${[...shots].reverse().map((p) => `<button ${act('photo', p.id)}><img src="${src(p)}" alt="Foto de ${date(p.at)}"><span class="tiny muted">${date(p.at)}</span></button>`).join('')}</div>` : '<p class="muted small">Tire a primeira para comparar daqui a algumas semanas.</p>';
}
async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(Error('foto'))), 'image/jpeg', 0.85));
}
const chooseFile = (accept, fn) => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => i.files[0] && fn(i.files[0]); i.click(); };

/* ---------- biblioteca ---------- */
const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const matches = (e, q) => !q || plain(e.name + ' ' + MUSCLES[e.muscle]).includes(plain(q));
function results() {
  const list = EXERCISES.filter((e) => !e.archived && (!ui.muscle || e.muscle === ui.muscle) && (!ui.onlyMine || E.available(s, e)) && matches(e, ui.q));
  return list.length ? `<ul class="list">${list.map((e) => `<li><button class="item" style="gap:14px" ${act('ex', e.id)}>${thumb(e)}<span class="grow"><strong>${esc(e.name)}</strong><br><span class="small muted">${MUSCLES[e.muscle]} · ${LOADS[e.load].label}${e.custom ? ' · seu' : ''}${s.favorites.includes(e.id) ? ' · priorizado' : ''}${s.excluded.includes(e.id) ? ' · fora do plano' : ''}</span></span>${icon('next', 'chev')}</button></li>`).join('')}</ul>` : '<p class="muted">Nada encontrado. Tente outro nome ou limpe os filtros.</p>';
}
function library() {
  return `<main><div class="row"><h1 class="grow">Biblioteca</h1><button class="btn quiet mini" ${act('sheet', 'custom')}>Criar</button></div><div class="field"><label for="q" hidden>Buscar</label><input id="q" type="search" value="${esc(ui.q)}" placeholder="Buscar por nome ou músculo" autocomplete="off"></div>
  <div class="chipbar">${[['', 'Todos'], ...Object.entries(MUSCLES)].map(([k, l]) => `<button class="chip" ${act('muscle', k)} aria-pressed="${ui.muscle === k}">${l}</button>`).join('')}</div>
  <label class="switch"><input type="checkbox" data-ui="onlyMine" ${ui.onlyMine ? 'checked' : ''}>Só o que dá para fazer em ${esc(E.activeGym(s).name)}</label><section id="results">${results()}</section></main>`;
}
function detail() {
  const e = BY_ID[ui.ex]; if (!e) { ui.ex = null; return library(); }
  const h = E.history(s, e.id), body = e.load === 'corpo', best = h.length ? Math.max(...h.map((x) => x.best)) : null, fav = s.favorites.includes(e.id), out = s.excluded.includes(e.id), est = E.estimate(s, e);
  return `<main>${hero(e, 'back')}<div class="extitle"><h1>${esc(e.name)}</h1><button class="dots" ${act('fav', e.id)} aria-pressed="${fav}" aria-label="Priorizar no plano" style="${fav ? 'color:var(--danger)' : ''}">${icon('heart')}</button></div>
  <p class="muted">${MUSCLES[e.muscle]}${e.secondary.length ? ` · também ${names(e.secondary).toLowerCase()}` : ''}</p>
  <section class="card stack"><div class="row"><h2 class="grow">Como fazer</h2><button class="btn quiet mini" ${act('sheet', 'video')}>${videoOf(s, e.id) ? 'Ver vídeo' : 'Adicionar vídeo'}</button></div>${bodyPair([e.muscle], e.secondary)}<p>${esc(e.cue)}</p><p class="small muted">Se sentir dor na articulação, pare e troque o exercício.</p></section>
  <section class="card stack"><h2>Seus números</h2><div class="stats" style="grid-template-columns:1fr 1fr"><div><small>${body ? 'Máximo estimado' : '1RM estimada'}</small><span class="num">${body ? `${Math.round(est)} reps` : `${fmt(est)} kg`}</span></div><div><small>${body ? 'Melhor série' : 'Melhor marca'}</small><span class="num">${best ? (body ? `${best} reps` : `${fmt(best)} kg`) : '—'}</span></div></div>
    ${h.length ? lineChart(h.map((x) => ({ x: x.at, y: x.best })), body ? 'repetições' : 'kg', 'Evolução em ' + e.name) : '<p class="muted small">Ainda sem registro. O valor acima é uma estimativa.</p>'}<button class="btn quiet" ${act('sheet', 'est')}>Corrigir ${body ? 'máximo' : '1RM'}</button>
    ${h.length ? `<ul class="list">${h.slice(-5).reverse().map((x) => `<li class="item"><span><strong>${date(x.at)}</strong><br><span class="small muted">${x.sets.map((q) => setText(e.id, q)).join(' · ')}</span></span></li>`).join('')}</ul>` : ''}</section>
  <button class="btn quiet block" ${act('exclude', e.id)} aria-pressed="${out}">${out ? 'Voltar a incluir no plano' : 'Nunca incluir no plano'}</button>${e.custom ? `<button class="btn danger block" ${act('del-custom', e.id)}>Apagar exercício</button>` : ''}</main>`;
}

/* ---------- perfil ---------- */
const splitMap = () => ({ ...Object.fromEntries(Object.entries(SPLITS).map(([k, v]) => [k, v.label + (v.best.includes(s.profile.days) ? ' (indicada)' : '')])), ...Object.fromEntries(s.customSplits.map((x) => [x.id, x.label])) });
function planFields() {
  const p = s.profile, f = (k, l, map, hint) => field('p-' + k, l, select('p-' + k, `data-profile="${k}"`, map, p[k]), hint);
  return `${f('goal', 'Objetivo', GOALS, GOALS[p.goal].hint)}<div class="two">${f('days', 'Dias por semana', Object.fromEntries(DAYS))}${f('minutes', 'Tempo', Object.fromEntries(MINS))}</div>${f('split', 'Divisão', splitMap(), E.splitOf(s).hint)}<button class="btn quiet" ${act('split-new')}>Criar minha divisão</button>${s.customSplits.some((x) => x.id === p.split) ? `<button class="btn quiet" ${act('split-edit', p.split)}>Editar esta divisão</button>` : ''}${f('variety', 'Variedade', VARIETY, VARIETY[p.variety].hint)}${f('level', 'Experiência', LEVELS)}<button class="btn quiet" ${act('sheet', 'focus')}>Priorizar ou excluir músculos</button>`;
}
function settings() {
  const p = s.profile, flag = (k, l, on = true) => `<label class="switch"><input type="checkbox" data-flag="${k}" ${p[k] ?? on ? 'checked' : ''}>${l}</label>`;
  return `<main><h1 hidden>Perfil</h1><div class="me"><button class="face" ${act('me-photo')} aria-label="Escolher sua foto">${s.me.photo ? `<img src="${esc(s.me.photo)}" alt="">` : icon('camera')}</button><div class="grow"><h2>${esc(s.me.name || 'Seu perfil')}</h2><p class="small muted">${plural(s.sessions.length, 'treino registrado', 'treinos registrados')}</p></div><button class="btn quiet mini" ${act('sheet', 'me')}>Editar</button></div><section class="card stack"><h2>Plano</h2>${planFields()}</section>
  <section class="card stack"><h2>Corpo</h2><div class="two">${field('p-weight', 'Peso (kg)', `<input id="p-weight" inputmode="decimal" data-profile="weight" value="${fmt(p.weight)}">`)}${field('p-sex', 'Sexo biológico', select('p-sex', 'data-profile="sex"', Object.fromEntries(SEX), p.sex))}</div></section>
  <section class="card stack"><h2>Academias</h2><ul class="list">${s.gyms.map((g) => `<li><button class="item" ${act('gym-edit', g.id)}><span class="grow"><strong>${esc(g.name)}</strong><br><span class="small muted">${plural(g.equipment.length, 'equipamento', 'equipamentos')}${g.id === s.gymId ? ' · em uso' : ''}</span></span>${icon('next', 'chev')}</button></li>`).join('')}</ul><button class="btn quiet" ${act('gym-new')}>Adicionar academia</button></section>
  <section class="card"><h2>Durante o treino</h2>${flag('warmup', 'Incluir séries de aquecimento')}${flag('askEffort', 'Perguntar o esforço de cada exercício')}${flag('sound', 'Som no fim do descanso')}${flag('lockPlayer', 'Controlar o descanso na tela bloqueada', false)}<p class="small muted">Usa o player do celular, então pausa sua música durante o descanso. Desligado, a música continua e a contagem aparece só com o app aberto.</p>${flag('autoplay', 'Tocar os vídeos sozinhos')}</section>
  <section class="card stack"><h2>Seus dados</h2><p class="muted small">Cada mudança é salva na hora, só neste aparelho, com uma versão por dia dos últimos 14 dias. Guarde uma cópia em arquivo para o caso de trocar ou perder o aparelho.</p><p class="small">${s.backupAt ? `Última cópia em arquivo: ${date(s.backupAt)}` : 'Nenhuma cópia em arquivo ainda'}</p><button class="btn primary" ${act('export')}>Guardar cópia</button><button class="btn quiet" ${act('versions')}>Voltar a um dia anterior</button><button class="btn quiet" ${act('import')}>Restaurar cópia</button><button class="btn danger" ${act('sheet', 'wipe')}>Apagar tudo</button></section>
  <p class="small muted">As sugestões são estimativas e não substituem um profissional de saúde ou de educação física.</p></main>`;
}

/* ---------- folhas ---------- */
const title = (t) => `<div class="row"><h2 id="sheet-title" class="grow" style="font-size:22px">${t}</h2>${round('close', 'Fechar', 'close')}</div>`;
const confirm = (t, d, yes, a) => `${title(t)}<p>${d}</p><button class="btn danger block" ${act(a)}>${yes}</button><button class="btn quiet block" ${act('close')}>Cancelar</button>`;
const menu = (items) => `<ul class="list">${items.filter(Boolean).map(([l, a, v, cls]) => `<li><button class="item ${cls || ''}" ${act(a, v)}><strong>${l}</strong></button></li>`).join('')}</ul>`;
const pickList = (list) => (list.length ? `<ul class="list">${list.slice(0, 60).map((e) => { const t = E.prescribe(s, e); return `<li><button class="item" style="gap:14px" ${act('pick', e.id)}>${thumb(e)}<span class="grow"><strong>${esc(e.name)}</strong><br><span class="small muted">${MUSCLES[e.muscle]} · ${t.sets} séries · ${setText(e.id, t)}</span></span></button></li>`; }).join('')}</ul>` : '<p class="muted">Nenhuma opção com os equipamentos desta academia.</p>');
const pickable = (q) => EXERCISES.filter((e) => E.available(s, e) && !usedIds().includes(e.id) && matches(e, q || ''));
const sheets = {
  gyms: () => `${title('Onde vai treinar?')}<div class="opts">${s.gyms.map((g) => `<button class="opt" ${act('gym-use', g.id)} aria-pressed="${g.id === s.gymId}"><span><strong>${esc(g.name)}</strong><span class="small muted">${plural(g.equipment.length, 'equipamento', 'equipamentos')}</span></span></button>`).join('')}</div><button class="btn quiet block" ${act('gym-new')}>Adicionar academia</button>`,
  plan: () => `${title('Plano')}${planFields()}`,
  gym: () => { const g = s.gyms.find((x) => x.id === ui.sheet.v); return `${title('Academia')}${field('g-name', 'Nome', `<input id="g-name" data-gym="name" maxlength="40" value="${esc(g.name)}">`)}${field('g-max', 'Halter mais pesado (kg)', `<input id="g-max" inputmode="decimal" data-gym="maxDb" value="${fmt(g.maxDb)}">`)}<div><h3>Equipamentos</h3>${Object.entries(EQUIPMENT).map(([k, l]) => `<label class="switch"><input type="checkbox" data-equip="${k}" ${g.equipment.includes(k) ? 'checked' : ''}>${l}</label>`).join('')}</div>${s.gyms.length > 1 ? `<button class="btn danger block" ${act('gym-del', g.id)}>Apagar academia</button>` : ''}`; },
  next: () => `${title(esc(s.next.name))}${menu([['Ver exercícios', 'open'], ['Pular este treino', 'skip'], ['Mudar o plano', 'sheet', 'plan']])}`,
  later: () => { const i = ui.sheet.v, w = E.workoutAt(s, s.cursor + i); return `${title(esc(w.name))}<p class="muted">${line(w, E.workoutMinutes(w))}</p><ul class="list">${w.exercises.map((e) => `<li class="item" style="gap:14px">${thumb(BY_ID[e.id])}<span><strong>${esc(BY_ID[e.id].name)}</strong><br><span class="small muted">${loadText(e)}</span></span></li>`).join('')}</ul><button class="btn primary block" ${act('jump', i)}>Pular para este treino</button>`; },
  ready: () => { const r = E.recovery(s), ms = current().muscles.length ? current().muscles : Object.keys(MUSCLES), v = E.avgRecovery(r, ms); return `${title(v < 60 ? 'Melhor descansar hoje' : 'Pronto para treinar')}<p class="muted">${v < 60 ? 'Estes músculos ainda estão cansados. Descanse ou pule para outro treino.' : 'Os músculos deste treino já se recuperaram bem.'}</p><div>${ms.map((m) => `<div class="mrow"><span>${MUSCLES[m]}</span><div class="meter"><i class="${r[m] < 60 ? 'low' : ''}" style="width:${r[m]}%"></i></div><span class="num right">${r[m]}%</span></div>`).join('')}</div>${s.active ? '' : `<button class="btn quiet block" ${act('skip')}>Pular este treino</button>`}`; },
  templates: () => `${title('Rotinas')}${s.templates.length ? `<ul class="list">${s.templates.map((t) => `<li class="row"><button class="item" ${act('template', t.id)}><span><strong>${esc(t.name)}</strong><br><span class="small muted">${plural(t.ids.length, 'exercício', 'exercícios')}</span></span></button><button class="dots" ${act('del-template', t.id)} aria-label="Apagar rotina ${esc(t.name)}">${icon('close')}</button></li>`).join('')}</ul>` : '<p class="muted">Ao terminar um treino, escolha "Salvar como rotina" para repetir quando quiser.</p>'}<h3>Prontas</h3><ul class="list">${READY.map((q, i) => `<li><button class="item" ${act('ready', i)}><span><strong>${q.name}</strong><br><span class="small muted">${q.hint} · ${plural(q.ids.length, 'exercício', 'exercícios')}</span></span></button></li>`).join('')}</ul>`,
  cardio: () => { const f = (ui.form ??= { type: 'corrida', min: '30', km: '', effort: 2 }); return `${title('Cardio')}<div class="field"><strong>Atividade</strong>${chips('type', Object.entries(CARDIO), f.type, 'f')}</div><div class="two">${field('c-min', 'Duração (min)', `<input id="c-min" inputmode="numeric" data-f="min" value="${esc(f.min)}">`)}${field('c-km', 'Distância (km)', `<input id="c-km" inputmode="decimal" data-f="km" value="${esc(f.km)}" placeholder="Opcional">`)}</div><div class="field"><strong>Esforço</strong>${chips('effort', [[1, 'Leve'], [2, 'Moderado'], [3, 'Forte']], f.effort, 'f')}</div><p class="small muted">O esforço conta na recuperação das pernas.</p><button class="btn primary block" ${act('cardio-save')}>${s.active ? 'Adicionar ao treino' : 'Registrar cardio'}</button>`; },
  builder: () => { const f = (ui.form ??= { muscles: [], minutes: s.profile.minutes }), rec = E.recovery(s); return `${title('Montar treino')}<div class="chips">${Object.entries(MUSCLES).map(([k, l]) => `<button class="chip" ${act('b-muscle', k)} aria-pressed="${f.muscles.includes(k)}">${l} ${rec[k]}%</button>`).join('')}</div><p class="small muted">A porcentagem mostra quanto o músculo já se recuperou.</p><div class="field"><strong>Tempo</strong>${chips('minutes', MINS, f.minutes, 'f')}</div><button class="btn primary block" ${act('build')} ${f.muscles.length ? '' : 'disabled'}>Montar e começar</button>`; },
  pick: () => { const { mode, i } = ui.swap, cur = ['add', 'draft'].includes(mode) ? null : current().exercises[i].id; return `${title(cur ? 'Trocar por' : 'Adicionar exercício')}${cur ? `<p class="muted">Para ${MUSCLES[BY_ID[cur].muscle].toLowerCase()}, com a carga já calculada.</p>` : field('pick-q', 'Buscar', '<input id="pick-q" type="search" placeholder="Nome ou músculo" autocomplete="off">')}<div id="pick-list">${pickList(cur ? E.alternatives(s, cur, usedIds()) : pickable())}</div>`; },
  menu: () => { const i = ui.sheet.v, w = current(), e = w.exercises[i], n = w.exercises[i + 1]; return `${title(esc(BY_ID[e.id].name))}${menu([['Trocar exercício', 'swap', i], ['Como fazer e evolução', 'ex', e.id], e.ss ? ['Desfazer superset', 'unlink', i] : n && !n.ss && [`Superset com ${esc(BY_ID[n.id].name)}`, 'link', i], s.active && !isBody(e.id) && ['Adicionar dropset', 'drop', i], e.sets.length > 1 && ['Tirar uma série', 'set-', i], i > 0 && ['Mover para cima', 'up', i], ['Remover do treino', 'remove', i, 'warn']])}`; },
  rest: () => { const e = s.active.exercises[ui.work]; return `${title('Descanso entre séries')}${chips('r', [30, 45, 60, 75, 90, 120, 150, 180, 240].map((n) => [n, clock(n)]), e.target.rest, 'rest-set')}`; },
  how: () => { const e = BY_ID[s.active.exercises[ui.work].id]; return `${title('Como fazer')}${bodyPair([e.muscle], e.secondary, '" style="height:200px;width:100%')}<p>${esc(e.cue)}</p><p class="small muted">Se sentir dor na articulação, pare e troque o exercício.</p>`; },
  video: () => { const e = openEx(), v = videoOf(s, e.id); return `${title(esc(e.name))}${v ? `<div class="player">${v.kind === 'y' ? embed(v.id) : `<video controls playsinline ${calm ? '' : 'autoplay'} muted loop src="${v.src}#t=${v.start}"></video>`}</div><p class="small muted">${esc(v.by)}</p>` : '<p class="muted">Este exercício ainda não tem vídeo.</p>'}<p>${esc(e.cue)}</p>${field('v-url', v ? 'Prefere outro vídeo?' : 'Vídeo do YouTube', '<input id="v-url" inputmode="url" placeholder="Cole o link do YouTube" autocomplete="off">')}<button class="btn quiet block" ${act('video-save')}>Usar este vídeo</button><a class="btn quiet block link-btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.name + ' execução')}">Procurar no YouTube</a>${s.videos[e.id] ? `<button class="btn quiet block" ${act('video-reset')}>Voltar ao vídeo padrão</button>` : ''}`; },
  effort: () => { const e = s.active.exercises[ui.sheet.v]; return `${title('Quantas repetições ainda dava para fazer?')}<p class="muted">${esc(BY_ID[e.id].name)}. Sua resposta ajusta a próxima carga.</p><div class="opts">${[[3, '3 ou mais', 'Foi leve'], [1, '1 ou 2', 'No ponto'], [0, 'Nenhuma', 'Cheguei ao limite']].map(([v, l, h]) => `<button class="opt" ${act('effort', `${ui.sheet.v}:${v}`)}><span><strong>${l}</strong><span class="small muted">${h}</span></span></button>`).join('')}</div>`; },
  why: () => { const i = ui.sheet.v, e = s.active.exercises[i], ex = BY_ID[e.id], h = E.history(s, ex.id).pop(), nth = E.nthOf(s.active.exercises, i), t = e.target, last = [...s.sessions].reverse().flatMap((w) => w.exercises).find((x) => x.id === ex.id);
    const rows = [[h ? `Última vez, em ${date(h.at)}` : 'Primeira vez neste exercício', h ? h.sets.map((x) => setText(ex.id, x)).join(' · ') : 'Partimos do seu peso, sexo e experiência. Se estiver leve ou pesado, mude o valor e o app aprende.'],
      last?.rir != null && ['Esforço que você marcou', { 0: 'Nenhuma repetição sobrando', 1: '1 ou 2 repetições sobrando', 3: '3 ou mais sobrando' }[last.rir]],
      [ex.load === 'corpo' ? 'Máximo estimado' : '1RM estimada', ex.load === 'corpo' ? `${Math.round(E.estimate(s, ex))} repetições` : `${fmt(E.estimate(s, ex))} kg`],
      nth > 0 && ['Posição no treino', `${nth + 1}º exercício de ${MUSCLES[ex.muscle].toLowerCase()}: marca de referência ${Math.min(nth, 3) * 3}% menor pelo cansaço`],
      t.capped && ['Limite de halteres', `Sua academia vai até ${fmt(E.activeGym(s).maxDb)} kg, então aumentamos as repetições`]].filter(Boolean);
    return `${title(`Por que ${setText(ex.id, t)}?`)}<ul class="list">${rows.map(([a, b]) => `<li class="item"><span><strong>${a}</strong><br><span class="muted">${b}</span></span></li>`).join('')}</ul>`; },
  finish: () => { const n = s.active.exercises.reduce((a, e) => a + openSets(e), 0); return `${title('Terminar agora?')}<p>${n === 1 ? 'Falta 1 série. Ela não será registrada.' : `Faltam ${n} séries. Elas não serão registradas.`}</p><button class="btn primary block" ${act('finish-now')}>Terminar treino</button><button class="btn quiet block" ${act('close')}>Continuar treinando</button>`; },
  discard: () => confirm('Descartar treino?', 'As séries marcadas neste treino serão perdidas.', 'Descartar treino', 'discard'),
  summary: () => { const w = s.sessions.find((x) => x.id === ui.sheet.v); return `${title('Treino concluído')}${bodyPair([...new Set(w.exercises.map((e) => BY_ID[e.id].muscle))], [], '" style="height:180px;width:100%')}${stats(w)}${w.prs.length ? `<div><h3 class="lime">${plural(w.prs.length, 'recorde', 'recordes')}</h3><p>${w.prs.map((id) => esc(BY_ID[id].name)).join(', ')}</p></div>` : ''}<p class="muted">Próximo: ${esc(s.next.name)}. As cargas já foram ajustadas.</p><button class="btn primary block" ${act('close')}>Fechar</button>${w.exercises.length ? `<button class="btn quiet block" ${act('save-template', w.id)}>Salvar como rotina</button>` : ''}`; },
  session: () => { const w = s.sessions.find((x) => x.id === ui.session); return `${title(esc(w.name))}${menu([['Editar treino', 'edit'], w.exercises.length && ['Salvar como rotina', 'save-template', w.id], ['Apagar treino', 'sheet', 'del-session', 'warn']])}`; },
  recovery: () => { const r = E.recovery(s); return `${title('Como você se sente?')}<p class="muted">Ajuste os músculos em que a estimativa não bate com o que você sente.</p>${Object.entries(MUSCLES).map(([m, l]) => `<div><label class="row" for="r-${m}"><strong class="grow">${l}</strong><span class="num" data-rv="${m}">${r[m]}%</span></label><input id="r-${m}" type="range" min="0" max="100" step="5" value="${r[m]}" data-rec="${m}"></div>`).join('')}<button class="btn quiet block" ${act('rec-reset')}>Voltar à estimativa</button>`; },
  measure: () => `${title('Registrar medidas')}<p class="muted small">Preencha só o que mediu hoje.</p><div class="two">${Object.entries(MEASURES).map(([k, [l, u]]) => field('m-' + k, `${l} (${u})`, `<input id="m-${k}" inputmode="decimal" data-measure="${k}">`)).join('')}</div><button class="btn primary block" ${act('measure-save')}>Salvar</button>`,
  photo: () => { const p = shots.find((x) => x.id === ui.sheet.v); return `${title(date(p.at, { day: 'numeric', month: 'long', year: 'numeric' }))}<img src="${src(p)}" alt="Foto de progresso" style="width:100%;border-radius:16px"><button class="btn danger block" ${act('photo-del', p.id)}>Apagar foto</button>`; },
  compare: () => { const a = shots[0], b = shots[shots.length - 1]; return `${title('Antes e agora')}<div class="compare">${[a, b].map((p) => `<div><img src="${src(p)}" alt="Foto de ${date(p.at)}"><p class="small center">${date(p.at, { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>`).join('')}</div>`; },
  custom: () => { const f = (ui.form ??= { name: '', muscle: 'peito', load: 'halter', start: '', cue: '' }), b = f.load === 'corpo'; return `${title('Criar exercício')}${field('x-name', 'Nome', `<input id="x-name" data-f="name" maxlength="50" value="${esc(f.name)}">`)}<div class="two">${field('x-m', 'Músculo', select('x-m', 'data-f="muscle"', MUSCLES, f.muscle))}${field('x-l', 'Equipamento', select('x-l', 'data-f="load"', LOADS, f.load))}</div>${field('x-s', b ? 'Quantas repetições consegue?' : 'Carga que usa para 10 repetições (kg)', `<input id="x-s" inputmode="decimal" data-f="start" value="${esc(f.start)}">`)}${field('x-c', 'Como fazer (opcional)', `<input id="x-c" data-f="cue" maxlength="200" value="${esc(f.cue)}">`)}<button class="btn primary block" ${act('custom-save')}>Criar exercício</button>`; },
  diet: () => `${title('Meta de nutrição')}${dietForm(s.diet)}`,
  food: () => `${title(MEALS[ui.sheet.v])}${field('food-q', 'Buscar alimento ou digitar código de barras', '<input id="food-q" type="search" autocomplete="off" placeholder="Ex.: arroz, iogurte grego">')}<div class="two"><button class="btn quiet mini" ${act('food-net')}>Buscar produtos</button><button class="btn quiet mini" ${act('food-new')}>Criar alimento</button></div>${'BarcodeDetector' in window ? `<button class="btn quiet block" ${act('food-scan')}>Fotografar código de barras</button>` : ''}<div id="food-list">${foodList('')}</div>`,
  portion: () => { const { food: f, g } = ui.form; return `${title(esc(f.name))}${field('fo-g', 'Quantidade (g ou ml)', `<input id="fo-g" inputmode="decimal" data-portion value="${fmt(g, 1)}">`, f.label ? `${esc(f.label)}: ${fmt(f.portion, 0)} g` : '')}<div class="chips">${[0.5, 1, 1.5, 2].map((k) => `<button class="chip" ${act('food-times', k)}>${fmt(k)} ${k > 1 ? 'porções' : 'porção'}</button>`).join('')}</div><p data-macros>${macros(portion(f, g))}</p><button class="btn primary block" ${act('food-save')}>Salvar</button>`; },
  'food-new': () => `${title('Criar alimento')}<p class="small muted">Valores por 100 g, como no rótulo.</p>${field('fn-n', 'Nome', '<input id="fn-n" maxlength="60">')}<div class="two">${[['kcal', 'Calorias (kcal)'], ['p', 'Proteína (g)'], ['c', 'Carboidrato (g)'], ['f', 'Gordura (g)']].map(([k, l]) => field('fn-' + k, l, `<input id="fn-${k}" inputmode="decimal">`)).join('')}</div><button class="btn primary block" ${act('food-create')}>Continuar</button>`,
  focus: () => { const f = s.profile.focus || {}; return `${title('Músculos do plano')}<p class="muted small">Priorizados vêm primeiro e ganham um exercício a mais quando há tempo.</p><div>${Object.entries(MUSCLES).map(([m, l]) => `<div class="row" style="min-height:62px"><label class="grow" for="f-${m}">${l}</label><div class="field" style="width:160px">${select('f-' + m, `data-focus="${m}"`, { '': 'Normal', mais: 'Priorizar', fora: 'Não treinar' }, f[m] || '')}</div></div>`).join('')}</div>`; },
  split: () => { const f = ui.form; return `${title(f.id ? 'Editar divisão' : 'Minha divisão')}${field('sp-n', 'Nome', `<input id="sp-n" data-f="label" maxlength="40" value="${esc(f.label)}">`)}${f.days.map((d, i) => `<div class="card stack" style="background:none"><div class="row"><h3 class="grow">Treino ${i + 1}</h3>${f.days.length > 1 ? `<button class="dots" ${act('sp-del', i)} aria-label="Apagar treino ${i + 1}">${icon('close')}</button>` : ''}</div><div class="chips">${Object.entries(MUSCLES).map(([k, l]) => `<button class="chip" ${act('sp-m', `${i}:${k}`)} aria-pressed="${d.includes(k)}">${l}</button>`).join('')}</div></div>`).join('')}${f.days.length < 7 ? `<button class="btn quiet block" ${act('sp-add')}>Adicionar treino</button>` : ''}<button class="btn primary block" ${act('sp-save')} ${f.days.every((d) => d.length) ? '' : 'disabled'}>Salvar e usar</button>${f.id ? `<button class="btn danger block" ${act('sp-drop', f.id)}>Apagar divisão</button>` : ''}`; },
  est: () => { const e = BY_ID[ui.ex], b = e.load === 'corpo'; return `${title(b ? 'Corrigir máximo' : 'Corrigir 1RM')}${field('est', b ? 'Máximo de repetições seguidas' : 'Máximo para uma repetição (kg)', `<input id="est" inputmode="decimal" value="${fmt(E.estimate(s, e))}">`)}<button class="btn primary block" ${act('est-save')}>Salvar</button>`; },
  'del-session': () => confirm('Apagar este treino?', 'Ele sai do histórico, da recuperação e do índice de força. Não dá para desfazer.', 'Apagar treino', 'del-session'),
  me: () => `${title('Seu perfil')}${field('me-n', 'Nome', `<input id="me-n" maxlength="40" autocomplete="name" value="${esc(s.me.name || '')}">`)}<button class="btn primary block" ${act('me-save')}>Salvar</button><button class="btn quiet block" ${act('me-photo')}>${s.me.photo ? 'Trocar foto' : 'Escolher foto'}</button>${s.me.photo ? `<button class="btn quiet block" ${act('me-clear')}>Remover foto</button>` : ''}<p class="small muted">Nome e foto ficam só neste aparelho e na cópia que você guardar.</p>`,
  versions: () => `${title('Voltar a um dia anterior')}${ui.versions.length ? `<p class="muted small">O app volta a ser como estava no fim do dia escolhido. As fotos não mudam.</p><ul class="list">${ui.versions.map((v) => `<li><button class="item" ${act('version', v.id)}><span><strong>${cap(date(v.at, { weekday: 'long', day: 'numeric', month: 'long' }))}</strong><br><span class="small muted">${plural(v.data.sessions.length, 'treino', 'treinos')} · salvo às ${new Date(v.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span></span></button></li>`).join('')}</ul>` : '<p class="muted">Ainda não há versões guardadas.</p>'}`,
  wipe: () => confirm('Apagar tudo?', 'Perfil, academias, treinos, medidas e fotos serão apagados deste navegador. Não dá para desfazer.', 'Apagar tudo', 'wipe'),
};
function openSheet(type, v) { ui.sheet = { type, v }; drawSheet(); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
function drawSheet() { const y = sheet.scrollTop, a = document.activeElement?.dataset, inside = sheet.contains(document.activeElement); sheet.innerHTML = `<div>${sheets[ui.sheet.type]()}</div>`; sheet.scrollTop = y; if (inside && a?.act) sheet.querySelector(`[data-act="${a.act}"]${a.v !== undefined ? `[data-v="${CSS.escape(a.v)}"]` : ''}`)?.focus({ preventScroll: true }); }
function closeSheet() { if (sheet.open) sheet.close(); }
sheet.addEventListener('close', () => {
  if (sheet.open) return; // outra folha já abriu no lugar
  const was = ui.sheet; ui.sheet = null; if (s.profile) ui.form = null; sheet.innerHTML = '';
  if (was?.type === 'effort' && s.active) { if (!openSets(s.active.exercises[was.v])) onward(s.active, was.v); render(); scrollTo(0, 0); }
  else if (['gym', 'recovery'].includes(was?.type)) replan({});
});

/* ---------- desenho ---------- */
const TABS = { treino: 'Treino', progresso: 'Progresso', feed: 'Feed', exercicios: 'Biblioteca', ajustes: 'Perfil' };
function view() {
  if (!s.profile) return onboarding();
  if (ui.draft) return editor();
  if (typeof ui.work === 'number' && !s.active?.exercises[ui.work]) ui.work = s.active ? 'list' : null;
  let v;
  if (ui.ex) v = detail();
  else if (ui.day !== null) v = nutrition();
  else if (ui.tab === 'feed' && !ui.session) v = feed();
  else if (ui.tab === 'treino') { if (ui.session) v = sessionView(); else if (ui.work === null) v = home(); else return ui.work === 'list' ? overview() : exercise(); }
  else if (ui.tab === 'progresso' || ui.tab === 'feed') v = ui.session ? sessionView() : progress();
  else v = ui.tab === 'exercicios' ? library() : settings();
  return `${v}<div class="tabs">${s.active ? `<button class="resume" ${act('open')}><span class="grow">${esc(s.active.name)}</span><span class="num lime" data-elapsed></span></button>` : ''}<nav aria-label="Principal"><div>${Object.entries(TABS).map(([k, l]) => `<button class="tab" ${act('tab', k)} ${ui.tab === k ? 'aria-current="page"' : ''}>${icon(k)}${l}</button>`).join('')}</div></nav></div>`;
}
let reelKey = '';
/** Troca a tela inteira, menos o vídeo que já está tocando. */
function paint(html) {
  const next = document.createElement('div'); next.innerHTML = html;
  const old = $('main>[data-media]', root), fresh = $('main>[data-media]', next);
  if (!old || old.dataset.media !== fresh?.dataset.media) { root.replaceChildren(...next.childNodes); return; }
  const main = old.parentElement, from = fresh.parentElement;
  [...main.childNodes].forEach((n) => { if (n !== old) n.remove(); }); fresh.remove(); main.append(...from.childNodes);
  [...root.childNodes].forEach((n) => { if (n !== main) n.remove(); }); from.remove(); root.append(...next.childNodes);
}
function render() {
  const f = document.activeElement, key = f?.dataset?.act && root.contains(f) ? `[data-act="${f.dataset.act}"]${f.dataset.v !== undefined ? `[data-v="${CSS.escape(f.dataset.v)}"]` : ''}` : f?.id && root.contains(f) ? '#' + CSS.escape(f.id) : null;
  const old = [$('.reel')?.scrollLeft, $('main .chipbar')?.scrollLeft];
  paint(view()); dock(); paintPhotos();
  const reel = $('.reel'), k = `${s.sessions.length}:${s.cursor}:${s.active?.id}`;
  if (reel) { const n = $('[data-next]', reel); reel.scrollLeft = old[0] !== undefined && k === reelKey ? old[0] : n.offsetLeft - (reel.clientWidth - n.offsetWidth) / 2; reelKey = k; }
  const bar = $('main .chipbar'); if (bar && old[1]) bar.scrollLeft = old[1];
  if (key) root.querySelector(key)?.focus({ preventScroll: true });
}
const go = (o) => { Object.assign(ui, o); render(); scrollTo(0, 0); };

/* ---------- ações ---------- */
const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const pair = (v) => { const i = v.indexOf(':'); return [v.slice(0, i), v.slice(i + 1)]; };
const unlink = (w, i) => { const id = w.exercises[i].ss; if (id) w.exercises.forEach((e) => { if (e.ss === id) delete e.ss; }); };
const setCustom = (custom, extra = {}) => { D.registerCustom(custom); replan({ custom, ...extra }); };
const save = (file) => { const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
let delId;
const A = {
  form: (v) => { const [k, x] = pair(v); ui.form[k] = x; render(); },
  f: (v) => { const [k, x] = pair(v); ui.form[k] = x; drawSheet(); },
  step: (v) => { if (+v > 0 && ui.step === steps.length - 1) { finishOnboarding(); scrollTo(0, 0); } else go({ step: ui.step + +v }); },
  tab: (v) => go({ tab: v, ex: null, session: null, work: null, day: null }),
  back: () => go(ui.ex ? { ex: null } : ui.day !== null ? { day: null } : { session: null }),
  ex: (v) => { closeSheet(); go({ ex: v }); },
  session: (v) => go({ session: v }),
  sheet: (v) => { if (v === 'del-session') delId = ui.session; if (['cardio', 'builder', 'custom'].includes(v)) ui.form = null; openSheet(v); }, close: closeSheet,
  open: () => { closeSheet(); go({ tab: 'treino', ex: null, session: null, work: 'list', day: null }); }, minimize: () => go({ work: null }),
  exercise: (i) => go({ work: +i }),
  later: (i) => openSheet('later', +i), jump: (i) => { closeSheet(); replan({ cursor: s.cursor + +i }); toast(`Agora: ${s.next.name}`); },
  start: () => begin(s.next, true),
  empty: () => begin({ name: 'Treino livre', muscles: [], exercises: [] }, false),
  skip: () => { closeSheet(); replan({ cursor: s.cursor + 1 }); toast(`Agora: ${s.next.name}`); },
  ready: (i) => runTemplate(READY[i]), template: (id) => runTemplate(s.templates.find((x) => x.id === id)),
  'del-template': (id) => { patch({ templates: s.templates.filter((t) => t.id !== id) }); drawSheet(); },
  'save-template': (id) => { const w = s.sessions.find((x) => x.id === id); patch({ templates: [...s.templates, { id: S.uid(), name: `${w.name}, ${date(w.end)}`, ids: w.exercises.map((e) => e.id) }] }); closeSheet(); toast('Rotina salva em Treino'); },
  check: (v) => { const [i, l, j] = v.split(':'); check(+i, l, +j); },
  log: () => { const i = ui.work, e = s.active.exercises[i], w = (e.warm || []).findIndex((x) => !x.done); if (w >= 0) check(i, 'warm', w); else check(i, 'sets', e.sets.findIndex((x) => !x.done)); },
  'log-all': () => { const i = ui.work; if (s.active.exercises[i].sets.some((x) => !(x.reps > 0))) { toast('Informe as repetições antes de marcar.'); return; } editW((a) => { const e = a.exercises[i], n = e.sets.length - 1; (e.warm || []).forEach((x) => { x.done = true; }); e.sets.forEach((x, j) => { if (j < n) x.done = true; }); e.sets[n].done = false; }, false); check(i, 'sets', s.active.exercises[i].sets.length - 1); },
  onward: () => { onward(s.active, ui.work); render(); scrollTo(0, 0); },
  rest: (v) => { editW((a) => moveRest(a, +v), false); dock(); },
  resume: () => { editW(resumeRest, false); dock(); },
  'rest-set': (v) => { const i = ui.work; closeSheet(); editW((a) => { a.exercises[i].target.rest = +pair(v)[1]; }); },
  nowarm: (i) => editW((a) => { a.exercises[i].warm = []; }),
  'set+': (i) => editW((a) => { const e = a.exercises[i], l = e.sets[e.sets.length - 1]; e.sets.push({ kg: l.kg, reps: l.reps, done: false }); e.rir = null; }),
  'set-': (i) => { closeSheet(); editW((a) => { a.exercises[i].sets.pop(); }); },
  drop: (i) => { closeSheet(); editW((a) => { const e = a.exercises[i], l = e.sets[e.sets.length - 1]; e.sets.push({ kg: E.roundLoad(BY_ID[e.id], l.kg * 0.75), reps: l.reps, done: false, drop: true }); e.rir = null; }); toast('Dropset no fim, sem descanso antes'); },
  link: (i) => { closeSheet(); editW((a) => { a.exercises[+i].ss = a.exercises[+i + 1].ss = S.uid(); }); }, unlink: (i) => { closeSheet(); editW((a) => unlink(a, +i)); },
  up: (i) => { closeSheet(); editW((a) => { unlink(a, +i); unlink(a, +i - 1); const [e] = a.exercises.splice(+i, 1); a.exercises.splice(+i - 1, 0, e); if (ui.work === +i) ui.work = +i - 1; }); },
  remove: (i) => { closeSheet(); if (typeof ui.work === 'number') ui.work = 'list'; editW((a) => { unlink(a, +i); a.exercises.splice(+i, 1); }); },
  menu: (i) => openSheet('menu', +i),
  swap: (i) => { ui.swap = { mode: 'swap', i: +i }; openSheet('pick'); }, add: () => { ui.swap = { mode: 'add' }; openSheet('pick'); }, 'd-add': () => { ui.swap = { mode: 'draft' }; openSheet('pick'); },
  pick: (id) => {
    const { mode, i } = ui.swap, ex = BY_ID[id]; ui.swap = null; closeSheet();
    if (mode === 'draft') { const t = E.prescribe(s, ex); ui.draft.exercises.push({ id, target: t, rir: null, sets: Array.from({ length: t.sets }, () => ({ kg: t.kg, reps: t.reps, done: true })) }); render(); return; }
    editW((w) => { const at = mode === 'add' ? w.exercises.length : i, nth = w.exercises.slice(0, at).filter((e) => BY_ID[e.id].muscle === ex.muscle).length, ss = w.exercises[at]?.ss; w.exercises[at] = { ...E.makeEntry(s, ex, nth, at === 0), ...(ss && { ss }) }; });
  },
  why: (i) => openSheet('why', +i),
  effort: (v) => { const [i, r] = v.split(':').map(Number); editW((a) => { a.exercises[i].rir = r; }, false); closeSheet(); },
  finish: () => { const a = s.active; if (!a.cardio?.length && !a.exercises.some((e) => e.sets.some((x) => x.done))) { toast('Marque ao menos uma série antes de terminar.'); return; } if (a.exercises.some(openSets)) openSheet('finish'); else closeWorkout(); },
  'finish-now': () => { closeSheet(); closeWorkout(); },
  discard: () => { closeSheet(); lock?.release?.(); ui.work = null; patch({ active: null }); scrollTo(0, 0); },
  'cardio-save': () => {
    const f = ui.form, c = { type: f.type, min: Math.round(num(f.min)), km: num(f.km), effort: +f.effort };
    if (!(c.min > 0 && c.min <= 600)) { toast('Informe a duração em minutos.'); return; }
    closeSheet();
    if (s.active) { editW((a) => { (a.cardio ??= []).push(c); }); return; }
    const end = Date.now(); replan({ sessions: [...s.sessions, { id: S.uid(), name: CARDIO[c.type], start: end - c.min * 60000, end, gymId: s.gymId, bodyweight: s.profile.weight, prs: [], exercises: [], cardio: [c] }] }); toast('Cardio registrado');
  },
  'del-cardio': (i) => editW((a) => { a.cardio.splice(+i, 1); }),
  'b-muscle': (m) => { ui.form.muscles = toggle(ui.form.muscles, m); drawSheet(); },
  build: () => { const { muscles, minutes } = ui.form, w = E.buildWorkout(s, { name: muscles.length > 2 ? 'Treino montado' : names(muscles), muscles, minutes: +minutes }); if (!w.exercises.length) { toast('Nenhum exercício disponível nesta academia.'); return; } begin(w, false); },
  'gym-use': (id) => { closeSheet(); replan({ gymId: id }); },
  'gym-new': () => { const g = { id: S.uid(), name: `Academia ${s.gyms.length + 1}`, equipment: [...GYM_PRESETS.pequena.equipment], maxDb: 30 }; patch({ gyms: [...s.gyms, g] }); openSheet('gym', g.id); },
  'gym-edit': (id) => openSheet('gym', id),
  'gym-del': (id) => { const gyms = s.gyms.filter((g) => g.id !== id); ui.sheet = null; closeSheet(); replan({ gyms, gymId: s.gymId === id ? gyms[0].id : s.gymId }); },
  muscle: (m) => { ui.muscle = m; render(); },
  fav: (id) => replan({ favorites: toggle(s.favorites, id), excluded: s.excluded.filter((x) => x !== id) }), heart: (id) => A.fav(id),
  exclude: (id) => replan({ excluded: toggle(s.excluded, id), favorites: s.favorites.filter((x) => x !== id) }),
  'est-save': () => { const v = num($('#est').value); if (!(v > 0 && v < 1000)) { toast('Informe um valor maior que zero.'); return; } const k = E.estKey(s, BY_ID[ui.ex]); closeSheet(); replan({ est: { ...s.est, [k]: v } }); },
  'rec-reset': () => { ui.sheet = null; closeSheet(); replan({ recovery: {} }); },
  'measure-save': () => {
    const m = { id: S.uid(), at: Date.now() }; let bad = false;
    sheet.querySelectorAll('[data-measure]').forEach((i) => { if (!i.value.trim()) return; const v = num(i.value); if (!(v > 0 && v <= 300) || (i.dataset.measure === 'weight' && v < 30)) bad = true; else m[i.dataset.measure] = v; });
    if (bad || Object.keys(m).length < 3) { toast('Preencha ao menos uma medida válida.'); return; }
    closeSheet(); ui.metric = Object.keys(m)[2]; replan({ body: [...s.body, m], profile: m.weight ? { ...s.profile, weight: m.weight } : s.profile });
  },
  'photo-add': () => chooseFile('image/*', async (f) => { try { await S.photos.add({ id: S.uid(), at: Date.now(), blob: await shrink(f) }); await paintPhotos(); toast('Foto guardada'); } catch { toast('Não foi possível guardar esta foto.'); } }),
  photo: (id) => openSheet('photo', id), 'photo-del': async (id) => { closeSheet(); await S.photos.del(id); URL.revokeObjectURL(urls.get(id)); urls.delete(id); paintPhotos(); },
  'custom-save': () => {
    const f = ui.form, name = f.name.trim(), v = num(f.start); if (!name || !(v > 0 && v < 1000)) { toast('Preencha o nome e a carga ou repetições.'); return; }
    const c = { id: 'c-' + S.uid(), name, muscle: f.muscle, load: f.load, start: f.load === 'corpo' ? v : E.e1rm(v, 11.5), cue: f.cue.trim() };
    closeSheet(); setCustom([...s.custom, c]); go({ ex: c.id });
  },
  'del-custom': (id) => { ui.ex = null; setCustom(s.custom.map((c) => (c.id === id ? { ...c, archived: true } : c)), { favorites: s.favorites.filter((x) => x !== id) }); toast('Exercício apagado. O histórico continua.'); },
  'split-new': () => { ui.form = { id: null, label: 'Minha divisão', days: [[], []] }; openSheet('split'); }, 'split-edit': (id) => { const x = s.customSplits.find((q) => q.id === id); ui.form = { id, label: x.label, days: x.days.map((d) => [...d.muscles]) }; openSheet('split'); },
  'sp-m': (v) => { const [i, m] = pair(v); ui.form.days[i] = toggle(ui.form.days[i], m); drawSheet(); }, 'sp-add': () => { ui.form.days.push([]); drawSheet(); }, 'sp-del': (i) => { ui.form.days.splice(+i, 1); drawSheet(); },
  'sp-save': () => { const f = ui.form, x = { id: f.id || 's-' + S.uid(), label: f.label.trim() || 'Minha divisão', hint: 'Criada por você', days: f.days.map((d, i) => ({ name: d.length > 2 ? `Treino ${i + 1}` : names(d), muscles: d })) }; closeSheet(); replan({ customSplits: [...s.customSplits.filter((q) => q.id !== x.id), x], profile: { ...s.profile, split: x.id }, cursor: 0 }); toast('Divisão em uso'); },
  'sp-drop': (id) => { closeSheet(); replan({ customSplits: s.customSplits.filter((x) => x.id !== id), profile: { ...s.profile, split: E.defaultSplit(s.profile.days, s.profile.level) }, cursor: 0 }); },
  'video-save': () => { const id = ytId($('#v-url').value); if (!id) { toast('Cole um link de vídeo do YouTube.'); return; } patch({ videos: { ...s.videos, [openEx().id]: id } }); drawSheet(); },
  'video-reset': () => { const videos = { ...s.videos }; delete videos[openEx().id]; patch({ videos }); drawSheet(); },
  share: async (id) => {
    const file = await shareCard(s.sessions.find((w) => w.id === id));
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch { /* a pessoa desistiu */ } return; }
    save(file); toast('Imagem do treino baixada');
  },
  food: (d) => go({ day: Math.max(0, +d), ex: null }),
  'diet-save': () => {
    const height = num($('#di-h').value), age = Math.round(num($('#di-a').value)), aim = $('#di-g').value, kcal = Math.round(num($('#di-k')?.value || 0));
    if (height < 100 || height > 250 || age < 12 || age > 100) { toast('Confira a altura em centímetros e a idade.'); return; }
    if (kcal && (kcal < 1200 || kcal > 6000)) { toast('Use uma meta entre 1.200 e 6.000 kcal.'); return; }
    closeSheet(); patch({ diet: { height, age, aim, ...(kcal && { kcal }) } }); scrollTo(0, 0);
  },
  'food-add': (m) => { ui.found = null; openSheet('food', m); },
  'food-net': async () => {
    const q = $('#food-q').value.trim(), v = ui.sheet.v; if (q.length < 2) { toast('Escreva o nome ou o código do produto.'); return; }
    $('#food-list').innerHTML = '<p class="muted" role="status">Buscando produtos…</p>';
    try { ui.found = /^\d{8,14}$/.test(q) ? [await codeOFF(q)].filter(Boolean) : await searchOFF(q); if (!ui.found.length) toast('Nenhum produto encontrado.'); } catch { ui.found = null; toast('A busca não respondeu. Tente de novo em instantes.'); }
    if (ui.sheet?.type === 'food' && ui.sheet.v === v) $('#food-list').innerHTML = foodList(q);
  },
  'food-scan': () => chooseFile('image/*', async (f) => { try { const [b] = await new BarcodeDetector().detect(await createImageBitmap(f)); if (!b) throw 0; $('#food-q').value = b.rawValue; A['food-net'](); } catch { toast('Não consegui ler o código. Digite os números.'); } }),
  'food-pick': (k) => { const f = shown[k]; ui.form = { food: f, g: f.portion || 100, meal: ui.sheet.v }; openSheet('portion'); },
  'food-edit': (id) => { const e = s.food.find((x) => x.id === id); ui.form = { food: e.base, g: e.g, meal: e.meal, id }; openSheet('portion'); },
  'food-times': (k) => { ui.form.g = (ui.form.food.portion || 100) * k; drawSheet(); },
  'food-new': () => { ui.form = { meal: ui.sheet.v }; openSheet('food-new'); },
  'food-create': () => {
    const v = (k) => num($('#fn-' + k).value), f = { name: $('#fn-n').value.trim(), kcal: v('kcal'), p: v('p'), c: v('c'), f: v('f'), portion: 100, label: '100 g' };
    if (!f.name || !(f.kcal >= 0 && f.kcal <= 900) || f.p + f.c + f.f > 100 || Math.min(f.p, f.c, f.f) < 0) { toast('Confira o nome e os valores por 100 g.'); return; }
    patch({ foods: [...s.foods.filter((x) => x.name !== f.name), f] }, false); ui.form = { food: f, g: 100, meal: ui.form.meal }; openSheet('portion');
  },
  'food-save': () => {
    const { food: base, g, meal, id } = ui.form; if (!(g > 0 && g <= 5000)) { toast('Informe a quantidade em gramas.'); return; }
    const e = { id: id || S.uid(), day: id ? s.food.find((x) => x.id === id).day : dayOf(ui.day), meal, name: base.name, g, base, ...portion(base, g) };
    closeSheet(); patch({ food: id ? s.food.map((x) => (x.id === id ? e : x)) : [...s.food, e] });
  },
  'food-del': (id) => patch({ food: s.food.filter((e) => e.id !== id) }),
  edit: () => openDraft(s.sessions.find((w) => w.id === ui.session)), past: () => openDraft(null),
  'draft-cancel': () => { ui.draft = null; render(); scrollTo(0, 0); }, 'draft-save': saveDraft,
  'd-remove': (i) => { ui.draft.exercises.splice(+i, 1); render(); }, 'd-del': (v) => { const [i, j] = v.split(':'); const e = ui.draft.exercises[i]; e.sets.splice(+j, 1); if (!e.sets.length) ui.draft.exercises.splice(+i, 1); render(); },
  'd-set': (i) => { const l = ui.draft.exercises[i].sets; l.push({ ...l[l.length - 1], drop: undefined, done: true }); render(); },
  'del-session': () => { closeSheet(); ui.session = null; replan({ sessions: E.recalcRecords(s.sessions.filter((w) => w.id !== delId)) }); scrollTo(0, 0); toast('Treino apagado'); },
  wipe: () => { closeSheet(); S.photos.clear().catch(() => {}); S.forget().catch(() => {}); D.registerCustom([]); Object.assign(ui, { tab: 'treino', step: 0, form: null, ex: null, work: null, session: null, day: null }); commit(S.blank()); scrollTo(0, 0); },
  export: async () => {
    const at = Date.now(), file = new File([await S.backup({ ...s, backupAt: at })], `treino-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
    if (navigator.maxTouchPoints && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; save(file); } } else save(file);
    patch({ backupAt: at }); toast('Cópia guardada');
  },
  'me-save': () => { const name = $('#me-n').value.trim(); closeSheet(); patch({ me: { ...s.me, name } }); },
  'me-clear': () => { closeSheet(); patch({ me: { ...s.me, photo: undefined } }); },
  'me-photo': () => chooseFile('image/*', async (f) => {
    try { const img = await createImageBitmap(f), k = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, 240, 240); closeSheet(); patch({ me: { ...s.me, photo: c.toDataURL('image/jpeg', 0.85) } }); } catch { toast('Não foi possível usar esta foto.'); }
  }),
  versions: async () => { try { ui.versions = await S.versions(); } catch { ui.versions = []; } openSheet('versions'); },
  version: async (id) => { const d = await S.version(id); if (!d) { toast('Esta versão não abriu.'); return; } closeSheet(); D.registerCustom(d.custom); commit(d); toast('Versão restaurada'); },
  import: () => chooseFile('.json,application/json', async (f) => { try { const { photos, ...d } = S.parseBackup(await f.text()); if (Array.isArray(photos)) await S.restorePhotos(photos); D.registerCustom(d.custom); commit(d); toast('Cópia restaurada'); } catch { toast('Este arquivo não é uma cópia válida deste app.'); } }),
};
document.addEventListener('click', (ev) => {
  if (ev.target === sheet) return closeSheet();
  const b = ev.target.closest('[data-act]'); if (!b || b.disabled) return;
  try { audio ??= new AudioContext(); audio.resume?.(); } catch { /* sem som */ }
  A[b.dataset.act](b.dataset.v);
});
document.addEventListener('focusin', (ev) => { if (ev.target.matches('[data-set],[data-ed]')) ev.target.select(); });
const readout = (ev) => { const g = ev.target.closest?.('[data-tip]'); if (g) g.closest('div').querySelector('[data-readout]').textContent = g.dataset.tip; };
document.addEventListener('pointerover', readout); document.addEventListener('focusin', readout);
const limit = (k, v) => Math.min(999, Math.max(0, k === 'reps' ? Math.round(num(v)) : num(v)));
document.addEventListener('input', (ev) => {
  const t = ev.target, d = t.dataset;
  if (d.form) { ui.form[d.form] = t.value; $('[data-act=step][data-v="1"]').disabled = !steps[ui.step](ui.form)[3]; }
  else if (d.f && ui.form) ui.form[d.f] = t.value;
  else if (d.draft) ui.draft[d.draft] = t.value;
  else if (d.ed) { const [i, j, k] = d.ed.split(':'); ui.draft.exercises[i].sets[j][k] = limit(k, t.value); }
  else if (t.id === 'q') { ui.q = t.value; $('#results').innerHTML = results(); }
  else if (t.id === 'pick-q') $('#pick-list').innerHTML = pickList(pickable(t.value));
  else if (d.note) patch({ notes: { ...s.notes, [d.note]: t.value } }, false);
  else if (t.id === 'food-q') { ui.found = null; $('#food-list').innerHTML = foodList(t.value.trim()); }
  else if (d.portion !== undefined) { ui.form.g = Math.max(0, num(t.value)); $('[data-macros]').textContent = macros(portion(ui.form.food, ui.form.g)); }
  else if (d.rec) $(`[data-rv="${d.rec}"]`).textContent = t.value + '%';
  else if (d.set) { // salva a cada tecla; a mudança vale para as próximas séries iguais
    const [i, l, j, k] = d.set.split(':'), v = limit(k, t.value);
    editW((a) => { const sets = a.exercises[i][l], old = sets[j][k]; sets[j][k] = v; if (l === 'sets') for (let n = +j + 1; n < sets.length; n++) if (!sets[n].done && !sets[n].drop && sets[n][k] === old) { sets[n][k] = v; const el = $(`[data-set="${i}:${l}:${n}:${k}"]`); if (el) el.value = k === 'kg' ? fmt(v, 2) : v; } }, false);
    if (k === 'kg' && l === 'sets') { const e = s.active.exercises[i], cur = e.sets.find((x) => !x.done) || e.sets[0]; $('[data-bar]').innerHTML = barbell(BY_ID[e.id], cur.kg); }
  }
});
document.addEventListener('change', (ev) => {
  const t = ev.target, d = t.dataset;
  if (d.f === 'load') drawSheet();
  else if (d.ui) { ui[d.ui] = t.type === 'checkbox' ? t.checked : t.value; if (d.ui === 'metric') render(); else $('#results').innerHTML = results(); }
  else if (d.flag) replan({ profile: { ...s.profile, [d.flag]: t.checked } });
  else if (d.focus) replan({ profile: { ...s.profile, focus: { ...s.profile.focus, [d.focus]: t.value || undefined } } });
  else if (d.profile) {
    const k = d.profile; let v = ['days', 'minutes'].includes(k) ? +t.value : t.value;
    if (k === 'weight') { v = num(v); if (v < 30 || v > 300) { toast('Informe um peso entre 30 e 300 kg.'); render(); return; } }
    const profile = { ...s.profile, [k]: v }; if (k === 'days' && SPLITS[profile.split]) profile.split = E.defaultSplit(v, profile.level);
    replan({ profile, ...(k === 'split' || k === 'days' ? { cursor: 0 } : {}), ...(k === 'weight' ? { body: [...s.body, { id: S.uid(), at: Date.now(), weight: v }] } : {}) }); if (ui.sheet) drawSheet(); toast('Próximo treino atualizado');
  } else if (d.gym || d.equip) {
    patch({ gyms: s.gyms.map((g) => (g.id !== ui.sheet.v ? g : d.equip ? { ...g, equipment: toggle(g.equipment, d.equip) } : { ...g, [d.gym]: d.gym === 'maxDb' ? Math.max(1, num(t.value)) : t.value.trim() || g.name })) }, false);
  } else if (d.rec) patch({ recovery: { ...s.recovery, [d.rec]: { value: +t.value, at: Date.now() } } }, false);
});

/* Guarda onde a pessoa estava, para fechar e abrir sem perder um cadastro ou uma edição pela metade. */
const PLACE = 'anilha.tela';
function remember() { try { localStorage.setItem(PLACE, JSON.stringify({ at: Date.now(), tab: ui.tab, work: ui.work, ex: ui.ex, session: ui.session, day: ui.day, draft: ui.draft, step: ui.step, form: s.profile ? null : ui.form })); } catch { /* opcional */ } }
function comeBack() {
  let p = null; try { p = JSON.parse(localStorage.getItem(PLACE)); } catch { /* começa do início */ } if (!p) return;
  if (!s.profile) { if (p.form && steps[p.step]) { ui.form = p.form; ui.step = p.step; } return; }
  if (p.draft) ui.draft = p.draft;
  if (Date.now() - p.at < 6 * 36e5) Object.assign(ui, { tab: TABS[p.tab] ? p.tab : 'treino', work: p.work ?? null, ex: BY_ID[p.ex] ? p.ex : null, session: p.session, day: p.day ?? null });
}
const leaving = () => { remember(); S.flush(); };
addEventListener('pagehide', leaving); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leaving(); });
document.addEventListener('input', remember); document.addEventListener('click', () => setTimeout(remember));

if (s.profile && !s.next) s.next = E.nextWorkout(s);
comeBack();
syncRest();
if (s.active && ui.work === null && ui.tab === 'treino' && !ui.ex && !ui.draft) ui.work = 'list';
if (s.profile) { S.save(s); S.protect(); }
else S.version('agora').then((d) => { if (!d || s.profile) return; D.registerCustom(d.custom); ui.form = null; commit(d); toast('Seus dados foram recuperados'); }, () => {});
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
