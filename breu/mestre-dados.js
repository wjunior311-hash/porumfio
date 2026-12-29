// Dados do mestre (capítulos 6, 7 e 10 do Livro Básico).
export const AMEACA = { Comum: 1, Forte: 2, Faminto: 4, Velho: 8 };
export const NOITES = [
  { k: 'tranquila', n: 'Tranquila', porPJ: 1 },
  { k: 'dura', n: 'Dura', porPJ: 1.5 },
  { k: 'terrivel', n: 'Terrível', porPJ: 2 },
];
export const FASES = [
  { k: 'crepusculo', n: 'Crepúsculo', parte: 0.2, d: 'Os primeiros chegam, rápidos e poucos.' },
  { k: 'breu', n: 'Breu', parte: 0.3, d: 'Eles chegam em número e testam cada traço.' },
  { k: 'hora-morta', n: 'Hora Morta', parte: 0.4, d: 'O pior momento. Os maiores aparecem.' },
  { k: 'antes-aurora', n: 'Antes da Aurora', parte: 0.1, d: 'Os que restam fogem para as fendas. Um Assombro encurralado ataca com +2 dados e não recua.' },
  { k: 'aurora', n: 'Aurora', parte: 0, d: 'As fendas fecham. O que ficou deste lado morre. A Brasa volta e o Pavor some.' },
];
export const FAMILIAS = ['Cinza', 'Raiz', 'Osso', 'Sopro', 'Lodo'];
export const BESTIARIO = [
{
"id": "cinza-1",
"nome": "Tisnado",
"familia": "Cinza",
"grau": "Comum",
"tam": "Miúdo",
"sentido": "Sente medo",
"sangue": 8,
"defesa": 14,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "cinza-2",
"nome": "Farejador de Borralho",
"familia": "Cinza",
"grau": "Comum",
"tam": "Pequeno",
"sentido": "Fareja",
"sangue": 7,
"defesa": 13,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "cinza-3",
"nome": "Varapau",
"familia": "Cinza",
"grau": "Forte",
"tam": "Grande",
"sentido": "Vê movimento",
"sangue": 23,
"defesa": 12,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "cinza-4",
"nome": "Corcunda de Cinza",
"familia": "Cinza",
"grau": "Forte",
"tam": "Grande",
"sentido": "Ouve",
"sangue": 26,
"defesa": 12,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "raiz-1",
"nome": "Enroscado",
"familia": "Raiz",
"grau": "Comum",
"tam": "Miúdo",
"sentido": "Vê movimento",
"sangue": 8,
"defesa": 14,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "raiz-2",
"nome": "Tocaia",
"familia": "Raiz",
"grau": "Comum",
"tam": "Médio",
"sentido": "Vê movimento",
"sangue": 9,
"defesa": 12,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "raiz-3",
"nome": "Rasteira",
"familia": "Raiz",
"grau": "Forte",
"tam": "Grande",
"sentido": "Fareja",
"sangue": 23,
"defesa": 12,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "raiz-4",
"nome": "Alcança",
"familia": "Raiz",
"grau": "Forte",
"tam": "Enorme",
"sentido": "Sente medo",
"sangue": 24,
"defesa": 11,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "osso-1",
"nome": "Rolador",
"familia": "Osso",
"grau": "Comum",
"tam": "Pequeno",
"sentido": "Ouve",
"sangue": 7,
"defesa": 13,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "osso-2",
"nome": "Bocarra",
"familia": "Osso",
"grau": "Comum",
"tam": "Pequeno",
"sentido": "Fareja",
"sangue": 8,
"defesa": 13,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "osso-3",
"nome": "Couraça",
"familia": "Osso",
"grau": "Forte",
"tam": "Grande",
"sentido": "Vê movimento",
"sangue": 23,
"defesa": 12,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "osso-4",
"nome": "Touro de Ossos",
"familia": "Osso",
"grau": "Forte",
"tam": "Grande",
"sentido": "Ouve",
"sangue": 26,
"defesa": 12,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "sopro-1",
"nome": "Fresta",
"familia": "Sopro",
"grau": "Comum",
"tam": "Miúdo",
"sentido": "Sente medo",
"sangue": 7,
"defesa": 14,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "sopro-2",
"nome": "Espia",
"familia": "Sopro",
"grau": "Comum",
"tam": "Pequeno",
"sentido": "Ouve",
"sangue": 7,
"defesa": 13,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "sopro-3",
"nome": "Pendurado",
"familia": "Sopro",
"grau": "Forte",
"tam": "Grande",
"sentido": "Vê movimento",
"sangue": 23,
"defesa": 12,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "sopro-4",
"nome": "Lençol",
"familia": "Sopro",
"grau": "Forte",
"tam": "Enorme",
"sentido": "Sente medo",
"sangue": 21,
"defesa": 11,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "lodo-1",
"nome": "Gruda",
"familia": "Lodo",
"grau": "Comum",
"tam": "Miúdo",
"sentido": "Fareja",
"sangue": 8,
"defesa": 14,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "lodo-2",
"nome": "Fuçador",
"familia": "Lodo",
"grau": "Comum",
"tam": "Pequeno",
"sentido": "Fareja",
"sangue": 8,
"defesa": 13,
"atq": "1d20+2",
"dano": "d6"
},
{
"id": "lodo-3",
"nome": "Escorrido",
"familia": "Lodo",
"grau": "Forte",
"tam": "Médio",
"sentido": "Ouve",
"sangue": 22,
"defesa": 13,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "lodo-4",
"nome": "Atoleiro",
"familia": "Lodo",
"grau": "Forte",
"tam": "Enorme",
"sentido": "Sente medo",
"sangue": 21,
"defesa": 11,
"atq": "2d20+3",
"dano": "d8"
},
{
"id": "velho",
"nome": "O Velho do Charco",
"familia": "Lodo",
"grau": "Velho",
"tam": "Enorme",
"sentido": "Fareja",
"sangue": 55,
"defesa": 15,
"atq": "3d20+6",
"dano": "d12"
}
];
export const PRESSAGIOS = [
  [1, 2, 'Os cachorros da vila param de latir de uma vez.', 'Um Assombro que ouve está perto.'],
  [3, 4, 'Cheiro de fogueira apagada sem fogueira nenhuma.', 'Família Cinza.'],
  [5, 6, 'Os galhos estalam sem vento.', 'Família Raiz.'],
  [7, 8, 'Ossos de bicho aparecem empilhados na estrada.', 'Família Osso.'],
  [9, 10, 'Alguém jura ter ouvido a voz de um parente morto.', 'Família Sopro.'],
  [11, 12, 'O chão fica úmido onde não choveu.', 'Família Lodo.'],
  [13, 14, 'O sol se põe vermelho demais.', 'Noite terrível.'],
  [15, 16, 'Uma criança desenha um traço que ninguém ensinou.', 'Alguém vai despertar o Dom.'],
  [17, 18, 'As corujas cantam antes da hora.', 'Algo vem pelo alto.'],
  [19, 20, 'Nada. Silêncio absoluto.', 'Um Velho anda por perto.'],
];
export const COMPLICACOES = {
  'A serra': ['Neblina que apaga a lanterna', 'Deslizamento que bloqueia o caminho', 'Um traço entalhado antigo, de sotaque desconhecido', 'Frio que custa 1 de Sangue por fase a quem não tem abrigo'],
  'O mar': ['Uma ressaca engole a praia e apaga parte do círculo', 'Um barco à deriva com alguém dentro', 'O vento do mar apaga as lanternas', 'Algo foi trazido pela maré e está na areia'],
  'O mangue': ['A maré sobe e apaga parte do círculo', 'Lama até os joelhos (−1 dado em movimento)', 'As raízes escondem quem chega', 'Um Lodo que estava enterrado'],
  'A terra seca': ['O poço da vila secou', 'Tempestade de poeira', 'O carvão acabou', 'Um viajante pede abrigo, e ninguém sabe quem é'],
  'A mata': ['O rio subiu e cortou a trilha', 'Uma armadilha de caçador esquecida', 'As árvores cobrem o céu, e o sol chega mais tarde', 'Um Raiz confundido com um tronco'],
  'As cidades de vigília': ['Toque de recolher', 'A guarda exige documento', 'Alguém pagou para não ser convocado e o grupo foi chamado no lugar', 'Um traço oficial falsificado'],
};
export const PANICO = [[1, 5, 'Foge para o lugar que parece mais seguro, mesmo que não seja.'], [6, 10, 'Congela. Não age nem se move.'], [11, 15, 'Grita. Todo Assombro por perto sabe onde ele está.'], [16, 20, 'Ataca às cegas o que estiver mais perto, amigo ou não.']];

const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
export const d = (n) => 1 + rnd(n);
export const pick = (arr) => arr[rnd(arr.length)];
export const tabela = (t, r) => t.find((x) => r >= x[0] && r <= x[1]);
export const ameacaTotal = (tipo, pjs) => Math.round((NOITES.find((x) => x.k === tipo)?.porPJ || 1.5) * pjs);
export const ameacaFase = (total) => { const a = FASES.slice(0, 4).map((f) => Math.round(total * f.parte)); a[2] += total - a.reduce((s, x) => s + x, 0); return a; };
export const custo = (ids) => ids.reduce((s, id) => s + (AMEACA[BESTIARIO.find((b) => b.id === id)?.grau] || 0), 0);

// sorteia Assombros das famílias escolhidas até completar a Ameaça de cada fase.
// Velhos só na Hora Morta; Fortes a partir do Breu.
export function sortear(total, familias) {
  const fams = familias.length ? familias : FAMILIAS;
  const pool = BESTIARIO.filter((b) => fams.includes(b.familia));
  return ameacaFase(total).map((alvo, i) => {
    const out = []; let resto = alvo, tent = 0;
    while (resto > 0 && tent++ < 40) {
      const ok = pool.filter((b) => AMEACA[b.grau] <= resto && (b.grau !== 'Velho' || i === 2) && (!['Forte', 'Faminto'].includes(b.grau) || i > 0) && !b.criado);
      if (!ok.length) break;
      // prefere o maior que cabe na Hora Morta, para ter um momento forte
      const b = i === 2 && !out.length ? ok.sort((a, b2) => AMEACA[b2.grau] - AMEACA[a.grau])[0] : pick(ok);
      out.push(b.id); resto -= AMEACA[b.grau];
    }
    return out;
  });
}

// ---------- criar Assombro (regra do livro, 29/12) ----------
// números por grau e porte, calculados com as fichas do grupo: dentro do grau, todos duram o mesmo na luta
export const GRAUS = { Comum: { atq: '1d20+2', dano: 'd6', tracos: [] }, Forte: { atq: '2d20+3', dano: 'd8', tracos: ['leve'] }, Faminto: { atq: '2d20+4', dano: 'd10', tracos: ['pesado'] }, Velho: { atq: '3d20+6', dano: 'd12', tracos: ['pesado', 'pesado'] } };
export const PORTES = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme'];
export const PORTE_NUM = {
  Comum: { 'Miúdo': [9, 14], Pequeno: [9, 13], 'Médio': [10, 12], Grande: [10, 11], Enorme: [11, 10] },
  Forte: { 'Miúdo': [22, 15], Pequeno: [23, 14], 'Médio': [25, 13], Grande: [26, 12], Enorme: [28, 11] },
  Faminto: { 'Miúdo': [32, 17], Pequeno: [36, 16], 'Médio': [40, 15], Grande: [43, 14], Enorme: [46, 13] },
  Velho: { Grande: [73, 16], Enorme: [81, 15] },
};
export const FORMA_CORPO = {
  Cinza: ['placas de carvão rachado', 'pó compactado que esfarela', 'brasa sem luz por dentro de uma crosta', 'cinza que segue a forma de alguém sentado', 'fuligem grudada em nada', 'carvão que estala ao respirar'],
  Osso: ['ossos soltos, montados na ordem errada', 'uma casca de dentes', 'costelas abertas, para fora', 'um único osso comprido que se dobra', 'vértebras em fila, sem corpo', 'osso polido, liso como pedra'],
  Raiz: ['raízes trançadas em volta de um vazio', 'galhos que estalam a cada passo', 'musgo grosso sobre algo duro', 'cipós que pendem de lugar nenhum', 'terra solta segurada por raiz', 'casca de árvore com rachaduras que piscam'],
  Sopro: ['pano molhado que se mexe sem vento', 'fumaça fria com peso', 'uma sombra mais funda que as outras', 'ar que embaça e range', 'um frio com contorno', 'fios de geada no ar'],
  Lodo: ['lama com coisas presas dentro', 'água parada em pé', 'lodo verde que escorre e volta', 'barro rachado de seca, úmido por dentro', 'algas e cabelo enroscados', 'uma poça que se levanta'],
};
export const FORMA_MOVE = [['arrastando, sem pressa, sem parar', 'que se arrasta'], ['aos saltos curtos, parando para ouvir', 'que salta'], ['rolando ou deslizando', 'que rola'], ['pelo alto, pendurado', 'que vem do alto'], ['rente ao chão, por baixo das coisas', 'que vem por baixo'], ['parado, até que de repente não está mais', 'que some e aparece']];
export const SENTIDOS = ['Fareja', 'Ouve', 'Sente medo', 'Vê movimento'];
// 1 a 4 leves, 5 e 6 pesados; todo traço que age em alguém tem resistência (12 nos leves, 15 nos pesados)
export const TRACOS = {
  Cinza: [['Cuspir fuligem', 'Uma vez por fase, um alvo a até 4 passos rola Vigor 12 ou perde 1 dado nos ataques até a fase virar.'], ['Rastro de brasa', 'O chão por onde ele passou queima até a próxima vez dele; quem pisa rola Atletismo 12 ou leva d4.'], ['Calor que chama', 'Sabe onde está quem acendeu chama nesta noite; a pessoa resiste com Furtividade contra o ataque dele.'], ['Pele de cinza', 'O primeiro golpe que ele recebe em cada rodada perde 1 de dano.'], ['Sopro de borralho', 'Uma vez por fase, todos num leque de 3 passos rolam Atletismo 15 ou levam o dano dele; quem passa leva metade.'], ['Brasa por dentro', 'Quando o Sangue cai à metade, a crosta estoura: todos a 2 passos rolam Atletismo 15 ou levam 2d6.']],
  Osso: [['Atirar lasca', 'Ataca de até 6 passos, com o dano um passo menor.'], ['Enrolar', 'Na vez dele, em vez de atacar, ganha +3 de Defesa até a próxima vez. O machado ignora.'], ['Ossos por fora', '+1 de Defesa.'], ['Mastigar', 'Quando acerta, a vítima rola Vigor 12 ou sangra 1 por rodada até alguém tratar.'], ['Chuva de ossos', 'Uma vez por fase, todos a até 3 passos rolam Atletismo 15 ou levam o dano dele.'], ['Carapaça', 'A primeira vez que cairia, fica com 1 de Sangue e perde a carapaça.']],
  Raiz: [['Laço', 'Ataca de até 3 passos; acertando, a vítima rola Atletismo 12 ou é puxada um passo.'], ['Pé no chão', 'Resiste a empurrão, Repelir e Sal grosso com +2 dados.'], ['Brota de novo', 'Recupera 2 de Sangue por rodada enquanto toca terra.'], ['Escondido no mato', 'No mato, só é visto antes de atacar com Percepção 12; quem não vê toma o primeiro ataque com +1 dado contra si.'], ['Enraizar', 'Uma vez por fase, todos a até 4 passos rolam Atletismo 15 ou ficam presos até passar no teste numa ação.'], ['Galhos compridos', 'Alcance de 3 passos, e uma vez por fase ataca dois alvos na mesma vez.']],
  Sopro: [['Sussurro', 'Uma vez por fase, um alvo rola Firmeza 12 ou ganha 1 de Pavor.'], ['Fino como fresta', 'Passa por porta, parede e fresta; contra círculo, precisa vencer a força como qualquer um.'], ['Quase não se vê', 'Ataques de longe contra ele perdem 1 dado.'], ['Tirar o fôlego', 'Quando acerta, a vítima rola Vigor 12 ou perde 1 dado na próxima rolagem.'], ['Voz de alguém', 'Imita a voz de quem o alvo perdeu; uma vez por fase, o alvo rola Firmeza 15 ou anda dois passos na direção dele, mesmo para fora do círculo.'], ['Gelo no peito', 'Uma vez por fase, todos a até 3 passos rolam Firmeza 15 ou perdem a próxima ação.']],
  Lodo: [['Grudar', 'Quando acerta, fica preso na vítima: d4 por rodada até ser arrancado (uma ação ou um acerto de qualquer arma).'], ['Escorrer', 'Golpes de corte perdem 1 de dano.'], ['Chão mole', 'Em terra molhada, quem está a até 2 passos rola Atletismo 12 ou perde o movimento.'], ['Puxar para baixo', 'Quando acerta, a vítima rola Atletismo 12 ou cai.'], ['Afogar', 'Quando acerta alguém caído, a vítima rola Vigor 15 ou perde a ação seguinte e leva o dano de novo.'], ['Se desfaz e refaz', 'A primeira vez que cairia, vira poça e volta na fase seguinte com metade do Sangue.']],
};
export const RESTOS = ['um lenço de cabeça, ainda com o nó feito', 'uma aliança enterrada no que seria o dedo', 'um sapato só, sempre o mesmo pé', 'um colar de contas de semente', 'uma chave presa no peito', 'iniciais riscadas na pele', 'um bolso de calça com moedas', 'um dente de ouro', 'um pedaço de carta, molhado', 'um cordão com um pingente gasto', 'repete um assobio de duas notas', 'bate três vezes no chão antes de investir', 'sussurra o nome de um lugar', 'para quando ouve uma certa cantiga', 'fica olhando para crianças e não ataca a primeira', 'anda mancando de uma perna que não tem', 'arruma, sem parar, alguma coisa que não existe', 'chama um apelido, de longe', 'volta toda noite ao mesmo lugar'];
const FAM_K = { Cinza: 'cinza', Osso: 'osso', Raiz: 'raiz', Sopro: 'sopro', Lodo: 'lodo' };
// grau, porte e família podem vir escolhidos; o que faltar é sorteado
export function criarAssombro({ grau, porte, familia } = {}) {
  grau = GRAUS[grau] ? grau : pick(['Comum', 'Comum', 'Forte', 'Forte', 'Faminto']);
  const portes = Object.keys(PORTE_NUM[grau]);
  porte = portes.includes(porte) ? porte : pick(portes);
  familia = FAMILIAS.includes(familia) ? familia : pick(FAMILIAS);
  const [sangue, defesa] = PORTE_NUM[grau][porte], g = GRAUS[grau];
  const corpo = pick(FORMA_CORPO[familia]), mv = pick(FORMA_MOVE), sentido = pick(SENTIDOS);
  const leves = TRACOS[familia].slice(0, 4), pesados = TRACOS[familia].slice(4);
  const tracos = g.tracos.length === 2 ? pesados.slice() : g.tracos.map((w) => pick(w === 'leve' ? leves : pesados));
  let r = 1 + rnd(20); const restos = r === 20 ? [pick(RESTOS), pick(RESTOS)] : [RESTOS[r - 1]];
  const mesmo = BESTIARIO.find((b) => !b.criado && b.familia === familia && b.tam === porte) || BESTIARIO.find((b) => !b.criado && b.familia === familia);
  const id = `${FAM_K[familia]}-c${Date.now().toString(36)}${rnd(1000)}`;
  const nome = `O de ${familia} ${mv[1]}`;
  return { id, nome, familia, grau, tam: porte, sentido, sangue, defesa, atq: g.atq, dano: g.dano, criado: true, img: mesmo ? `img/ass/${mesmo.id}.webp` : '', forma: { corpo, move: mv[0] }, tracos: tracos.map(([n, d]) => ({ n, d })), restos,
    texto: { aparece: `Um corpo de ${corpo}, que anda ${mv[0]}. ${restos.map((x) => x[0].toUpperCase() + x.slice(1)).join('. ')}.`, esp: tracos.map(([n, d]) => `${n}. ${d}`).join(' ') || 'Só o poder da família.' } };
}
// os Assombros criados pelo mestre ficam guardados por campanha e entram no bestiário
export function usarCriados(lista) {
  for (let i = BESTIARIO.length - 1; i >= 0; i--) if (BESTIARIO[i].criado) BESTIARIO.splice(i, 1);
  (Array.isArray(lista) ? lista : []).forEach((b) => BESTIARIO.push({ ...b, criado: true }));
}
