// Dados próprios do app. Proporções de 1RM são estimativas iniciais conservadoras:
// servem só de ponto de partida e são substituídas pelo que você registra.
export const MUSCLES = {
  peito: 'Peito', costas: 'Costas', ombros: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps',
  quadriceps: 'Quadríceps', posterior: 'Posterior', gluteos: 'Glúteos', panturrilha: 'Panturrilha', abdomen: 'Abdômen',
};
export const LOWER = ['quadriceps', 'posterior', 'gluteos', 'panturrilha'];

export const EQUIPMENT = {
  barra: 'Barra e anilhas', rack: 'Suporte de agachamento', banco: 'Banco', halteres: 'Halteres', smith: 'Smith',
  polia: 'Polia', maquinas: 'Máquinas de peso', legpress: 'Leg press', barrafixa: 'Barra fixa', paralelas: 'Paralelas',
};
export const GYM_PRESETS = {
  grande: { label: 'Academia grande', hint: 'Tem quase tudo', equipment: Object.keys(EQUIPMENT), maxDb: 50 },
  pequena: { label: 'Academia pequena', hint: 'Prédio, hotel ou estúdio', equipment: ['banco', 'halteres', 'polia', 'maquinas'], maxDb: 30 },
  casa: { label: 'Em casa', hint: 'Halteres e peso do corpo', equipment: ['banco', 'halteres'], maxDb: 20 },
};

export const GOALS = {
  massa: { label: 'Ganhar músculo', hint: '8 a 12 repetições', comp: [3, 8, 120], iso: [3, 12, 75] },
  forca: { label: 'Ficar mais forte', hint: 'Poucas repetições, carga alta', comp: [4, 5, 180], iso: [3, 8, 90] },
  saude: { label: 'Melhorar a forma física', hint: 'Cargas moderadas e constância', comp: [3, 10, 90], iso: [3, 12, 60] },
  resistencia: { label: 'Ganhar resistência', hint: '15 ou mais repetições, pouco descanso', comp: [3, 15, 45], iso: [3, 18, 40] },
};
export const LEVELS = {
  zero: { label: 'Nunca treinei', hint: 'Vou aprender do começo', k: 0.45, n: 0 },
  iniciante: { label: 'Iniciante', hint: 'Menos de 1 ano', k: 0.65, n: 1 },
  intermediario: { label: 'Intermediário', hint: '1 a 3 anos', k: 1, n: 2 },
  avancado: { label: 'Avançado', hint: 'Mais de 3 anos', k: 1.25, n: 3 },
};
export const VARIETY = {
  consistente: { label: 'Consistente', hint: 'Repete os exercícios. Melhor para medir evolução' },
  equilibrado: { label: 'Equilibrado', hint: 'Mantém os principais e alterna os demais' },
  variado: { label: 'Variado', hint: 'Muda bastante a cada treino' },
};

const DAY = {
  full: ['Corpo inteiro', ['quadriceps', 'peito', 'costas', 'posterior', 'ombros', 'abdomen']],
  upper: ['Superiores', ['peito', 'costas', 'ombros', 'biceps', 'triceps']],
  lower: ['Inferiores', ['quadriceps', 'posterior', 'gluteos', 'panturrilha', 'abdomen']],
  push: ['Empurrar', ['peito', 'ombros', 'triceps']],
  pull: ['Puxar', ['costas', 'biceps', 'abdomen']],
  legs: ['Pernas', ['quadriceps', 'posterior', 'gluteos', 'panturrilha']],
  chest: ['Peito', ['peito', 'abdomen']],
  back: ['Costas', ['costas']],
  shoulders: ['Ombros', ['ombros']],
  arms: ['Braços', ['biceps', 'triceps']],
};
const days = (...k) => k.map((x) => ({ name: DAY[x][0], muscles: DAY[x][1] }));
export const SPLITS = {
  full: { label: 'Corpo inteiro', best: [1, 2, 3], hint: 'Tudo em cada treino', days: days('full') },
  ul: { label: 'Superiores / Inferiores', best: [2, 4], hint: 'Equilíbrio entre estímulo e descanso', days: days('upper', 'lower') },
  ppl: { label: 'Empurrar / Puxar / Pernas', best: [3, 6, 7], hint: 'Mais volume por músculo', days: days('push', 'pull', 'legs') },
  ulf: { label: 'Superiores / Inferiores / Corpo inteiro', best: [3], hint: 'Cada músculo duas vezes em três dias', days: days('upper', 'lower', 'full') },
  pplu: { label: 'Empurrar / Puxar / Pernas / Superiores', best: [4], hint: 'Ênfase na parte de cima', days: days('push', 'pull', 'legs', 'upper') },
  pplul: { label: 'Empurrar / Puxar / Pernas / Sup. / Inf.', best: [5], hint: 'Frequência e volume altos', days: days('push', 'pull', 'legs', 'upper', 'lower') },
  bro: { label: 'Um grupo por dia', best: [5], hint: 'Cada músculo uma vez por semana', days: days('chest', 'back', 'legs', 'shoulders', 'arms') },
  adaptativo: { label: 'Adaptativo', best: [], hint: 'Escolhe os músculos mais descansados. Bom para semanas irregulares', days: days('push', 'pull', 'legs') },
};

// id, nome, músculo, secundários, tipo de carga, equipamento, composto, nível mínimo, padrão, 1RM/peso corporal, dica
// Halteres: carga por halter. Peso do corpo: a proporção vira repetições iniciais.
const R = [
  ['supino-reto', 'Supino reto com barra', 'peito', ['triceps', 'ombros'], 'barra', ['barra', 'banco', 'rack'], 1, 1, 'supino', 1.1, 'Escápulas juntas e pés firmes. Desça a barra até o meio do peito e empurre sem tirar o quadril do banco.'],
  ['supino-halter', 'Supino reto com halteres', 'peito', ['triceps', 'ombros'], 'halter', ['halteres', 'banco'], 1, 0, 'supino', 0.42, 'Desça até sentir o peito alongar, com cotovelos a cerca de 45° do tronco. Suba sem bater os halteres.'],
  ['supino-inclinado', 'Supino inclinado com barra', 'peito', ['ombros', 'triceps'], 'barra', ['barra', 'banco', 'rack'], 1, 2, 'inclinado', 0.9, 'Banco a 30°. Leve a barra à parte alta do peito, com os antebraços na vertical.'],
  ['supino-inclinado-halter', 'Supino inclinado com halteres', 'peito', ['ombros', 'triceps'], 'halter', ['halteres', 'banco'], 1, 1, 'inclinado', 0.36, 'Banco a 30°. Controle a descida e não deixe os ombros subirem em direção às orelhas.'],
  ['supino-maquina', 'Supino na máquina', 'peito', ['triceps', 'ombros'], 'maquina', ['maquinas'], 1, 0, 'supino', 1.0, 'Ajuste o assento para as alças ficarem na linha do peito. Não trave os cotovelos no fim.'],
  ['supino-smith', 'Supino inclinado no Smith', 'peito', ['ombros', 'triceps'], 'barra', ['smith', 'banco'], 1, 1, 'inclinado', 0.85, 'Posicione o banco para a barra descer na parte alta do peito. Destrave só com os pés firmes.'],
  ['crucifixo-halter', 'Crucifixo com halteres', 'peito', [], 'halter', ['halteres', 'banco'], 0, 1, 'crucifixo', 0.2, 'Cotovelos levemente dobrados o tempo todo. Abra até a linha do ombro, sem forçar além.'],
  ['crucifixo-polia', 'Crucifixo na polia', 'peito', [], 'polia', ['polia'], 0, 1, 'crucifixo', 0.22, 'Um passo à frente, tronco levemente inclinado. Una as mãos à frente do peito e volte devagar.'],
  ['peck-deck', 'Voador na máquina', 'peito', [], 'maquina', ['maquinas'], 0, 0, 'crucifixo', 0.75, 'Costas apoiadas no encosto. Feche contraindo o peito, sem empurrar com as mãos.'],
  ['flexao', 'Flexão de braço', 'peito', ['triceps', 'ombros'], 'corpo', [], 1, 0, 'supino', 20, 'Corpo reto da cabeça aos pés. Se precisar, apoie os joelhos ou as mãos em um banco.'],
  ['remada-curvada', 'Remada curvada com barra', 'costas', ['biceps', 'posterior'], 'barra', ['barra'], 1, 2, 'remada', 0.9, 'Tronco inclinado e coluna neutra. Puxe em direção ao umbigo, sem dar impulso.'],
  ['remada-halter', 'Remada unilateral com halter', 'costas', ['biceps'], 'halter', ['halteres', 'banco'], 1, 0, 'remada', 0.4, 'Apoie mão e joelho no banco. Leve o cotovelo para trás, perto do tronco.'],
  ['remada-baixa', 'Remada baixa na polia', 'costas', ['biceps'], 'polia', ['polia'], 1, 0, 'remada', 0.85, 'Peito aberto e tronco parado. Puxe até o abdômen e segure um instante.'],
  ['remada-maquina', 'Remada na máquina', 'costas', ['biceps'], 'maquina', ['maquinas'], 1, 0, 'remada', 0.9, 'Peito no apoio. Puxe com os cotovelos e junte as escápulas no fim.'],
  ['puxada-frente', 'Puxada pela frente', 'costas', ['biceps'], 'polia', ['polia'], 1, 0, 'puxada', 0.85, 'Leve a barra à parte alta do peito. Pense em puxar com os cotovelos, não com as mãos.'],
  ['puxada-neutra', 'Puxada com pegada neutra', 'costas', ['biceps'], 'polia', ['polia'], 1, 0, 'puxada', 0.85, 'Palmas voltadas uma para a outra. Desça o puxador até o peito com o tronco firme.'],
  ['barra-fixa', 'Barra fixa', 'costas', ['biceps'], 'corpo', ['barrafixa'], 1, 2, 'puxada', 8, 'Comece com os ombros ativos. Suba até o queixo passar da barra e desça por completo.'],
  ['pulldown-braco', 'Pulldown com braços estendidos', 'costas', [], 'polia', ['polia'], 0, 1, 'pullover', 0.35, 'Cotovelos quase retos. Leve a barra até as coxas contraindo a lateral das costas.'],
  ['remada-inclinada', 'Remada com apoio no banco', 'costas', ['biceps', 'ombros'], 'halter', ['halteres', 'banco'], 1, 1, 'remada2', 0.32, 'Deite de frente no banco inclinado. Puxe os halteres ao lado do tronco sem tirar o peito do apoio.'],
  ['superman', 'Superman no solo', 'costas', ['gluteos'], 'corpo', [], 0, 0, 'lombar', 18, 'De bruços, eleve braços e pernas ao mesmo tempo. Segure um segundo e desça devagar.'],
  ['desenvolvimento-barra', 'Desenvolvimento com barra', 'ombros', ['triceps'], 'barra', ['barra', 'rack'], 1, 2, 'desenvolvimento', 0.68, 'Abdômen firme e glúteos contraídos. Empurre a barra acima da cabeça, sem arquear a lombar.'],
  ['desenvolvimento-halter', 'Desenvolvimento com halteres', 'ombros', ['triceps'], 'halter', ['halteres', 'banco'], 1, 0, 'desenvolvimento', 0.27, 'Sentado, costas apoiadas. Desça até a altura das orelhas e empurre para cima.'],
  ['desenvolvimento-maquina', 'Desenvolvimento na máquina', 'ombros', ['triceps'], 'maquina', ['maquinas'], 1, 0, 'desenvolvimento', 0.65, 'Ajuste o assento para as alças começarem na altura dos ombros.'],
  ['elevacao-lateral', 'Elevação lateral com halteres', 'ombros', [], 'halter', ['halteres'], 0, 0, 'lateral', 0.14, 'Suba até a altura dos ombros com os cotovelos levemente dobrados. Sem balançar o corpo.'],
  ['elevacao-lateral-polia', 'Elevação lateral na polia', 'ombros', [], 'polia', ['polia'], 0, 1, 'lateral', 0.12, 'Polia baixa, um braço por vez. Suba na lateral e controle a volta.'],
  ['crucifixo-inverso', 'Crucifixo inverso com halteres', 'ombros', ['costas'], 'halter', ['halteres'], 0, 0, 'posterior-ombro', 0.13, 'Tronco inclinado à frente. Abra os braços para os lados, sem encolher os ombros.'],
  ['face-pull', 'Face pull na polia', 'ombros', ['costas'], 'polia', ['polia'], 0, 1, 'posterior-ombro', 0.35, 'Puxe a corda em direção ao rosto, com os cotovelos altos e abertos.'],
  ['flexao-pike', 'Flexão pike', 'ombros', ['triceps'], 'corpo', [], 1, 1, 'desenvolvimento', 10, 'Quadril alto, corpo em V invertido. Desça a cabeça entre as mãos com controle.'],
  ['rosca-barra', 'Rosca direta com barra W', 'biceps', [], 'barraw', ['barra'], 0, 0, 'rosca', 0.45, 'Cotovelos ao lado do corpo. Suba sem jogar o tronco para trás.'],
  ['rosca-halter', 'Rosca alternada com halteres', 'biceps', [], 'halter', ['halteres'], 0, 0, 'rosca', 0.19, 'Gire a palma para cima durante a subida. Desça até estender o braço.'],
  ['rosca-martelo', 'Rosca martelo', 'biceps', [], 'halter', ['halteres'], 0, 0, 'martelo', 0.21, 'Palmas voltadas para dentro o tempo todo. Cotovelos parados.'],
  ['rosca-inclinada', 'Rosca no banco inclinado', 'biceps', [], 'halter', ['halteres', 'banco'], 0, 1, 'rosca2', 0.15, 'Banco a 60°, braços pendentes atrás do tronco. Não deixe os cotovelos avançarem.'],
  ['rosca-polia', 'Rosca na polia', 'biceps', [], 'polia', ['polia'], 0, 0, 'rosca', 0.42, 'Polia baixa. Mantenha a tensão no cabo também na descida.'],
  ['rosca-isometrica', 'Rosca com toalha', 'biceps', [], 'corpo', [], 0, 0, 'rosca', 15, 'Passe a toalha sob o pé e puxe contra a própria resistência, subindo devagar.'],
  ['triceps-corda', 'Tríceps na polia com corda', 'triceps', [], 'polia', ['polia'], 0, 0, 'extensao', 0.38, 'Cotovelos colados ao corpo. Abra a corda no fim do movimento.'],
  ['triceps-testa', 'Tríceps testa com barra W', 'triceps', [], 'barraw', ['barra', 'banco'], 0, 1, 'testa', 0.42, 'Desça a barra em direção à testa dobrando só os cotovelos.'],
  ['triceps-frances', 'Tríceps francês com halter', 'triceps', [], 'halter', ['halteres'], 0, 0, 'frances', 0.32, 'Segure um halter com as duas mãos atrás da cabeça. Estenda sem abrir os cotovelos.'],
  ['triceps-coice', 'Tríceps coice', 'triceps', [], 'halter', ['halteres'], 0, 0, 'extensao', 0.12, 'Tronco inclinado, braço paralelo ao chão. Estenda o antebraço para trás.'],
  ['paralelas', 'Mergulho nas paralelas', 'triceps', ['peito', 'ombros'], 'corpo', ['paralelas'], 1, 2, 'mergulho', 10, 'Desça até o cotovelo formar 90°. Tronco mais reto dá ênfase ao tríceps.'],
  ['supino-fechado', 'Supino fechado', 'triceps', ['peito'], 'barra', ['barra', 'banco', 'rack'], 1, 2, 'mergulho', 0.9, 'Mãos na largura dos ombros. Cotovelos perto do tronco na descida.'],
  ['flexao-fechada', 'Flexão com mãos próximas', 'triceps', ['peito'], 'corpo', [], 1, 0, 'mergulho', 14, 'Mãos sob o peito, cotovelos junto ao corpo. Apoie os joelhos se precisar.'],
  ['agachamento', 'Agachamento com barra', 'quadriceps', ['gluteos', 'posterior'], 'barra', ['barra', 'rack'], 1, 1, 'agachamento', 1.4, 'Pés na largura dos ombros. Desça com o peito aberto e os joelhos na direção dos pés.'],
  ['agachamento-frontal', 'Agachamento frontal', 'quadriceps', ['gluteos'], 'barra', ['barra', 'rack'], 1, 3, 'agachamento', 1.1, 'Barra apoiada nos ombros, cotovelos altos. Tronco o mais reto possível.'],
  ['agachamento-taca', 'Agachamento com halter', 'quadriceps', ['gluteos'], 'halter', ['halteres'], 1, 0, 'agachamento', 0.45, 'Segure um halter junto ao peito. Desça entre os joelhos e suba empurrando o chão.'],
  ['leg-press', 'Leg press 45°', 'quadriceps', ['gluteos', 'posterior'], 'maquina', ['legpress'], 1, 0, 'press-perna', 2.4, 'Desça sem tirar o quadril do apoio. Não trave os joelhos ao subir.'],
  ['cadeira-extensora', 'Cadeira extensora', 'quadriceps', [], 'maquina', ['maquinas'], 0, 0, 'extensora', 0.75, 'Alinhe o joelho com o eixo da máquina. Segure um instante em cima.'],
  ['bulgaro', 'Agachamento búlgaro com halteres', 'quadriceps', ['gluteos'], 'halter', ['halteres', 'banco'], 1, 1, 'unilateral', 0.26, 'Pé de trás no banco. Desça na vertical e empurre com o calcanhar da frente.'],
  ['afundo', 'Afundo com halteres', 'quadriceps', ['gluteos'], 'halter', ['halteres'], 1, 0, 'unilateral', 0.26, 'Um passo largo e desça até o joelho de trás quase tocar o chão. Alterne as pernas.'],
  ['agachamento-livre', 'Agachamento sem carga', 'quadriceps', ['gluteos'], 'corpo', [], 1, 0, 'agachamento', 28, 'Braços à frente para equilibrar. Desça até onde mantiver os calcanhares no chão.'],
  ['terra-romeno', 'Terra romeno com barra', 'posterior', ['gluteos', 'costas'], 'barra', ['barra'], 1, 1, 'dobradica', 1.15, 'Leve o quadril para trás com a barra rente às pernas. Coluna neutra do início ao fim.'],
  ['terra-romeno-halter', 'Terra romeno com halteres', 'posterior', ['gluteos'], 'halter', ['halteres'], 1, 0, 'dobradica', 0.45, 'Joelhos levemente dobrados. Desça até sentir alongar atrás da coxa e volte com o quadril.'],
  ['levantamento-terra', 'Levantamento terra', 'posterior', ['gluteos', 'costas'], 'barra', ['barra'], 1, 2, 'dobradica', 1.65, 'Barra sobre o meio do pé. Empurre o chão e mantenha a barra colada ao corpo.'],
  ['mesa-flexora', 'Mesa flexora', 'posterior', [], 'maquina', ['maquinas'], 0, 0, 'flexora', 0.55, 'Quadril no apoio. Dobre os joelhos por completo e volte devagar.'],
  ['cadeira-flexora', 'Cadeira flexora', 'posterior', [], 'maquina', ['maquinas'], 0, 0, 'flexora', 0.65, 'Prenda bem as coxas. Puxe os calcanhares para baixo e controle a volta.'],
  ['flexora-toalha', 'Flexora deslizante no solo', 'posterior', ['gluteos'], 'corpo', [], 0, 0, 'flexora', 12, 'De costas, calcanhares sobre uma toalha. Eleve o quadril e deslize os pés para longe e de volta.'],
  ['elevacao-pelvica', 'Elevação pélvica com barra', 'gluteos', ['posterior'], 'barra', ['barra', 'banco'], 1, 1, 'ponte', 1.6, 'Escápulas no banco e queixo levemente baixo. Suba até alinhar o tronco com as coxas.'],
  ['elevacao-pelvica-halter', 'Elevação pélvica com halter', 'gluteos', ['posterior'], 'halter', ['halteres'], 1, 0, 'ponte', 0.55, 'Halter apoiado no quadril. Contraia os glúteos no alto por um segundo.'],
  ['abdutora', 'Cadeira abdutora', 'gluteos', [], 'maquina', ['maquinas'], 0, 0, 'abducao', 0.8, 'Abra as pernas sem dar impulso. Volte devagar, sem soltar o peso.'],
  ['coice-polia', 'Coice na polia', 'gluteos', [], 'polia', ['polia'], 0, 0, 'coice', 0.25, 'Leve a perna para trás sem arquear a lombar. Uma perna por vez.'],
  ['ponte-solo', 'Ponte de glúteos unilateral', 'gluteos', ['posterior'], 'corpo', [], 0, 0, 'ponte', 15, 'Um pé no chão, outra perna estendida. Suba o quadril sem girar o tronco.'],
  ['panturrilha-maquina', 'Panturrilha na máquina', 'panturrilha', [], 'maquina', ['maquinas'], 0, 0, 'panturrilha', 1.2, 'Desça o calcanhar por completo e suba o máximo que conseguir. Pausa em cima.'],
  ['panturrilha-halter', 'Panturrilha em pé com halteres', 'panturrilha', [], 'halter', ['halteres'], 0, 0, 'panturrilha', 0.38, 'Ponta dos pés em um degrau, se tiver. Movimento lento e completo.'],
  ['panturrilha-legpress', 'Panturrilha no leg press', 'panturrilha', [], 'maquina', ['legpress'], 0, 0, 'panturrilha2', 1.7, 'Só a ponta dos pés na plataforma. Joelhos quase retos, sem travar.'],
  ['panturrilha-livre', 'Panturrilha unilateral', 'panturrilha', [], 'corpo', [], 0, 0, 'panturrilha', 18, 'Apoie-se na parede. Uma perna por vez, subindo o máximo possível.'],
  ['abdominal-polia', 'Abdominal na polia', 'abdomen', [], 'polia', ['polia'], 0, 1, 'flexao-tronco', 0.6, 'De joelhos, enrole o tronco levando os cotovelos em direção às coxas.'],
  ['abdominal-maquina', 'Abdominal na máquina', 'abdomen', [], 'maquina', ['maquinas'], 0, 0, 'flexao-tronco', 0.6, 'Dobre o tronco com o abdômen, sem puxar com os braços.'],
  ['abdominal', 'Abdominal curto', 'abdomen', [], 'corpo', [], 0, 0, 'flexao-tronco', 24, 'Tire só os ombros do chão. Expire na subida e não puxe o pescoço.'],
  ['elevacao-pernas', 'Elevação de pernas', 'abdomen', [], 'corpo', [], 0, 0, 'elevacao-pernas', 14, 'Deitado, lombar colada no chão. Desça as pernas só até onde conseguir manter o apoio.'],
  ['elevacao-frontal', 'Elevação frontal com halteres', 'ombros', [], 'halter', ['halteres'], 0, 0, 'frontal', 0.14, 'Suba os halteres à frente até a altura dos ombros, sem balançar o tronco. Desça devagar.'],
  ['remada-alta', 'Remada alta com barra W', 'ombros', ['costas'], 'barraw', ['barra'], 0, 1, 'remada-alta', 0.5, 'Puxe a barra rente ao corpo com os cotovelos à frente das mãos. Pare na altura do peito.'],
  ['encolhimento', 'Encolhimento com halteres', 'costas', [], 'halter', ['halteres'], 0, 0, 'encolhimento', 0.5, 'Leve os ombros em direção às orelhas, segure um instante e desça por completo. Não gire os ombros.'],
  ['pullover', 'Pullover com halter', 'peito', ['costas'], 'halter', ['halteres', 'banco'], 0, 1, 'pullover2', 0.36, 'Segure um halter com as duas mãos sobre o peito. Desça atrás da cabeça com os cotovelos levemente dobrados.'],
  ['hack', 'Agachamento no hack', 'quadriceps', ['gluteos'], 'maquina', ['maquinas'], 1, 1, 'press-perna', 1.6, 'Costas e quadril no apoio. Desça controlando e suba sem travar os joelhos.'],
  ['terra-sumo', 'Levantamento terra sumô', 'posterior', ['gluteos', 'quadriceps'], 'barra', ['barra'], 1, 2, 'dobradica', 1.6, 'Pés bem afastados e pontas para fora. Mãos por dentro dos joelhos e coluna neutra.'],
  ['rosca-scott', 'Rosca Scott com barra W', 'biceps', [], 'barraw', ['barra', 'banco'], 0, 1, 'rosca3', 0.4, 'Braços inteiros apoiados no banco. Desça quase até estender e suba sem tirar os cotovelos do apoio.'],
  ['martelo-polia', 'Rosca martelo na polia', 'biceps', [], 'polia', ['polia'], 0, 1, 'martelo', 0.42, 'Use a corda na polia baixa, palmas voltadas uma para a outra. Cotovelos parados.'],
  ['triceps-frances-polia', 'Tríceps francês na polia', 'triceps', [], 'polia', ['polia'], 0, 1, 'frances', 0.36, 'De costas para a polia, tronco inclinado. Estenda os cotovelos à frente sem mover os braços.'],
  ['triceps-unilateral', 'Tríceps unilateral na polia', 'triceps', [], 'polia', ['polia'], 0, 1, 'extensao', 0.17, 'Um braço por vez, cotovelo junto ao corpo. Estenda por completo e volte devagar.'],
  ['afundo-barra', 'Afundo com barra', 'quadriceps', ['gluteos'], 'barra', ['barra', 'rack'], 1, 2, 'unilateral', 0.7, 'Barra apoiada nas costas. Desça na vertical até o joelho de trás quase tocar o chão.'],
  ['agachamento-smith', 'Agachamento no Smith', 'quadriceps', ['gluteos', 'posterior'], 'barra', ['smith'], 1, 0, 'agachamento', 1.3, 'Pés um pouco à frente da barra. Desça com as costas retas e suba empurrando o chão.'],
  ['voador-inverso', 'Voador inverso na máquina', 'ombros', ['costas'], 'maquina', ['maquinas'], 0, 0, 'posterior-ombro', 0.5, 'Peito no apoio. Abra os braços para trás até a linha dos ombros, sem encolhê-los.'],
  ['lateral-maquina', 'Elevação lateral na máquina', 'ombros', [], 'maquina', ['maquinas'], 0, 0, 'lateral', 0.4, 'Empurre com os antebraços até a altura dos ombros e volte devagar.'],
  ['panturrilha-sentado', 'Panturrilha sentado', 'panturrilha', [], 'maquina', ['maquinas'], 0, 0, 'panturrilha2', 0.8, 'Apoio sobre as coxas. Desça o calcanhar por completo e suba até o máximo.'],
];
export const EXERCISES = R.map(([id, name, muscle, secondary, load, needs, compound, level, pattern, ratio, cue]) =>
  ({ id, name, muscle, secondary, load, needs, compound: !!compound, level, pattern, ratio, cue }));
export const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
/** Inclui na biblioteca os exercícios criados pela pessoa. */
export function registerCustom(list = []) {
  for (let i = EXERCISES.length - 1; i >= 0; i--) if (EXERCISES[i].custom) { delete BY_ID[EXERCISES[i].id]; EXERCISES.splice(i, 1); }
  for (const c of list) {
    const needs = { barra: ['barra'], barraw: ['barra'], halter: ['halteres'], maquina: ['maquinas'], polia: ['polia'], corpo: [] }[c.load];
    const e = { ...c, needs, custom: true, secondary: [], compound: false, level: 0, pattern: c.id, ratio: 0, cue: c.cue || 'Exercício criado por você.' };
    EXERCISES.push(e); BY_ID[e.id] = e;
  }
}
export const CARDIO = { corrida: 'Corrida', caminhada: 'Caminhada', bicicleta: 'Bicicleta', eliptico: 'Elíptico', escada: 'Escada', remo: 'Remo', natacao: 'Natação', outro: 'Outro' };
export const MEASURES = { weight: ['Peso', 'kg'], waist: ['Cintura', 'cm'], hips: ['Quadril', 'cm'], chest: ['Peito', 'cm'], arm: ['Braço', 'cm'], thigh: ['Coxa', 'cm'] };
/** Rotinas prontas, para quem quer começar sem montar nada. */
export const READY = [
  { name: 'Força 5 exercícios', hint: 'Os grandes levantamentos', ids: ['agachamento', 'supino-reto', 'remada-curvada', 'desenvolvimento-barra', 'levantamento-terra'] },
  { name: 'Corpo inteiro em máquinas', hint: 'Simples para começar', ids: ['leg-press', 'supino-maquina', 'remada-maquina', 'cadeira-flexora', 'desenvolvimento-maquina', 'abdominal-maquina'] },
  { name: 'Só halteres', hint: 'Em casa ou academia cheia', ids: ['agachamento-taca', 'supino-halter', 'remada-halter', 'terra-romeno-halter', 'desenvolvimento-halter', 'rosca-martelo'] },
  { name: 'Sem equipamento', hint: 'Em qualquer lugar', ids: ['agachamento-livre', 'flexao', 'superman', 'ponte-solo', 'flexao-pike', 'elevacao-pernas'] },
  { name: 'Glúteos e pernas', hint: 'Ênfase no quadril', ids: ['elevacao-pelvica', 'bulgaro', 'terra-romeno', 'abdutora', 'coice-polia', 'panturrilha-maquina'] },
  { name: 'Braços', hint: 'Bíceps e tríceps', ids: ['rosca-barra', 'triceps-corda', 'rosca-martelo', 'triceps-testa', 'rosca-scott', 'triceps-unilateral'] },
];
export const LOADS = {
  barra: { label: 'Barra', step: 2.5, min: 20, bar: 20 }, barraw: { label: 'Barra W', step: 2.5, min: 10, bar: 10 },
  halter: { label: 'Halteres', step: 2, min: 1 }, maquina: { label: 'Máquina', step: 5, min: 5 },
  polia: { label: 'Polia', step: 2.5, min: 2.5 }, corpo: { label: 'Peso do corpo', step: 0, min: 0 },
};
