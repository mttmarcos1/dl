// Valores aproximados por 100 g: kcal, proteína, carboidrato, gordura. Depois, a porção comum em gramas e seu nome.
const F = `Arroz branco cozido|128|2.5|28|0.2|100|4 colheres de sopa
Arroz integral cozido|124|2.6|26|1|100|4 colheres de sopa
Feijão carioca cozido|76|4.8|14|0.5|100|1 concha
Feijão preto cozido|77|4.5|14|0.5|100|1 concha
Lentilha cozida|93|6.3|16|0.5|100|1 concha
Grão-de-bico cozido|130|7|21|2|100|1 concha
Macarrão cozido|125|4.5|25|0.7|150|1 prato raso
Batata inglesa cozida|52|1.2|12|0|150|1 unidade
Batata-doce cozida|77|0.6|18|0.1|150|1 unidade
Mandioca cozida|125|0.6|30|0.3|100|2 pedaços
Cuscuz de milho|113|2.2|25|0.7|135|1 fatia
Tapioca (goma)|240|0|60|0|60|1 unidade
Farofa pronta|406|2.1|80|9|30|2 colheres de sopa
Pão francês|300|8|58|3|50|1 unidade
Pão de forma integral|253|9.4|50|3.7|50|2 fatias
Pão de queijo|363|5|34|24|40|1 unidade
Aveia em flocos|394|14|67|8.5|30|3 colheres de sopa
Granola|420|10|66|13|40|4 colheres de sopa
Biscoito cream cracker|432|10|69|14|24|4 unidades
Peito de frango grelhado|159|32|0|2.5|120|1 filé
Coxa de frango assada sem pele|167|27|0|6|100|2 unidades
Patinho moído refogado|219|36|0|7|100|4 colheres de sopa
Contrafilé grelhado|278|32|0|16|120|1 bife
Alcatra grelhada|241|32|0|12|120|1 bife
Lombo de porco assado|210|36|0|6.4|100|1 fatia
Linguiça de frango grelhada|244|18|0|18|60|1 gomo
Tilápia grelhada|128|26|0|2.7|120|1 filé
Salmão grelhado|229|24|0|14|120|1 posta
Atum em água|116|26|0|0.8|60|meia lata
Sardinha em óleo|285|16|0|24|60|2 unidades
Camarão cozido|90|19|0|1|100|1 porção
Ovo cozido|146|13|0.6|9.5|50|1 unidade
Ovo frito|240|16|1.2|19|50|1 unidade
Clara de ovo|50|11|0.7|0.2|35|1 unidade
Tofu|64|6.6|2.1|4|100|1 fatia
Presunto|94|14|2|2.7|30|2 fatias
Leite integral|60|3|4.7|3.2|200|1 copo
Leite desnatado|35|3.4|5|0.2|200|1 copo
Iogurte natural|51|4|2|3|170|1 pote
Iogurte grego natural|97|9|4|5|100|1 pote
Queijo minas frescal|264|17|3|20|30|1 fatia
Muçarela|330|23|3|25|30|2 fatias
Requeijão|257|9.6|2.4|23|30|1 colher de sopa
Queijo cottage|98|11|3.4|4.3|100|4 colheres de sopa
Whey protein em pó|390|78|8|5|30|1 dose
Creatina|0|0|0|0|5|1 dose
Banana-prata|98|1.3|26|0.1|70|1 unidade
Maçã|56|0.3|15|0|130|1 unidade
Mamão papaia|40|0.5|10|0.1|150|meia unidade
Laranja|37|1|9|0.1|150|1 unidade
Manga|64|0.4|17|0.3|140|1 unidade
Abacaxi|48|0.9|12|0.1|100|1 fatia
Uva|53|0.7|14|0.2|100|1 cacho pequeno
Morango|30|0.9|7|0.3|100|8 unidades
Melancia|33|0.9|8|0|200|1 fatia
Abacate|96|1.2|6|8.4|100|4 colheres de sopa
Açaí com xarope|110|0.7|21|4|200|1 tigela
Alface|11|1.3|2|0.2|30|1 prato
Tomate|15|1.1|3|0.2|80|4 rodelas
Cenoura cozida|30|0.8|7|0.2|60|3 colheres de sopa
Brócolis cozido|25|2.1|4.4|0.5|80|1 xícara
Couve refogada|90|1.7|9|6.6|50|2 colheres de sopa
Abóbora cozida|48|1.4|11|0.7|100|2 colheres de servir
Azeite de oliva|884|0|0|100|8|1 colher de sopa
Manteiga|726|0.4|0|82|10|1 colher de chá cheia
Pasta de amendoim|590|25|20|50|20|1 colher de sopa
Amendoim torrado|606|22|19|54|30|1 punhado
Castanha-do-pará|643|15|15|63|8|2 unidades
Castanha de caju|570|18|29|46|30|1 punhado
Chocolate ao leite|540|7|60|30|25|1 barra pequena
Mel|309|0|84|0|20|1 colher de sopa
Açúcar|387|0|99|0|5|1 colher de chá
Café sem açúcar|2|0|0|0|100|1 xícara
Refrigerante|39|0|10|0|350|1 lata
Suco de laranja|40|0.7|9|0.1|250|1 copo
Cerveja|41|0.6|3.3|0|350|1 lata
Pizza de muçarela|270|11|32|11|110|1 fatia
Coxinha de frango|283|10|34|12|80|1 unidade
Hambúrguer completo|250|13|23|12|200|1 unidade
Batata frita|267|5|36|13|100|1 porção`;
export const FOODS = F.split('\n').map((l) => { const [name, ...n] = l.split('|'), v = n.slice(0, 5).map(Number); return { name, kcal: v[0], p: v[1], c: v[2], f: v[3], portion: v[4], label: n[5] }; });
export const MEALS = { cafe: 'Café da manhã', almoco: 'Almoço', lanche: 'Lanches', jantar: 'Jantar' };
export const AIMS = { ganhar: { label: 'Ganhar peso', add: 250 }, manter: { label: 'Manter o peso', add: 0 }, perder: { label: 'Perder gordura', add: -400 } };
/** Meta diária: Mifflin-St Jeor com a rotina de treino. Nunca abaixo do gasto em repouso nem com déficit antes dos 18 anos. */
export function targets(profile, diet) {
  const w = profile.weight, rest = 10 * w + 6.25 * diet.height - 5 * diet.age + (profile.sex === 'f' ? -161 : 5);
  const add = diet.age < 18 && diet.aim === 'perder' ? 0 : AIMS[diet.aim].add;
  const kcal = Math.round(Math.max(rest, rest * (profile.days <= 3 ? 1.375 : profile.days <= 5 ? 1.5 : 1.65) + add) / 10) * 10;
  const p = Math.round(w * 1.8), f = Math.round(w * 0.9);
  return { kcal, p, f, c: Math.max(0, Math.round((kcal - p * 4 - f * 9) / 4)) };
}
export const sum = (list) => list.reduce((a, e) => ({ kcal: a.kcal + e.kcal, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { kcal: 0, p: 0, c: 0, f: 0 });
export const portion = (food, g) => Object.fromEntries(['kcal', 'p', 'c', 'f'].map((k) => [k, (food[k] * g) / 100]));
/** Converte um produto do Open Food Facts. Sem calorias, não serve. */
export function fromOFF(x) {
  const n = x?.nutriments || {}, kcal = n['energy-kcal_100g'] ?? (n['energy-kj_100g'] ?? NaN) / 4.184, name = [].concat(x?.product_name || '')[0];
  if (!name || !Number.isFinite(+kcal)) return null;
  const brand = String([].concat(x.brands || '')[0]).replace(/^xx:/, '').split(',')[0];
  return { name: brand ? `${name} (${brand})` : name, kcal: +kcal, p: +n.proteins_100g || 0, c: +n.carbohydrates_100g || 0, f: +n.fat_100g || 0, portion: 100, label: '100 g' };
}
const OFF = 'https://world.openfoodfacts.org';
const get = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error('rede'); return r.json(); };
export const searchOFF = async (q) => ((await get(`${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&json=1&page_size=20&cc=br&lc=pt&fields=code,product_name,brands,nutriments`)).products || []).map(fromOFF).filter(Boolean);
export const codeOFF = async (c) => fromOFF((await get(`${OFF}/api/v2/product/${c}?fields=product_name,brands,nutriments`)).product);
