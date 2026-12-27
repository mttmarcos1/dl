// Mapa muscular desenhado para este app. Cada metade é espelhada no eixo x = 50.
const SHOULDER = 'M67 35C75 34 81 40 81 50C77 52 73 49 71 46C69 42 67 39 66 36z';
const ARM = 'M73 50C77 53 80 53 81 52C84 59 84 67 82 73C78 74 75 72 74 68C73 62 72 56 73 50z';
const BASE = [
  'M50 23H55L57 31L67 36L50 38z', 'M75 74C79 76 82 76 83 75C87 84 88 93 88 101L83 102C79 94 76 84 75 74z',
  'M83 103L89 102C91 108 90 113 87 115C84 113 83 108 83 103z', 'M58 148H68L67 155H59z', 'M59 191H67L70 198H58z',
];
const PARTS = {
  front: {
    base: [...BASE, 'M64 58L69 55C70 65 68 76 68 84L63 89C65 78 65 68 64 58z', 'M50 101C56 99 62 93 68 86L71 96C64 100 57 106 52 112L50 112z', 'M58 157C62 155 66 155 68 157C71 167 69 178 66 190L60 190C57 180 56 168 58 157z'],
    ombros: [SHOULDER], biceps: [ARM], peito: ['M51 39L65 37C69 42 71 47 70 52C66 59 57 60 51 56z'],
    abdomen: ['M51 59C55 61 60 61 63 59L63 68L51 69z', 'M51 71L63 70L62.500 79L51 80z', 'M51 82L62 81L61.500 89C58 95 54 98 51 99z'],
    quadriceps: ['M71 97C76 110 75 128 69 143C66 147 60 147 57 143C53 131 52 122 53 112C58 106 65 101 71 97z'],
  },
  back: {
    base: [...BASE, 'M51 91L60 84L67 87L69 92L51 96z', 'M60 181H66L66 190H60z'],
    costas: ['M51 31L57 31L66 36.500L60 48L51 58z', 'M67 39C69 45 71 50 69 57C67 68 62 77 59 82L51 88L51 61L61 49z'],
    ombros: [SHOULDER], triceps: [ARM], gluteos: ['M51 98L69 93C74 100 74 108 70 114C63 119 55 118 51 113z'],
    posterior: ['M53 118C60 121 67 120 72 115C75 126 73 138 68 147L58 147C54 138 52 128 53 118z'],
    panturrilha: ['M58 156H68C73 163 71 173 66 180L60 180C55 172 55 163 58 156z'],
  },
};
const FRONT = ['peito', 'ombros', 'biceps', 'abdomen', 'quadriceps'];
export const sideOf = (m) => (FRONT.includes(m) ? 'front' : 'back');

/** fills: { músculo: [cor, opacidade] } */
export function figure(side, fills = {}) {
  const paint = (k) => (fills[k] ? `fill="${fills[k][0]}" fill-opacity="${fills[k][1]}"` : 'fill="#3a3a3d"');
  const half = Object.entries(PARTS[side]).map(([k, ds]) => ds.map((d) => `<path d="${d}" fill="#3a3a3d"/>${k !== 'base' && fills[k] ? `<path d="${d}" ${paint(k)}/>` : ''}`).join('')).join('');
  return `<ellipse cx="50" cy="13" rx="8.500" ry="10.500" fill="#3a3a3d"/><g>${half}</g><g transform="translate(100) scale(-1 1)">${half}</g>`;
}
const lit = (main, second = []) => ({ ...Object.fromEntries(second.map((m) => [m, ['var(--accent)', 0.35]])), ...Object.fromEntries(main.map((m) => [m, ['var(--accent)', 1]])) });
/** Frente e costas lado a lado. */
export const bodyPair = (main, second, cls = '') => `<svg class="body ${cls}" viewBox="4 0 192 200" aria-hidden="true">${figure('front', lit(main, second))}<g transform="translate(100)">${figure('back', lit(main, second))}</g></svg>`;
export const bodyFills = (fills, label) => `<svg class="body" viewBox="4 0 192 200" role="img" aria-label="${label}">${figure('front', fills)}<g transform="translate(100)">${figure('back', fills)}</g></svg>`;
const CROP = { peito: 22, costas: 26, ombros: 14, biceps: 28, triceps: 28, abdomen: 44, gluteos: 74, quadriceps: 86, posterior: 98, panturrilha: 128 };
export const thumb = (ex) => `<svg class="thumb" viewBox="15 ${CROP[ex.muscle]} 70 70" aria-hidden="true">${figure(sideOf(ex.muscle), lit([ex.muscle], ex.secondary))}</svg>`;
