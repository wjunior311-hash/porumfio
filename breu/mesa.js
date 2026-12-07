// A mesa ao vivo: a tela do mestre no computador (guia, mapa e painel juntos),
// o pedido de rolagem, os dados que rolam no meio do mapa e o vídeo de abertura.
import * as R from './regras.js?v=11';
import * as AR from './armas.js?v=5';
import * as M from './mestre-dados.js?v=2';
import { abrirTour, jaViu } from './tutorial.js?v=3';
import { ligado as fisico, chaveHtml as fisicoHtml, pedirDados, quandoMudar } from './fisico.js?v=1';
import { CENAS_VIVAS } from './cenas-vivas.js?v=23';
import { criarGuia, faixaDe } from './guia.js?v=37';
import { ROLA, FX_C } from './guia-dados.js?v=19';

import * as C from './combate.js?v=2';
import * as RS from './riscar.js?v=1';
import { ROTEIRO, FASE_NOME } from './roteiro.js?v=10';
const ATR = { Vigor: 'vigor', Agilidade: 'agilidade', Juízo: 'juizo', Presença: 'presenca', Firmeza: 'firmeza' };
const ATN = Object.fromEntries(R.ATRIBUTOS.map((a) => [a.k, a.n]));
const ORDEM_CENAS = Object.keys(CENAS_VIVAS);
const CURTO = { estrada: 'Estrada', vila: 'Vila', moco: 'Mocó', velorio: 'Velório', farinha: 'Casa de farinha', zuleide: 'Zuleide' };
const VIDEOS = {
  abertura: { src: 'video/abertura.mp4', nome: 'a abertura', fim: 'Pular e abrir a estrada' },
  abertura2: { src: 'video/abertura2.mp4', nome: 'a abertura da noite', fim: 'Fechar o vídeo' },
  noite: { src: 'video/noite.mp4', nome: 'a noite caindo', fim: 'Fechar o vídeo' },
  fenda: { src: 'video/fenda.mp4', nome: 'a fenda abrindo', curto: 'A fenda', fim: 'Fechar o vídeo' },
  celeste: { src: 'video/celeste.mp4', nome: 'a bordadeira se revelando', curto: 'A bordadeira se revela', fim: 'Fechar o vídeo' },
  rasgados: { src: 'video/rasgados.mp4', nome: 'a lenda dos Rasgados', curto: 'A lenda dos Rasgados', fim: 'Fechar o vídeo' },
  circulo: { src: 'video/circulo.mp4', nome: 'o círculo apagado', curto: 'O círculo apagado', fim: 'Fechar o vídeo' },
  'lua-nova': { src: 'video/lua-nova.mp4', nome: 'a abertura da campanha Lua Nova', curto: 'Lua Nova', fim: 'Fechar o vídeo' },
  abertura3: { src: 'video/abertura-sessao3.mp4', nome: 'a abertura da sessão presencial', curto: 'Abertura', fim: 'Fechar o vídeo' },
};
const RODA_SVG = `<svg viewBox="0 0 340 360" xmlns="http://www.w3.org/2000/svg" style="width:min(80vw,420px);background:#2a2018;border-radius:10px"><g transform="translate(170 50)"><path d="M0 -13 L13 12 H-13 Z" stroke="#f3ead8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text y="34" text-anchor="middle" font-size="15" fill="#d9ccb0" font-family="Georgia,serif" font-style="italic">cinza</text></g><path d="M208 56 A120 120 0 0 1 267 99" stroke="#c9a87a" stroke-width="2" fill="none" stroke-dasharray="5 4"/><path d="M257 95 L267 99 L265 89" stroke="#c9a87a" stroke-width="2" fill="none"/><g transform="translate(284 133)"><path d="M0 -14 L12 0 L0 14 L-12 0 Z" stroke="#f3ead8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text y="34" text-anchor="middle" font-size="15" fill="#d9ccb0" font-family="Georgia,serif" font-style="italic">raiz</text></g><path d="M290 171 A120 120 0 0 1 267 240" stroke="#c9a87a" stroke-width="2" fill="none" stroke-dasharray="5 4"/><path d="M269 230 L267 240 L277 236" stroke="#c9a87a" stroke-width="2" fill="none"/><g transform="translate(241 267)"><path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#f3ead8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text y="34" text-anchor="middle" font-size="15" fill="#d9ccb0" font-family="Georgia,serif" font-style="italic">osso</text></g><path d="M206 284 A120 120 0 0 1 134 284" stroke="#c9a87a" stroke-width="2" fill="none" stroke-dasharray="5 4"/><path d="M144 282 L134 284 L141 292" stroke="#c9a87a" stroke-width="2" fill="none"/><g transform="translate(99 267)"><path d="M0 -13 V13 M-13 0 H13" stroke="#f3ead8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text y="34" text-anchor="middle" font-size="15" fill="#d9ccb0" font-family="Georgia,serif" font-style="italic">sopro</text></g><path d="M73 240 A120 120 0 0 1 50 171" stroke="#c9a87a" stroke-width="2" fill="none" stroke-dasharray="5 4"/><path d="M55 180 L50 171 L45 180" stroke="#c9a87a" stroke-width="2" fill="none"/><g transform="translate(56 133)"><circle r="11" stroke="#f3ead8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text y="34" text-anchor="middle" font-size="15" fill="#d9ccb0" font-family="Georgia,serif" font-style="italic">lodo</text></g><path d="M73 99 A120 120 0 0 1 132 56" stroke="#c9a87a" stroke-width="2" fill="none" stroke-dasharray="5 4"/><path d="M125 64 L132 56 L122 54" stroke="#c9a87a" stroke-width="2" fill="none"/></svg>`;
const PROVAS = {
  bilhete: { texto: 'Primeiro vem quem come o morto. Depois, quem rola na estrada. Por último, quem não enxerga. Para cada um, o risco que vence.', nome: 'O papel no cabo do pincel', sub: 'A letra é do Antero' },
  roda: { svg: 'roda', nome: 'A roda riscada embaixo da tábua', sub: 'Ao lado, na letra dele: "quem aponta, apaga."' },
  caderno: { nome: 'O caderno de Antero', sub: '"O bicho vem pelo nariz, pelo ouvido ou pelo medo. Escolhe por onde ele vem, e espera ele lá."' },
  arsenal: { img: 'img/prova/arsenal.webp', nome: 'O arsenal de Antero', sub: 'Dez peças, cada uma com o seu risco' },
};
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

export function criarMesa(ctx) {
  const { sb, S, esc, toast, isGM, MAPA } = ctx;
  const A = MAPA.api;
  const U = { aba: 'luta', vivo: [], vant: false, novas: 0, scroll: 0, dk: false };
  const pjs = () => S.chars.filter((c) => c.status === 'aprovado' && !(S.mesa?.ausentes || []).includes(c.id));
  const ausentes = () => S.chars.filter((c) => c.status === 'aprovado' && (S.mesa?.ausentes || []).includes(c.id));
  const noMapa = () => ['mapa', 'mestre', 'projetor'].includes(ctx.route().name);
  const presencial = () => ctx.route().name === 'mestre';
  const desktop = () => isGM() && window.innerWidth >= 1100;

  // ---------- o guia ----------
  let salvarT = null;
  const G = criarGuia({
    S, R, esc,
    salvar: (E) => { S.guia = E; MAPA.redraw(); clearTimeout(salvarT); salvarT = setTimeout(() => sb.from('breu_state').upsert({ key: 'guia', value: E, updated_at: new Date().toISOString() }).then(({ error }) => { if (error) toast('Não consegui salvar o guia. Confira a internet.'); }), 500); },
    repintar: (topo) => { pintarGuia(topo); pintarPainel(); MAPA.redraw(); },
    nomeAcao, acao: (t, v) => acao(t, v), pedir: (p) => pedir(p), encerrar: (id) => encerrar(id),
  });
  G.setEstado(S.guia);

  function nomeCena(key) { return A.cenaDe(key)?.nome || CENAS_VIVAS[key]?.nome || key; }
  function nomeBest(id) { return M.BESTIARIO.find((b) => b.id === id)?.nome || 'Assombro'; }
  function nomeAcao(tipo, v) {
    if (tipo === 'prova') return PROVAS[v] ? `Mostrar ${PROVAS[v].nome.replace(/^(O|A) /, (m) => m.toLowerCase())} na tela de todos` : null;
    if (tipo === 'cadeado') { const k = S.mesa?.cadeado || {}; return k.aberto ? `✓ O cadeado abriu (${k.erros || 0} erro${k.erros === 1 ? '' : 's'})` : k.on ? `✓ Cadeado nas telas deles (${k.erros || 0} erro${k.erros === 1 ? '' : 's'}). Apertar de novo esconde` : 'Mostrar o cadeado no celular deles'; }
    if (tipo === 'arsenal') return S.mesa?.arsenal ? '✓ O arsenal está aberto nas telas deles' : 'Abrir o arsenal nas telas dos jogadores';
    if (tipo === 'video') return `Passar ${(VIDEOS[v] || VIDEOS.abertura).nome} para todos`;
    if (tipo === 'cena') { const c = A.cenaDe(v); return c && A.ativa() === c.id ? `✓ No ar: ${nomeCena(v)}` : `Mostrar: ${nomeCena(v)}`; }
    if (tipo === 'grupo') { const n = A.grupoFalta(); return n ? `Colocar o grupo no mapa (${n})` : '✓ O grupo está no mapa'; }
    if (tipo === 'npc') return A.npcEscondido?.(v) ? `Mostrar ${v} aos jogadores` : A.temNpc(v) ? `✓ ${v} está no mapa` : `Pôr ${v} no mapa`;
    if (tipo === 'assombro') {
      const [id, q] = String(v).split(':'), quer = +q || 1, nome = nomeBest(id);
      const tem = A.tokens().filter((t) => t.kind === 'assombro' && t.data?.best === id).length;
      if (tem >= quer) return `✓ ${tem > 1 ? tem + ' × ' : ''}${nome} no mapa (aperte de novo para pôr mais um)`;
      return quer > 1 ? `Pôr ${quer} × ${nome} no mapa, escondidos` : `Pôr ${nome} no mapa, escondido`;
    }
    if (tipo === 'revelar') {
      const ts = A.tokens().filter((t) => t.kind === 'assombro' && t.data?.best === v), esc_ = ts.filter((t) => !t.visivel).length;
      if (ts.length && !esc_) return `✓ ${nomeBest(v)} à vista de todos`;
      return `Revelar ${nomeBest(v)} aos jogadores${esc_ > 1 ? ` (${esc_} escondidos: um por clique)` : ''}`;
    }
    if (tipo === 'forma') { if (!A.formaDe(v)) return null; const t = A.tokens().find((x) => x.kind === 'npc' && x.nome === v); return t && t.img === A.formaDe(v) ? `✓ ${v} na forma verdadeira` : `Mostrar a forma verdadeira de ${v}`; }
    if (tipo === 'ir') return `⏩ ${v}`;
    if (tipo === 'sangue') return 'Sangue espirrando na mesa e na TV';
    if (tipo === 'marcoTodos') { const t = pjs(), com = t.filter((c) => c.data.marcos.some((x) => x.motivo === 'Sobreviveu à noite mais comprida')).length; return com && com === t.length ? '✓ Todos ganharam o marco' : 'Dar o marco a todos: "Sobreviveu à noite mais comprida"'; }
    if (tipo === 'fase') {
      const i = +v, f = M.FASES[i], agora = S.noite?.fase ?? -1;
      if (!f) return null;
      return agora >= i ? `✓ ${f.n}` : i === 0 ? 'Começar a noite: Crepúsculo' : `Virar para ${f.n}`;
    }
    return null;
  }
  async function acao(tipo, v) {
    if (tipo === 'cadeado') { const k = S.mesa?.cadeado || {}; if (k.aberto) { toast('O cadeado já abriu.'); return; } await salvaMesa({ cadeado: { ...k, on: !k.on } }); toast(!k.on ? 'O cadeado apareceu no celular de todos.' : 'O cadeado sumiu das telas.'); return; }
    if (tipo === 'arsenal') { S.mesa = { ...(S.mesa || {}), arsenal: !S.mesa?.arsenal }; await sb.from('breu_state').upsert({ key: 'mesa', value: S.mesa, updated_at: new Date().toISOString() }); toast(S.mesa.arsenal ? 'Cada jogador vê o arsenal e escolhe uma peça.' : 'Arsenal fechado.'); repintar(); return; }
    if (tipo === 'prova') { const pv = PROVAS[v]; if (pv) { A.efeitoTodos({ tipo: 'retrato', ...pv }); toast('A imagem abriu na tela de todos.'); } return; }
    if (tipo === 'video') { tocarVideo(v); return; }
    if (tipo === 'marcoTodos') { await ctx.marcoTodos(); return; }
    if (tipo === 'sangue') { await sb.from('breu_state').upsert({ key: 'fx', value: { k: 'sangue', em: Date.now() }, updated_at: new Date().toISOString() }); toast('Sangue na mesa e na TV.'); return; }
    if (tipo === 'ir') { const i = ROTEIRO.findIndex((p) => p.t === v); if (i >= 0) { await salvaMesa({ passo: i }); document.querySelector('[data-pr-centro]')?.scrollTo(0, 0); } return; }
    if (tipo === 'cena') { const c = await A.garantirCena(v); if (c) await A.mostrarCena(c.id); }
    else if (tipo === 'grupo') await A.porGrupo();
    else if (tipo === 'npc') await A.porNpc(v);
    else if (tipo === 'assombro') {
      const [id, q] = String(v).split(':'), quer = +q || 1;
      const tem = A.tokens().filter((t) => t.kind === 'assombro' && t.data?.best === id).length;
      for (let i = 0; i < Math.max(1, quer - tem); i++) await A.porAssombro(id);
    }
    else if (tipo === 'revelar') await A.revelarAssombro(v);
    else if (tipo === 'forma') { const t = A.tokens().find((x) => x.kind === 'npc' && x.nome === v); if (t && t.img === A.formaDe(v)) toast(`${v} já está na forma verdadeira. Para voltar ao disfarce, use o painel da peça.`); else await A.trocarForma(v); }
    else if (tipo === 'fase') {
      const i = +v, agora = S.noite?.fase ?? -1;
      if (agora >= i) { toast('Esta fase já começou.'); return; }
      if (i !== agora + 1) { toast(`Antes, vire para ${M.FASES[agora + 1].n}.`); return; }
      await virar();
    }
    pintarGuia(); pintarPainel();
  }
  async function virar() { ctx.garantirNoite(); await ctx.virarFase(); pintarTopo(); pintarGuia(); pintarPainel(); MAPA.redraw(); }

  // ---------- pedido de rolagem ----------
  // vários pedidos podem ficar no ar ao mesmo tempo; cada um some quando o mestre encerra
  async function salvarPedidos() {
    const { error } = await sb.from('breu_state').upsert({ key: 'pedido', value: { lista: S.pedidos }, updated_at: new Date().toISOString() });
    if (error) toast('Não consegui mandar o pedido.');
    pintarPainel(); pintarGuia(); pintarDock();
    return !error;
  }
  async function pedir(p) {
    S.pedidos ||= [];
    // pedir de novo a mesma rolagem do guia troca a antiga; um Pavor novo troca o Pavor velho
    S.pedidos = S.pedidos.filter((x) => !(p.rola && x.rola === p.rola) && !(p.pavor && x.pavor));
    S.pedidos = [...S.pedidos, { id: uuid(), em: Date.now(), ...p }].slice(-8);
    if (await salvarPedidos()) { toast('Pedido enviado: ' + p.label + '.'); U.aba = 'rolagens'; pintarPainel(); }
  }
  async function encerrar(id) { S.pedidos = (S.pedidos || []).filter((x) => x.id !== id); await salvarPedidos(); }
  const respostas = (p) => S.rolls.filter((r) => r.detail?.pedido === p.id);

  // ---------- a tela do mestre ----------
  function viewGM(pres) {
    if (pres) return viewPrancha();
    if (isGM() && S.mesa?.presencial) setTimeout(() => salvaMesa({ presencial: false }), 0);
    ctx.garantirNoite();
    A.setMesa(true);
    if (!A.loaded()) return MAPA.view();
    const c = A.cena();
    return `<div class="mesa ${pres ? 'pres' : ''} ${pres && U.mapG ? 'mapg' : ''}" data-mproot>
      <header class="ms-top">
        <a class="ms-logo" href="#/" aria-label="Fichas"><img src="img/logo-horizontal.webp" alt="Breu"></a>
        <div class="ms-cenas" data-ms-cenas>${cenasHtml()}</div>
        <div class="ms-rel" data-ms-rel>${relogioHtml()}</div>
        <div class="ms-links"><button class="btn sm" data-ms="video" title="Toca a abertura em cima do mapa, para todos; no fim, mostra a estrada">▶ Abertura</button>${pres ? '<a class="ms-link" href="#/projetor" target="_blank" rel="noopener" title="Abre a tela do projetor numa janela nova">Projetor ↗</a><a class="ms-link" href="#/tv" target="_blank" rel="noopener" title="Abre a tela da TV: a hora da noite, os vídeos e as aparições">TV ↗</a>' : ''}<a class="ms-link" href="#/noite" title="Montar a noite e as regras">Noite</a><a class="ms-link" href="#/" title="As fichas">Fichas</a></div>
      </header>
      <aside class="ms-guia" data-ms-guia>${G.html()}</aside>
      <section class="ms-centro">
        ${pres ? `<button class="ms-mapg" data-ms="mapg" title="${U.mapG ? 'Diminuir o mapa' : 'Aumentar o mapa'}" aria-label="${U.mapG ? 'Diminuir o mapa' : 'Aumentar o mapa'}">${U.mapG ? '↙ Diminuir' : '⤢ Aumentar'}</button>` : ''}
        ${c ? `<div class="ms-mhead"><div class="ms-mnome"><span class="lbl">${A.ativa() === c.id ? '<i class="ms-ponto"></i>Os jogadores veem' : 'Só você vê esta cena'}</span><h1>${esc(c.nome)}</h1></div>
          <button class="btn sm ms-addb ${U.add ? 'on' : ''}" data-ms="add" aria-expanded="${!!U.add}">+ Pôr no mapa</button>
          <div class="mp-rod"><span class="lbl">Rodada</span><b data-mp-rodada>${c.rodada}</b></div></div>
          <div class="ms-add" data-ms-add ${U.add ? '' : 'hidden'}><div data-mpadd>${A.addHtml()}</div><details class="mp-more"><summary>Cenários próprios</summary>${A.listaCenas()}${A.formNovaCena(false)}</details></div>
          <div class="mp-bar" data-mpbar>${A.barHtml()}</div>
          ${A.stageHtml()}`
        : `<div class="ms-vazio"><h1>Nenhum cenário ainda</h1><p class="muted">Crie os cenários da one-shot. Eles ficam guardados e só aparecem para os jogadores quando você mostrar.</p><button class="btn primary" data-mp="vivas">Criar os cenários vivos</button></div>`}
      </section>
      <aside class="ms-painel">
        <div class="ms-sel mp-side" data-mpside>${A.sideHtml()}</div>
        <nav class="ms-abas" role="tablist">${[['luta', 'Luta'], ['rolagens', 'Rolagens'], ['grupo', 'Grupo'], ['mesa', 'A história'], ...(pres ? [['sons', 'Sons']] : [])].map(([k, n]) => `<button role="tab" aria-selected="${U.aba === k}" class="${U.aba === k ? 'on' : ''}" data-ms="aba" data-v="${k}">${n}${k === 'rolagens' && U.novas && U.aba !== k ? `<i>${U.novas}</i>` : ''}</button>`).join('')}</nav>
        <div class="ms-aba" data-ms-aba>${abaHtml()}</div>
      </aside>
    </div>`;
  }

  function cenasHtml() {
    const cs = [...A.cenas()].sort((a, b) => ordem(a) - ordem(b));
    const falta = ORDEM_CENAS.filter((k) => !A.cenaDe(k));
    return cs.map((c) => `<div class="ms-cena ${c.id === A.ver() ? 'ver' : ''} ${c.id === A.ativa() ? 'ar' : ''}">
        <button class="ms-cn" data-mp="ver" data-v="${c.id}" title="${esc(c.nome)}: ver aqui, sem mostrar">${esc(CURTO[c.img?.slice(5)] || c.nome)}${A.separados().filter((x) => x.cena === c.id).map((x) => `<span class="ms-sep" title="${esc(x.ch.data.nome)} está aqui, sozinho">${esc(x.ch.data.nome.split(' ')[0])}</span>`).join('')}</button>
        ${c.id === A.ativa() ? '<span class="ms-ar">no ar</span>' : `<button class="ms-mostrar" data-mp="mostrarId" data-v="${c.id}" title="Mostrar aos jogadores" aria-label="Mostrar ${esc(c.nome)} aos jogadores">▶</button>`}</div>`).join('')
      + (falta.length && cs.length ? `<button class="ms-cena ms-mais" data-mp="vivas" title="Criar os cenários que faltam">+ ${falta.length}</button>` : '')
      + (A.ativa() ? `<button class="ms-preta" data-ms="tela-preta" title="Os jogadores ficam sem cena">Tela preta</button>` : '');
  }
  const ordem = (c) => { const k = c.img?.startsWith('viva:') ? c.img.slice(5) : ''; const i = ORDEM_CENAS.indexOf(k); return i < 0 ? 99 : i; };

  function relogioHtml(soVer) {
    const n = S.noite || {}, f = n.fase ?? -1, prox = soVer ? 9 : f + 1;
    return `<div class="ms-fases">${M.FASES.map((x, i) => `<span class="${i === f ? 'on' : i < f ? 'foi' : ''}" title="${esc(x.n)}"><img src="img/fase-${x.k}.webp" alt="">${i === f ? `<b>${esc(x.n)}</b>` : ''}</span>`).join('')}</div>
      ${prox <= 4 ? `<button class="btn sm ${f < 0 ? '' : 'primary'}" data-ms="fase" title="Vira a fase e pede a todos que rolem o Pavor">${prox === 0 ? 'Começar a noite' : `→ ${esc(M.FASES[prox].n)}`}</button>` : ''}`;
  }

  function abaHtml() {
    if (U.aba === 'luta') return lutaGMHtml();
    if (U.aba === 'sons') return ctx.som?.()?.painelHtml() || '';
    if (U.aba === 'grupo') return grupoHtml();
    if (U.aba === 'mesa') return `${pausaHtml()}${circuloHtml()}${G.estadoHtml()}${S.noite?.log?.length ? `<div class="g-painel"><h4>O que aconteceu na noite</h4><ol class="ms-log">${S.noite.log.slice(0, 12).map((l) => `<li>${esc(l.t)}</li>`).join('')}</ol></div>` : ''}`;
    return rolagensHtml();
  }

  // ---------- a luta, do lado do mestre: ordem, quem está na vez, o que eles escolhem ----------
  const itemNome = (it) => { if (it.id.startsWith('pc:')) return ctx.charById(it.id.slice(3))?.data.nome || it.nome; const t = A.tokens().find((x) => x.id === it.id.slice(4)); return t?.nome || it.nome; };
  const itemTipo = (it) => (it.id.startsWith('pc:') ? 'jogador' : A.tokens().find((x) => x.id === it.id.slice(4))?.kind === 'npc' ? 'NPC' : 'bicho');
  function vidaItem(it) {
    if (it.id.startsWith('pc:')) { const c = ctx.charById(it.id.slice(3)); if (!c) return null; const t = S.noite?.grupo?.[c.id]; return { s: t?.sangue ?? R.barras(c.data).sangue, m: R.barras(c.data).sangue, def: R.barras(c.data).defesa }; }
    const t = A.tokens().find((x) => x.id === it.id.slice(4)); if (!t) return null; const d = A.vidaDe(t), f = C.fichaDe(t); return { s: d.sangue, m: d.max, def: f?.defesa };
  }
  function efeitosLista(alvo, gm = true) {
    const es = C.efeitosDe(S.noite, alvo); if (!es.length) return '';
    return `<ul class="lt-efs">${es.map((e) => `<li><span>${esc(C.efeitoTxt(e))}</span>${gm ? `<button class="btn sm ghost" data-ms="tiraef" data-v="${e.id}" aria-label="Tirar">✕</button>` : ''}</li>`).join('')}</ul>`;
  }
  const vantDe = (id) => S.mesa?.vant?.[id] || 0;
  function lutaGMHtml() {
    const n = S.noite || {}, o = n.ordem, lista = o?.lista || [];
    const ordem = lista.length ? `<ol class="lt-ordem">${lista.map((it, i) => { const v = vidaItem(it); return `<li class="${i === o.vez ? 'vez' : ''} ${v && v.s === 0 ? 'caido' : ''}"><button data-ms="vezde" data-v="${i}"><b>${it.ini}</b><span>${esc(itemNome(it))}</span><em class="lt-${itemTipo(it) === 'jogador' ? 'pj' : itemTipo(it) === 'NPC' ? 'np' : 'bi'}">${itemTipo(it)}</em></button></li>`; }).join('')}</ol>`
      : '<p class="ms-dica">Ninguém rolou a iniciativa nesta fase ainda. Aperte o botão: o app rola para os bichos e os NPCs que estão no mapa e pede a rolagem de Agilidade aos jogadores. Quem rolar entra na ordem sozinho.</p>';
    const it = lista[o?.vez ?? -1];
    let vez = '';
    if (it) {
      const v = vidaItem(it), pc = it.id.startsWith('pc:');
      vez = `<div class="lt-vez"><span class="lbl">Na vez</span><b>${esc(itemNome(it))}</b>${v ? `<small>Sangue ${v.s ?? '–'}${v.m ? `/${v.m}` : ''}${v.def ? ` · Defesa ${v.def}` : ''}</small>` : ''}
        ${pc ? `<p class="ms-dica">Ele joga no celular. Você vê aqui o que ele escolhe e o resultado.</p><div class="lt-bts"><button class="btn sm" data-ms="vant" data-v="${it.id.slice(3)}">★ Dar vantagem (+3)</button><span class="lt-vt">Guardadas: ${vantDe(it.id.slice(3))}</span>${vantDe(it.id.slice(3)) ? `<button class="btn sm ghost" data-ms="tiravant" data-v="${it.id.slice(3)}">Tirar uma</button>` : ''}</div>`
          : `<p class="ms-dica">Você joga por ele: a ficha dele abriu no alto deste painel, com Atacar (escolha qualquer alvo) e Rolar um teste.</p>`}
        ${efeitosLista(it.id.startsWith('pc:') ? it.id : 'tok:' + it.id.slice(4))}</div>`;
    }
    const todos = (n.efeitos || []).length ? `<details class="lt-todos"><summary>Tudo que está valendo agora (${n.efeitos.length})</summary><ul class="lt-efs">${n.efeitos.map((e) => `<li><span><b>${esc(nomeAlvo(e.alvo))}</b>: ${esc(C.efeitoTxt(e))}</span><button class="btn sm ghost" data-ms="tiraef" data-v="${e.id}" aria-label="Tirar">✕</button></li>`).join('')}</ul></details>` : '';
    const vivo = `<div class="lt-vivo"><span class="lbl">Ao vivo: o que eles estão escolhendo</span>${U.vivo.length ? U.vivo.map((x) => `<p><b>${esc(x.quem)}</b> ${esc(x.txt)}</p>`).join('') : '<p class="ms-dica">Quando um jogador abrir uma ação no celular, aparece aqui antes de ele rolar.</p>'}</div>`;
    return `<div class="lt">
      <div class="lt-bts"><button class="btn sm ${lista.length ? '' : 'primary'}" data-ms="ini">${lista.length ? 'Rolar a iniciativa de novo' : 'Rolar a iniciativa'}</button>${lista.length ? `<button class="btn sm primary" data-ms="vez" data-v="1">Próximo da vez →</button>` : ''}</div>
      ${ordem}${vez}${vivo}${todos}
      <p class="ms-dica">Quando a ordem chega ao fim, começa uma rodada nova: o movimento de todos volta, e o que valia "até a próxima rodada" some sozinho.</p></div>`;
  }
  function nomeAlvo(a) { if (a === 'circ') return 'O círculo'; return a.startsWith('pc:') ? ctx.charById(a.slice(3))?.data.nome || 'Alguém' : A.tokens().find((x) => x.id === a.slice(4))?.nome || 'Peça'; }
  async function rolarIniciativa() {
    const toks = A.tokens().filter((t) => (t.kind === 'assombro' || t.kind === 'npc') && t.visivel && C.fichaDe(t) && (A.vidaDe(t).sangue ?? 1) > 0);
    const lista = toks.map((t) => { const f = C.fichaDe(t), r = C.rolarExpr('1d20'); return { id: 'tok:' + t.id, nome: t.nome, ini: r.total + (f.ini || 0) }; });
    ctx.mexerNoite((n) => { n.ordem = { lista: ordenar(lista), vez: 0 }; ctx.logNoite('Iniciativa rolada.'); });
    await pedir({ label: 'Iniciativa', per: 'Agilidade', ini: true, quem: [] });
    U.aba = 'luta'; pintarPainel();
    vezMudou();
  }
  const ordenar = (l) => l.sort((a, b) => b.ini - a.ini || (a.id.startsWith('pc:') ? -1 : 1));
  function vezMudou() {
    const it = S.noite?.ordem?.lista?.[S.noite.ordem.vez]; if (!it) return;
    if (it.id.startsWith('tok:')) A.selecionar(it.id.slice(4));
    toast(`Na vez: ${itemNome(it)}.`);
  }
  function entrarNaOrdem(r) {
    const p = (S.pedidos || []).find((x) => x.id === r.detail?.pedido); if (!p?.ini) return;
    const id = 'pc:' + r.character_id;
    ctx.mexerNoite((n) => { n.ordem ||= { lista: [], vez: 0 }; const atual = n.ordem.lista[n.ordem.vez]; n.ordem.lista = ordenar([...n.ordem.lista.filter((x) => x.id !== id), { id, nome: ctx.charById(r.character_id)?.data.nome || '', ini: r.total }]); if (atual) n.ordem.vez = Math.max(0, n.ordem.lista.findIndex((x) => x.id === atual.id)); });
  }
  function onEscolhe(p) { if (!isGM()) return; U.vivo = [{ quem: p.quem, txt: p.txt, em: Date.now() }, ...U.vivo.filter((x) => x.quem !== p.quem)].slice(0, 6); if (U.aba === 'luta') pintarPainel(); }
  const contar = (txt) => { const c = meuChar(); if (c) A.enviar?.('escolhe', { quem: c.data.nome, txt }); };
  // ---------- o que o jogador faz em alguém: o app do mestre aplica na ficha de quem recebeu ----------
  const ALVO_K = { tratar: 'aliado', encorajar: 'aliado', ajudar: 'aliado', empurrar: 'bicho', prender: 'bicho', chamar: 'bicho', enganar: 'bicho', ler: 'bicho' };
  function aliados(c) {
    const pcs = pjs().map((o) => ({ v: 'pc:' + o.id, img: ctx.picChar(o), nome: esc(o.data.nome) + (o.id === c.id ? ' (você)' : ''), perto: (() => { const t = S.noite?.grupo?.[o.id]; return t ? `Sangue ${t.sangue}/${R.barras(o.data).sangue}${t.pavor ? ` · Pavor ${t.pavor}` : ''}` : ''; })() }));
    const npcs = A.tokens().filter((t) => t.kind === 'npc' && t.visivel && C.fichaDe(t) && !C.fichaDe(t).poupa).map((t) => { const d = A.vidaDe(t); return { v: 'tok:' + t.id, img: t.img, nome: esc(t.nome), perto: `Sangue ${d.sangue}/${d.max}` }; });
    return [...pcs, ...npcs];
  }
  function bichos(c) {
    const meu = A.tokens().find((x) => x.kind === 'pc' && x.character_id === c.id), dist = (x) => (meu ? Math.hypot(x.x - meu.x, x.y - meu.y) : 0);
    return A.tokens().filter((x) => (x.kind === 'assombro' || (x.kind === 'npc' && C.fichaDe(x)?.poupa)) && x.visivel && (A.vidaDe(x).sangue ?? 1) > 0).sort((a, b) => dist(a) - dist(b))
      .map((x, i, l) => ({ v: 'tok:' + x.id, x, img: x.img, nome: esc(x.data?.nomeVisto || x.kind === 'npc' ? x.nome : l.length > 1 ? `Bicho ${i + 1}` : 'O bicho'), perto: i === 0 && l.length > 1 ? 'o mais perto de você' : '' }));
  }
  const PERG = { tratar: 'Em quem você cuida?', encorajar: 'Quem você encoraja?', ajudar: 'Quem você ajuda?', empurrar: 'Quem você empurra?', prender: 'Quem você prende?', chamar: 'Quem você chama para si?', enganar: 'Quem você engana?', ler: 'Qual bicho você lê?' };
  async function acaoComAlvo(c, k, per, rot) {
    contar(`está escolhendo: ${rot}`);
    const ops = ALVO_K[k] === 'aliado' ? aliados(c) : bichos(c);
    if (!ops.length) { toast(ALVO_K[k] === 'aliado' ? 'Não tem ninguém para isso.' : 'Não tem bicho à vista.'); return; }
    const e = await AR.escolherAlvo(ops, esc(rot), PERG[k]); if (!e) { pintarDock(); return; }
    let alvo = e === 'sem' ? null : e.v, dif = 0, extra = {}, rot2 = rot;
    const nomeA = e === 'sem' ? '' : e.nome.replace(/<[^>]+>/g, '').replace(' (você)', '');
    if (alvo) rot2 = `${rot} → ${nomeA}`;
    if (k === 'tratar') {
      const caido = alvo?.startsWith('pc:') ? (S.noite?.grupo?.[alvo.slice(3)]?.sangue === 0) : alvo ? A.vidaDe(A.tokens().find((t) => t.id === alvo.slice(4)) || {}).sangue === 0 : false;
      const f = await AR.escolherAlvo([{ v: 'maos', nome: 'Com as mãos e um pano', perto: 'sem nada a mais' }, { v: 'atadura', nome: 'Com atadura', perto: '+1 dado no teste' }, { v: 'unguento', nome: 'Com unguento ou erva', perto: 'cura +2' }], 'Tratar', 'Com o quê?');
      if (!f) { pintarDock(); return; }
      if (f !== 'sem') extra.ferr = f.v;
      dif = caido ? 15 : 10; rot2 += caido ? ' (está caído: precisa de 15)' : ' (precisa de 10)';
      if (extra.ferr === 'atadura') extra.mais = 1;
    } else if (k === 'encorajar' || k === 'ajudar') dif = 10;
    else if (k === 'chamar' || k === 'enganar') dif = 12;
    else if (k === 'ler') dif = 15;
    else if (alvo) { const t = A.tokens().find((x) => x.id === alvo.slice(4)); dif = C.fichaDe(t)?.defesa || 0; }
    contar(`vai ${rot2.charAt(0).toLowerCase() + rot2.slice(1)}`);
    await rolarComo(c, per, null, rot2, { dif, ajuste: extra.mais || 0, detail: { acao: k, alvoA: alvo, ferr: extra.ferr } });
  }
  async function aplicarAcao(r) {
    const n = S.noite || {}; const vistas = n.acoesVistas || [];
    if (vistas.includes(r.id)) return;
    const k = r.detail.acao, alvo = r.detail.alvoA, c = ctx.charById(r.character_id), quem = c?.data.nome || 'Alguém';
    const passou = r.detail.passou !== false;
    let msg = '';
    ctx.mexerNoite((n2) => {
      n2.acoesVistas = [...(n2.acoesVistas || []).slice(-60), r.id];
      if (k === 'tocar') return;
      if (!passou || !alvo) { msg = passou ? '' : `${quem}: ${r.label} não deu certo (${r.total}).`; return; }
      const pc = alvo.startsWith('pc:') ? ctx.charById(alvo.slice(3)) : null, tok = !pc ? alvo.slice(4) : null;
      if (k === 'tratar') {
        const cura = (r.total >= 15 ? C.rolarDanoExpr('2d6').total : C.rolarDanoExpr('d6').total) + (r.detail.ferr === 'unguento' ? 2 : 0);
        if (pc) { const t = ctx.trackerDe(pc), max = R.barras(pc.data).sangue; const novo = t.sangue === 0 ? 1 : Math.min(max, t.sangue + cura); msg = `${quem} tratou ${pc.data.nome}: Sangue ${t.sangue} → ${novo}.`; t.sangue = novo; }
        else { const t = A.tokens().find((x) => x.id === tok), d = A.vidaDe(t || {}); const ganho = d.sangue === 0 ? 1 : cura; A.curarPeca(tok, ganho); msg = `${quem} tratou ${t?.nome}: +${ganho} de Sangue.`; }
      } else if (k === 'encorajar') {
        if (pc) { const t = ctx.trackerDe(pc); if (t.pavor > 0) { t.pavor -= 1; msg = `${quem} encorajou ${pc.data.nome}: −1 Pavor (agora ${t.pavor}).`; } else { C.addEfeito(n2, { alvo, dados: 1, dura: 'proxima', de: quem, nota: 'encorajado' }); msg = `${quem} encorajou ${pc.data.nome}: sem Pavor, ganha +1 dado na próxima rolagem.`; } }
      } else if (k === 'ajudar') { C.addEfeito(n2, { alvo, dados: 1, dura: 'proxima', de: quem, nota: 'ajudado' }); msg = `${quem} ajudou ${nomeAlvo(alvo)}: +1 dado na próxima rolagem.`; }
      else if (k === 'prender') { C.addEfeito(n2, { alvo, dura: 'rodada', de: quem, nota: 'preso: perde o próximo movimento' }); msg = `${quem} prendeu ${nomeAlvo(alvo)}: ele perde o próximo movimento.`; }
      else if (k === 'empurrar') { C.addEfeito(n2, { alvo, dura: 'rodada', de: quem, nota: 'empurrado 2 passos' }); msg = `${quem} empurrou ${nomeAlvo(alvo)} 2 passos: arraste a peça no mapa. Se cair numa armadilha, ela dispara.`; }
      else if (k === 'chamar') { C.addEfeito(n2, { alvo, dura: 'rodada', de: quem, nota: `vem em ${quem}` }); msg = `${quem} chamou ${nomeAlvo(alvo)} para si: o próximo ataque dele vai em ${quem}.`; }
      else if (k === 'enganar') { C.addEfeito(n2, { alvo, dura: 'rodada', de: quem, nota: 'perdeu o alvo' }); msg = `${quem} enganou ${nomeAlvo(alvo)}: ele perde o alvo nesta rodada.`; }
      else if (k === 'ler') { const t = A.tokens().find((x) => x.id === tok), f = C.fichaDe(t); msg = `${quem} leu ${t?.nome}: ${f?.familia ? `é de ${f.familia}` : 'é um Rasgado'}${f?.best?.sentido ? `, ${f.best.sentido.toLowerCase()}` : ''}. Diga isso em voz alta.`; }
      if (msg) ctx.logNoite(msg);
    });
    if (msg) toast(msg);
  }
  // a rabeca e o pandeiro mexem nos bichos e no círculo
  function aplicarToque(r) {
    const k = r.detail.toque, t = r.total; if (!k || t < 10) return;
    ctx.mexerNoite((n) => {
      if ((n.acoesVistas || []).includes(r.id)) return; n.acoesVistas = [...(n.acoesVistas || []).slice(-60), r.id];
      if (k === 'rabeca') A.tokens().filter((x) => x.kind === 'assombro' && x.visivel).forEach((x) => C.addEfeito(n, { alvo: 'tok:' + x.id, dados: -1, dura: 'proxima', de: 'a rabeca', nota: t >= 15 && /medo/i.test(C.fichaDe(x)?.best?.sentido || '') ? 'perdeu de vista quem toca' : '' }));
      if (k === 'pandeiro') { const mais = t >= 15 ? 4 : 2; n.circulo = (n.circulo ?? 14) + mais; C.addEfeito(n, { alvo: 'circ', dura: 'rodada', de: 'o pandeiro', nota: `+${mais} na força do círculo`, circ: mais }); }
      ctx.logNoite(k === 'rabeca' ? `A rabeca: os bichos perdem 1 dado no próximo ataque.` : `O pandeiro: o círculo ganha força até a próxima rodada.`);
    });
  }
  function gastarEfeitos(r) {
    const alvo = 'pc:' + r.character_id;
    if (!C.efeitosDe(S.noite, alvo).some((e) => e.dura === 'proxima')) return;
    ctx.mexerNoite((n) => { if ((n.gastos || []).includes(r.id)) return; n.gastos = [...(n.gastos || []).slice(-60), r.id]; C.gastarProxima(n, alvo); });
  }
  async function gastarVantagem(r) {
    const vs = S.mesa?.vantVistas || []; if (vs.includes(r.id)) return;
    const v = { ...(S.mesa?.vant || {}) }; v[r.character_id] = Math.max(0, (v[r.character_id] || 0) - 1);
    await salvaMesa({ vant: v, vantVistas: [...vs.slice(-40), r.id] });
  }
  const pausado = () => !!(S.mesa?.pausa?.ate && new Date(S.mesa.pausa.ate) > new Date());
  const dataPausa = () => new Date(S.mesa.pausa.ate).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' });
  function pausaHtml() {
    return `<div class="g-painel ms-pausa"><h4>Pausa entre sessões</h4>${pausado() ? `<p>Os jogadores estão travados até <b>${esc(dataPausa())}</b>: não mexem no mapa, não rolam e não mudam a ficha. Destrava sozinho nesse dia.</p><button class="btn block" data-ms="pausa" data-v="0">Destravar agora</button>` : `<p>A mesa está aberta: os jogadores mexem no mapa e rolam. Para travar até a próxima sessão, escolha o dia dela:</p><input class="field sm" type="date" data-ms-pausa-data aria-label="Dia da próxima sessão"><button class="btn block" data-ms="pausa" data-v="1">Travar até esse dia</button>`}</div>`;
  }
  function circuloHtml() {
    const f = S.noite?.circulo ?? 14;
    return `<div class="g-painel ms-circ"><h4>O círculo da vila <small>os Assombros investem contra isto</small></h4>
      <div class="ms-cf"><b class="${f <= 0 ? 'rompido' : ''}">${f > 0 ? f : 'Brecha'}</b><div class="g-seg"><button data-ms="circ" data-v="-2">Investida (−2)</button><button data-ms="circ" data-v="-1">−1</button><button data-ms="circ" data-v="1">+1</button><button data-ms="circ" data-v="0">Brecha</button></div></div>
      <div class="ms-cons"><span class="lbl">Consertar o trecho</span>
        <div class="g-seg"><button class="${U.aceso ? '' : 'on'}" data-ms="aceso" data-v="0">Sem o Dom (metade)</button><button class="${U.aceso ? 'on' : ''}" data-ms="aceso" data-v="1">Com o Dom, gastou 1 Brasa</button></div>
        <label class="ms-cr">Resultado de Traços <input class="field sm" type="number" min="0" max="45" placeholder="ex.: 17" data-ms-forca></label>
        <p class="g-nota">${U.aceso ? 'Aceso: com 10 ou mais, a força é o resultado inteiro. Abaixo de 10 não acende, a Brasa se perde e vale a metade.' : 'Apagado: a força é a metade do resultado.'} ${S.guia?.rec?.cal ? '' : 'Sem cal: −2.'}</p></div></div>`;
  }
  function rolagensHtml() {
    let h = '';
    for (const p of [...(S.pedidos || [])].reverse()) {
      const quem = p.quem?.length ? pjs().filter((c) => p.quem.includes(c.id)) : pjs();
      const rs = respostas(p), r = p.rola ? ROLA[p.rola] : null;
      h += `<div class="ms-pedido"><div class="ms-ph"><span class="lbl">Pedido no ar</span><button class="btn sm ghost" data-g="cancelar" data-v="${p.id}">Encerrar</button></div>
        <b class="ms-pl">${esc(p.label)}</b><span class="ms-pper">${esc([p.per, p.alt].filter(Boolean).join(' ou '))}${p.dif ? ` · precisa de ${p.dif}` : ''}</span>
        <div class="ms-resp">${quem.map((c) => { const x = rs.find((y) => y.character_id === c.id);
          if (!x) return `<div class="ms-r esp"><img src="${esc(ctx.picChar(c))}" alt=""><span>${esc(c.data.nome)}</span><i>rolando…</i></div>`;
          const f = faixaDe(x.total);
          if (p.dif) return `<div class="ms-r ${x.total >= p.dif ? 'f2' : 'f0'}"><img src="${esc(ctx.picChar(c))}" alt=""><span>${esc(c.data.nome)}</span><b>${x.total}</b><p>${x.total >= p.dif ? 'Segurou o medo.' : p.pavor ? 'Falhou: ganhou 1 Pavor (já anotado no Grupo).' : 'Falhou.'}</p></div>`;
          return `<div class="ms-r f${f}"><img src="${esc(ctx.picChar(c))}" alt=""><span>${esc(c.data.nome)}</span><b>${x.total}</b>${r ? `<p><em>${FX_C[f]}</em> ${esc(r.f[f])}</p>` : ''}</div>`; }).join('')}</div></div>`;
    }
    h += !U.livre ? `<button class="btn sm block ghost" data-ms="livre">+ Pedir outra rolagem</button>` : `<form class="ms-livre" data-ms-form="pedir"><span class="lbl">Pedir uma rolagem</span>
      <div class="ms-lr"><select class="field sm" name="per" aria-label="O que rolar"><optgroup label="Perícias">${R.PERICIAS.map(([n]) => `<option>${n}</option>`).join('')}</optgroup><optgroup label="Atributos">${Object.keys(ATR).map((n) => `<option>${n}</option>`).join('')}</optgroup></select>
      <select class="field sm" name="quem" aria-label="Quem rola"><option value="">Todos</option>${pjs().map((c) => `<option value="${c.id}">${esc(c.data.nome)}</option>`).join('')}</select>
      <button class="btn sm primary">Pedir</button></div>
      <p class="ms-dica">Aparece na tela de quem você escolheu, com um botão para rolar. A resposta chega aqui.</p></form>`;
    if (!(S.pedidos || []).length && !U.livre) h = `<p class="ms-dica">Os pedidos de rolagem saem dos botões do guia, à esquerda. As respostas aparecem aqui.</p>` + h;
    h += `<div class="ms-feed">${S.rolls.slice(0, 18).map(linhaRoll).join('') || '<p class="ms-dica">Nenhuma rolagem ainda.</p>'}</div>`;
    return h;
  }
  function linhaRoll(r) {
    const c = ctx.charById(r.character_id), d = r.detail || {};
    const f = d.tipo === 'dano' ? 'dano' : 'f' + faixaDe(r.total);
    const hora = new Date(r.created_at || Date.now()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return `<div class="ms-rl ${f}">${c ? `<img src="${esc(ctx.picChar(c))}" alt="">` : '<span></span>'}<div><b>${esc(c?.data?.nome || 'Alguém')}</b><span>${esc(r.label)}${d.dif ? (d.passou ? ' · passou' : ' · falhou') : ''}</span><small>${esc((d.dados || []).join(' · '))}${d.bonus ? ' + ' + d.bonus : ''}${d.fisico ? ' · dado de verdade' : ''} · ${hora}</small></div><strong>${r.total}</strong></div>`;
  }

  function grupoHtml() {
    if (!pjs().length) return '<p class="ms-dica">Nenhuma ficha aprovada ainda.</p>';
    return `${presencial() ? ctx.pres?.()?.configHtml() || '' : ''}<div class="ms-grupo">${pjs().map((c) => {
      const t = ctx.trackerDe(c), b = R.barras(c.data);
      const cnt = (k, max, lbl) => `<div class="ms-cnt ${k}"><span>${lbl}</span><button data-trk="${c.id}:${k}:-1" aria-label="Menos ${lbl}">−</button><b>${t[k]}${max != null ? `<small>/${max}</small>` : ''}</b><button data-trk="${c.id}:${k}:1" aria-label="Mais ${lbl}">+</button></div>`;
      const est = ctx.estadoDe(c);
      return `<div class="ms-pj ${est !== 'inteiro' ? 'alerta' : ''}"><div class="ms-pjh"><span class="ms-pic ${ctx.estCls(c)}"><img src="${esc(ctx.picChar(c))}" alt=""></span><div><b>${esc(c.data.nome)}</b><small>Defesa ${b.defesa} · Firmeza ${R.atrib(c.data).firmeza}${t.pavor ? ` · <em>mão −${t.pavor}</em>` : ''}</small></div>
          <select class="ms-est" data-ms-est="${c.id}" aria-label="Retrato de ${esc(c.data.nome)}">${ctx.ESTADOS.map(([k, l]) => `<option value="${k}" ${(S.noite?.retrato?.[c.id] || 'auto') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="ms-cnts">${cnt('sangue', b.sangue, 'Sangue')}${cnt('prumo', b.prumo, 'Prumo')}${cnt('pavor', null, 'Pavor')}${cnt('brasa', b.brasa, 'Brasa')}</div>
        <div class="ms-vig"><span>Vigias</span><button data-trk="${c.id}:vigias:-5">−5</button><button data-trk="${c.id}:vigias:-1">−1</button><b>${t.vigias ?? 25}</b><button data-trk="${c.id}:vigias:1">+1</button><button data-trk="${c.id}:vigias:5">+5</button></div>
        ${t.prumo <= 0 ? `<button class="btn sm" data-panico="${c.id}">Rolar o pânico</button>` : ''}
        <label class="ms-dono"><span>Quem joga</span><select data-ms-dono="${c.id}" aria-label="Quem joga ${esc(c.data.nome)}">${(S.members || []).map((m) => `<option value="${m.user_id}" ${m.user_id === c.owner ? 'selected' : ''}>${esc(m.display_name || 'Sem nome')}</option>`).join('')}</select></label>
        <button class="ms-fora" data-ms="ausente" data-v="${c.id}">O jogador saiu: tirar da sessão</button></div>`;
    }).join('')}</div>${ausentes().map((c) => `<div class="ms-aus"><span class="ms-pic"><img src="${esc(ctx.picChar(c))}" alt=""></span><div><b>${esc(c.data.nome)}</b><small>Fora desta sessão. Se o jogador chegar, aperte o botão: a peça entra na cena que está no ar. O guia, em Se acontecer, diz como pôr na história.</small></div><button class="btn sm primary" data-ms="chegou" data-v="${c.id}">Chegou: pôr na mesa</button></div>`).join('')}`;
  }

  // ---------- a prancha do mestre (sessão presencial) ----------
  // Um passo da história por vez no meio; à direita, o que está na TV e na mesa, o grupo e as ameaças; embaixo, som e vídeos.
  // Todo botão diz para onde vai: TV, mesa (projetor) ou todos (celulares).
  const passoAt = () => Math.max(0, Math.min(ROTEIRO.length - 1, S.mesa?.passo ?? 0));
  const DESTINO = { video: 'tv', som: 'tv', ef: 'tv', cena: 'mesa', grupo: 'mesa', npc: 'mesa', assombro: 'mesa', revelar: 'mesa', forma: 'mesa', fase: 'todos', marcoTodos: 'todos', sangue: 'tv' };
  const TAG = { tv: '<span class="pr-tag ptv">▶ TV</span>', mesa: '<span class="pr-tag pmesa">▦ Mesa</span>', todos: '<span class="pr-tag todos">📱 Celulares</span>' };
  function prNomeAcao(tipo, v) {
    const som = ctx.som?.();
    if (tipo === 'som') return v === 'parar' ? (som?.tocando() ? 'Silêncio: a trilha some devagar' : '✓ Silêncio') : som?.tocando() === v ? `✓ Trilha tocando: ${som.nome(v)}` : `Trilha: ${som?.nome(v) || v}`;
    if (tipo === 'ef') return `Efeito: ${som?.nome(v) || v}`;
    if (tipo === 'video' && !VIDEOS[v]) return null; // vídeo ainda não pronto: o botão não aparece
    if (tipo === 'video') return `${S.video?.qual === v && S.video?.acao === 'tocar' && Date.now() - (S.video.em || 0) < 4 * 60e3 ? '✓ ' : ''}Vídeo: ${(VIDEOS[v] || {}).nome || v}`;
    return nomeAcao(tipo, v);
  }
  function prAcaoBtn([tipo, v]) {
    const n = prNomeAcao(tipo, v); if (!n) return '';
    const feito = n.startsWith('✓');
    return `<button class="pr-acao ${feito ? 'feito' : ''}" data-pr-acao="${tipo}|${esc(v ?? '')}">${TAG[DESTINO[tipo]] || ''}<b>${esc(feito ? n.slice(2) : n)}</b></button>`;
  }
  function prTopo() {
    const f = S.noite?.fase ?? -1, c = A.cena();
    const fases = ['O último sol', ...FASE_NOME].map((n, i) => `<span class="${i - 1 < f ? 'ja' : i - 1 === f ? 'agora' : ''}">${n}</span>`).join('');
    return `<a class="pr-logo" href="#/" title="Voltar às fichas"><img src="img/logo-horizontal.webp" alt="Breu"></a>
      <div class="pr-fases">${fases}</div>
      ${c ? `<div class="pr-rod"><span class="lbl">Rodada</span><b>${c.rodada}</b><button class="btn sm" data-mp="rodada" title="Nova rodada: o movimento de todos volta">+1</button></div>` : ''}
      <div class="pr-links">${U.recomecar ? `<button class="btn sm pr-perigo" data-pr-recomecar="sim">Sim, voltar tudo para o começo</button><button class="btn sm ghost" data-pr-recomecar="nao">Não</button>` : `<button class="btn sm ghost" data-pr-recomecar="perguntar" title="Volta a mesa, a noite, as peças e os cenários para como estavam no começo desta sessão">↺ Recomeçar a sessão</button>`}<button class="btn sm primary" data-pr-gaveta="luta">⚔ Luta e iniciativa</button><button class="btn sm" data-pr-gaveta="guia">? Guia completo e "se acontecer"</button><a class="btn sm ghost" href="#/projetor" target="_blank" rel="noopener">Projetor ↗</a><a class="btn sm ghost" href="#/tv" target="_blank" rel="noopener">TV ↗</a></div>`;
  }
  function prPassos() {
    const at = passoAt();
    return `<span class="lbl">O roteiro da noite</span>${ROTEIRO.map((p, i) => `<button class="pr-p ${i < at ? 'ja' : i === at ? 'agora' : ''}" data-pr-ir="${i}"><i>${i < at ? '✓' : i + 1}</i><span>${esc(p.t)}</span></button>`).join('')}`;
  }
  function prPasso() {
    const at = passoAt(), p = ROTEIRO[at], prox = ROTEIRO[at + 1];
    const leia = p.leia.length ? `<div class="pr-leia"><span class="lbl">Leia em voz alta</span>${p.leia.map(([q, t]) => `${q ? `<em>${esc(q)}</em>` : ''}<p>${esc(t)}</p>`).join('')}</div>` : '';
    const ferr = p.ferramenta === 'luta' ? `<button class="btn" data-pr-gaveta="luta">⚔ Abrir a luta: iniciativa e quem está na vez</button>` : '';
    return `<div class="pr-cab"><span class="lbl">Passo ${at + 1} de ${ROTEIRO.length} · ${FASE_NOME[p.fase]}</span><h1>${esc(p.t)}</h1></div>
      <div class="pr-dica">${p.dica}</div>
      ${p.acoes.length ? `<div class="pr-acoes">${p.acoes.map(prAcaoBtn).join('')}</div>` : ''}
      ${ferr}${p.painel === 'marcos' ? prMarcos() : ''}${leia}
      <div class="pr-nav">${at ? `<button class="btn" data-pr-ir="${at - 1}">← Passo anterior</button>` : '<span></span>'}${prox ? `<button class="btn primary pr-prox" data-pr-ir="${at + 1}">Próximo: ${esc(prox.t)} →</button>` : '<span class="lbl">Fim do roteiro</span>'}</div>`;
  }
  function prMarcos() {
    return `<div class="pr-marcos"><span class="lbl">Quem já escolheu a melhoria</span>${pjs().map((c) => {
      const p = c.data, n = R.marcosGanhos(p), pend = R.melhoriasPendentes(p), ult = p.melhorias.at(-1);
      const st = !n ? '<span class="dim">sem marco ainda</span>' : pend ? '<span class="esp">escolhendo…</span>' : `<span class="ok">✓ ${esc(R.descreveMelhoria(ult))}</span>`;
      return `<div class="pr-mc"><span class="pr-foto"><img src="${esc(ctx.picChar(c))}" alt=""></span><b>${esc(p.nome.split(' ')[0])}</b>${st}<small>Sangue ${R.barras(p).sangue}</small></div>`;
    }).join('')}</div>`;
  }
  function prTv() {
    const v = S.video, vivo = v?.acao === 'tocar' && Date.now() - (v.em || 0) < 4 * 60e3, som = ctx.som?.(), t = som?.tocando();
    const hora = ['Tarde', 'Crepúsculo', 'Breu', 'Hora Morta', 'Antes da aurora', 'Aurora'][(S.noite?.fase ?? -1) + 1] || '';
    const desc = (S.mesa?.passo ?? 0) === 0 || !!ROTEIRO[S.mesa?.passo]?.tvLogo, mk = !!ROTEIRO[S.mesa?.passo]?.tvMarco;
    return `<div class="pr-vista">${vivo ? `<span>▶ ${esc((VIDEOS[v.qual] || {}).nome || 'vídeo')}</span>` : mk ? '<span class="pr-hora">Marco</span>' : desc ? '<img src="img/logo-principal.webp" alt="" style="height:110px;opacity:.85">' : `<span class="pr-hora">${esc(hora)}</span>`}</div>
      <div class="pr-pe">${TAG.tv.replace('TV', 'Na TV agora')}<b>${vivo ? 'Vídeo passando' : mk ? 'O marco: os retratos acendem quando cada um escolhe' : desc ? 'Tela de descanso: o logo do Breu' : 'Telão: a hora da noite'}</b><small>${t ? '♪ ' + esc(som.nome(t)) : 'Sem trilha'}</small></div>`;
  }
  function prMesa() {
    const c = A.cena(), no = c && A.ativa() === c.id;
    return `<div class="pr-mapa">${c ? `<div class="mp-bar" data-mpbar>${A.barHtml()}</div>${A.stageHtml()}` : '<p class="ms-dica">Nenhum cenário no ar.</p>'}</div>
      <div class="pr-pe">${TAG.mesa.replace('Mesa', no ? 'Na mesa agora' : 'Só você vê')}<b>${c ? esc(c.nome) : '—'}</b>
        <button class="btn sm" data-ms="mapg">${U.mapG ? '↙ Diminuir o mapa' : '⤢ Mapa grande'}</button></div>`;
  }
  document.addEventListener('input', (e) => {
    const t = e.target.closest?.('[data-calc-dados]'); if (!t) return;
    U.calc = { ...(U.calc || {}), dados: t.value }; const pv = document.querySelector('[data-calc-previa]'); if (pv) pv.innerHTML = calcPrevia();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest?.('[data-calc-dados]')) { e.preventDefault(); calcRegistrar(); } });
  // calculadora de rolagens: o jogador rola o dado de verdade, fala os números, o mestre digita e o app registra
  const calcPers = () => [...Object.keys(ATR), ...R.PERICIAS.map(([n]) => n)];
  const CALC_AC = ['tratar', 'encorajar', 'ajudar', 'prender', 'empurrar', 'chamar', 'enganar', 'ler'];
  function calcAc(c) {
    const ak = String(U.calc?.per || '').slice(3), a = R.ACOES_LUTA.find((x) => x.k === ak); if (!a) return null;
    const alvo = U.calc?.alvoA || null, ferr = ak === 'tratar' ? (U.calc?.ferr || 'maos') : null;
    let dif = 0;
    if (ak === 'tratar') { const caido = alvo?.startsWith('pc:') ? (S.noite?.grupo?.[alvo.slice(3)]?.sangue === 0) : alvo ? A.vidaDe(A.tokens().find((t) => t.id === alvo.slice(4)) || {}).sangue === 0 : false; dif = caido ? 15 : 10; }
    else if (ak === 'encorajar' || ak === 'ajudar') dif = 10;
    else if (ak === 'chamar' || ak === 'enganar') dif = 12;
    else if (ak === 'ler') dif = 15;
    else if (alvo) dif = C.fichaDe(A.tokens().find((x) => x.id === alvo.slice(4)))?.defesa || 0;
    return { ak, a, per: a.per, alvo, ferr, dif, mais: ferr === 'atadura' ? 1 : 0 };
  }
  // a calculadora no modo ataque: com que arma, em quem, e a Defesa que precisa passar
  function calcAtk(c) {
    const arma = R.armaDe(c.data), alvo = A.tokens().find((x) => x.id === U.calc?.alvo) || null;
    const b = alvo?.kind === 'assombro' ? M.BESTIARIO.find((y) => y.id === alvo.data?.best) || null : null, fN = alvo?.kind === 'npc' ? C.fichaDe(alvo) : null;
    const cf = b ? R.contraFamilia(arma?.ess, b.familia) : { t: 'neutra' }, aj = cf.t === 'vence' ? 1 : cf.t === 'perde' ? -1 : 0;
    return { arma, alvo, b, fN, aj, def: b?.defesa || fN?.defesa || 0 };
  }
  function calcPrevia() {
    const c = U.calc?.c && ctx.charById(U.calc.c), per0 = U.calc?.per; if (!c || !per0) return '';
    if (U.calc.danoPara) { const q = R.dadosDe(U.calc.danoPara.expr); return `<p class="pr-calc-como">Acertou! Agora o dano: role <b>${q.n} d${q.f}</b> e digite os números. O app tira o Sangue de ${esc(U.calc.danoPara.nome)} sozinho.</p>`; }
    let per = per0, atk = null, ac = null;
    if (per0 === 'atk') { atk = calcAtk(c); if (!atk.arma) return ''; per = atk.arma.per; }
    if (String(per0).startsWith('ac:')) { ac = calcAc(c); if (!ac) return ''; per = ac.per; atk = { aj: ac.mais, def: ac.dif }; }
    const p = U.calc.ped ? (S.pedidos || []).find((x) => x.id === U.calc.ped) : null;
    const m0 = maoDe(c, per), m = atk ? { ...m0, n: Math.min(5, m0.n + atk.aj) } : m0, nums = String(U.calc.dados || '').split(/[^0-9]+/).map(Number).filter((n) => n >= 1 && n <= 20);
    const dif = atk ? atk.def : p?.dif;
    const como = `${m.n <= 0 ? 'Mão vazia: role 2 dados, vale o <b>menor</b>' : `Role <b>${m.n} dado${m.n > 1 ? 's' : ''}</b>${m.n > 1 ? ', vale o maior' : ''}`}${m.b ? ` · soma +${m.b} da perícia` : ''}${dif ? ` · precisa de ${dif}` : ''}${atk?.fN?.vinte ? ' · ou tirar 20' : ''}${ac ? (ac.mais ? ' · atadura: +1 dado' : '') + (ac.ak === 'tratar' ? ` · se passar, o app rola a cura: d6 (15 ou mais: 2d6)${ac.ferr === 'unguento' ? ' +2' : ''}; caído volta com 1` : '') : atk?.aj > 0 ? ' · o risco vence: +1 dado' : atk?.aj < 0 ? ' · o risco perde: −1 dado' : ''}`;
    if (!nums.length) return `<p class="pr-calc-como">${como}</p>`;
    const fica = m.n <= 0 ? Math.min(...nums) : Math.max(...nums), tot = fica + m.b + (U.calc.vant && vantDe(c.id) ? 3 : 0);
    const ok = dif ? tot >= dif || (atk?.fN?.vinte && m.n > 0 && nums.includes(20)) : null;
    return `<p class="pr-calc-como">${como}</p><p class="pr-calc-res"><b>${tot}</b>${dif ? (ok ? ' <span class="ok">passou</span>' : ' <span class="nao">não passou</span>') : ''}</p>`;
  }
  function prCalc() {
    const k = U.calc || {}, peds = S.pedidos || [];
    return `<h3 class="lbl">Calculadora de rolagens <small>(o jogador fala os números)</small></h3>
      <div class="pr-calc">
        <div class="pr-calc-quem">${pjs().map((c) => `<button class="${k.c === c.id ? 'on' : ''}" data-calc-c="${c.id}">${esc(c.data.nome.split(' ')[0])}</button>`).join('')}</div>
        <select data-calc-per aria-label="O que está rolando">
          <option value="">O que está rolando?</option>
          ${(() => { const cc = k.c && ctx.charById(k.c), ar = cc && R.armaDe(cc.data); return (ar?.dano ? `<optgroup label="Luta"><option value="atk" ${k.per === 'atk' ? 'selected' : ''}>⚔ Atacar com ${esc(ar.curto || ar.n)} (${esc(ar.per)}, dano ${esc(ar.dano)})</option></optgroup>` : '') + `<optgroup label="Ações na luta">${R.ACOES_LUTA.filter((a) => CALC_AC.includes(a.k)).map((a) => `<option value="ac:${a.k}" ${k.per === 'ac:' + a.k ? 'selected' : ''}>${esc(a.n)} (${esc(a.per)})</option>`).join('')}</optgroup>`; })()}
          ${peds.length ? `<optgroup label="Pedido aberto">${peds.map((p) => `<option value="ped:${p.id}" ${k.ped === p.id ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</optgroup>` : ''}
          <optgroup label="Atributo">${Object.keys(ATR).map((n) => `<option value="${n}" ${!k.ped && k.per === n ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>
          <optgroup label="Perícia">${R.PERICIAS.map(([n]) => `<option value="${esc(n)}" ${!k.ped && k.per === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>
        </select>
        ${String(k.per || '').startsWith('ac:') && k.c ? (() => { const ak = k.per.slice(3), ops = ALVO_K[ak] === 'aliado' ? aliados(ctx.charById(k.c)) : bichos(ctx.charById(k.c)); if (!ops.some((o) => o.v === U.calc.alvoA) && ops[0]) U.calc.alvoA = ops[0].v; return (ops.length ? `<select data-calc-alvoa aria-label="Em quem">${ops.map((o) => `<option value="${o.v}" ${U.calc.alvoA === o.v ? 'selected' : ''}>Em: ${esc(String(o.nome).replace(/<[^>]+>/g, ''))}${o.perto ? ' · ' + esc(o.perto) : ''}</option>`).join('')}</select>` : '<p class="ms-dica">Ninguém à vista para isso.</p>') + (ak === 'tratar' ? `<select data-calc-ferr aria-label="Com o quê"><option value="maos" ${(U.calc.ferr || 'maos') === 'maos' ? 'selected' : ''}>Com as mãos e um pano</option><option value="atadura" ${U.calc.ferr === 'atadura' ? 'selected' : ''}>Com atadura (+1 dado)</option><option value="unguento" ${U.calc.ferr === 'unguento' ? 'selected' : ''}>Com unguento ou erva (cura +2)</option></select>` : ''); })() : ''}
        ${k.per === 'atk' && !k.danoPara && k.c ? (() => { const ops = bichos(ctx.charById(k.c)); if (!k.alvo && ops[0]) U.calc.alvo = ops[0].x.id; return ops.length ? `<select data-calc-alvo aria-label="Em quem">${ops.map((o) => `<option value="${o.x.id}" ${U.calc.alvo === o.x.id ? 'selected' : ''}>Em: ${esc(o.x.nome)} (Defesa ${C.fichaDe(o.x)?.defesa ?? '?'})</option>`).join('')}</select>` : '<p class="ms-dica">Nenhum bicho ou Rasgado à vista no mapa.</p>'; })() : ''}
        <div class="pr-calc-in"><input type="text" inputmode="numeric" placeholder="${k.danoPara ? 'Os números do dano: 5' : 'Os números: 14 8 3'}" value="${esc(k.dados || '')}" data-calc-dados aria-label="Números que saíram nos dados"><button class="btn primary" data-calc-ok>Registrar</button></div>
        ${k.c && vantDe(k.c) ? `<label class="pr-calc-vant"><input type="checkbox" data-calc-vant ${k.vant ? 'checked' : ''}> Usar a vantagem guardada (+3)</label>` : ''}
        <div data-calc-previa>${calcPrevia()}</div>
      </div>`;
  }
  function prGrupo() {
    return `<h3 class="lbl">O grupo</h3><div class="pr-pjs">${pjs().map((c) => {
      const t = ctx.trackerDe(c), b = R.barras(c.data), est = ctx.estadoDe(c), pct = b.sangue ? Math.max(0, Math.min(100, (t.sangue / b.sangue) * 100)) : 0;
      return `<div class="pr-pj ${est}"><span class="pr-foto"><img src="${esc(ctx.picChar(c))}" alt=""></span>
        <div class="pr-pjn"><b>${esc(c.data.nome.split(' ')[0])}</b><small>${est === 'inteiro' ? '' : esc(est)}</small><button class="pr-vant ${vantDe(c.id) ? 'tem' : ''}" data-ms="vant" data-v="${c.id}" title="Boa interpretação: dar uma vantagem (+3 num teste que ele escolher)">★${vantDe(c.id) ? ' ' + vantDe(c.id) : ''}</button>${vantDe(c.id) ? `<button class="pr-vant tirar" data-ms="tiravant" data-v="${c.id}" title="Tirar uma vantagem">−</button>` : ''}</div>
        <div class="pr-sg"><button data-trk="${c.id}:sangue:-1" aria-label="Menos Sangue">−</button><span class="pr-bar"><i style="width:${pct}%"></i></span><em>${t.sangue}/${b.sangue}</em><button data-trk="${c.id}:sangue:1" aria-label="Mais Sangue">+</button></div>
        <div class="pr-mini"><span>Pavor <button data-trk="${c.id}:pavor:-1">−</button><b>${t.pavor || 0}</b><button data-trk="${c.id}:pavor:1">+</button></span>${b.brasa ? `<span>Brasa <button data-trk="${c.id}:brasa:-1">−</button><b>${t.brasa ?? b.brasa}</b><button data-trk="${c.id}:brasa:1">+</button></span>` : ''}</div></div>`;
    }).join('')}</div>`;
  }
  function prAmea() {
    const ts = A.tokens().filter((t) => t.kind === 'assombro' || (t.kind === 'npc' && C.fichaDe(t)));
    if (!ts.length) return '';
    return `<h3 class="lbl">Na mesa: bichos e NPCs de luta <small>(toque para a ficha)</small></h3><div class="pr-amea">${ts.map((t) => {
      const v = A.vidaDe(t), pct = v.max ? Math.max(0, Math.min(100, ((v.sangue ?? v.max) / v.max) * 100)) : 100;
      return `<button class="pr-am ${t.visivel ? '' : 'oculto'}" data-pr-sel="${t.id}"><span>${esc(t.nome)}${t.visivel ? '' : ' <small>(escondido)</small>'}</span><span class="pr-bar"><i style="width:${pct}%"></i></span><em>${v.sangue ?? '–'}${v.max ? '/' + v.max : ''}</em></button>`;
    }).join('')}</div>`;
  }
  function prUltima() {
    const r = S.rolls?.[0]; if (!r) return '';
    const c = r.character_id ? ctx.charById(r.character_id) : null;
    return `<div class="pr-ult"><span class="lbl">Última rolagem</span><div><span>${esc(c?.data?.nome?.split(' ')[0] || r.nome || '')} · ${esc(r.label || '')}</span><b>${r.total}</b></div><button class="btn sm ghost" data-pr-gaveta="rolagens">Ver todas</button></div>`;
  }
  function prDoca() {
    const som = ctx.som?.(), t = som?.tocando();
    const trilhas = ['tema', 'respiro', 'horamorta', 'luta', 'combate', 'antes', 'aurora', 'fim'];
    return `<div><h4>Trilha ${TAG.tv}</h4><div class="pr-pils">${trilhas.map((k) => `<button class="pr-pil ${t === k ? 'on' : ''}" data-pr-acao="som|${k}">${t === k ? '♪ ' : ''}${esc(som?.nome(k) || k)}</button>`).join('')}<button class="pr-pil" data-pr-acao="som|parar">■ Silêncio</button></div></div>
      <div><h4>Efeitos ${TAG.tv}</h4><div class="pr-pils">${['linha', 'fenda', 'bicho', 'bordadeira', 'cai'].map((k) => `<button class="pr-pil" data-pr-acao="ef|${k}">${esc(som?.nome(k) || k)}</button>`).join('')}</div></div>
      <div><h4>Vídeos ${TAG.tv}</h4><div class="pr-pils">${['abertura3', 'circulo', 'fenda', 'celeste', 'rasgados', 'lua-nova'].filter((k) => VIDEOS[k]).map((k) => `<button class="pr-pil" data-pr-acao="video|${k}">${esc(VIDEOS[k].curto || VIDEOS[k].nome)}</button>`).join('')}</div></div>`;
  }
  function prGaveta() {
    if (!U.gaveta) return '';
    const abas = [['luta', 'Luta'], ['rolagens', 'Rolagens'], ['grupo', 'Grupo e projetor'], ['mesa', 'A história'], ['guia', 'Guia completo']];
    const corpo = U.gaveta === 'guia' ? `<div class="ms-guia pr-guia" data-ms-guia>${G.html()}</div>` : `<div class="ms-aba" data-ms-aba>${abaHtml()}</div>`;
    return `<div class="pr-gav-in"><nav class="pr-gav-abas">${abas.map(([k, n]) => `<button class="${U.gaveta === k ? 'on' : ''}" data-pr-gaveta="${k}">${n}</button>`).join('')}<button class="pr-fechar" data-pr-gaveta="">✕ Fechar</button></nav>${corpo}</div>`;
  }
  function viewPrancha() {
    ctx.garantirNoite(); A.setMesa(true);
    if (isGM() && !S.mesa?.presencial) setTimeout(() => salvaMesa({ presencial: true }), 0);
    if (!A.loaded()) return MAPA.view();
    if (U.gaveta && U.gaveta !== 'guia') U.aba = U.gaveta;
    return `<div class="mesa prancha ${U.mapG ? 'mapg' : ''}" data-mproot>
      <header class="pr-topo" data-pr-topo>${prTopo()}</header>
      <nav class="pr-passos" data-pr-passos>${prPassos()}</nav>
      <main class="pr-centro" data-pr-centro>${prPasso()}</main>
      <aside class="pr-lado">
        <div class="pr-telas"><div class="pr-tela" data-pr-tv>${prTv()}</div><div class="pr-tela pr-tmesa" data-pr-mesa>${prMesa()}</div></div>
        <div class="pr-sel mp-side" data-mpside>${A.sideHtml()}</div>
        <div class="pr-bloco" data-pr-calc>${prCalc()}</div>
        <div class="pr-bloco" data-pr-grupo>${prGrupo()}</div>
        <div class="pr-bloco" data-pr-amea>${prAmea()}</div>
        <div class="pr-bloco" data-pr-ult>${prUltima()}</div>
      </aside>
      <footer class="pr-doca" data-pr-doca>${prDoca()}</footer>
      <div class="pr-gaveta" data-pr-gav ${U.gaveta ? '' : 'hidden'}>${prGaveta()}</div>
    </div>`;
  }
  function pintarCalc() { const e = document.querySelector('[data-pr-calc]'); if (e) e.innerHTML = prCalc(); }
  async function calcRegistrar() {
    const k = U.calc || {}, c = k.c && ctx.charById(k.c);
    if (k.danoPara && c) {
      const q = R.dadosDe(k.danoPara.expr), dn = String(k.dados || '').split(/[^0-9]+/).map(Number).filter((n) => n >= 1 && n <= q.f).slice(0, q.n);
      if (dn.length < q.n) return toast(`Digite ${q.n} número${q.n > 1 ? 's' : ''} de 1 a ${q.f}.`);
      const r = R.rolarDano(k.danoPara.expr, dn), label = `Dano: ${k.danoPara.arma} em ${k.danoPara.nome}`;
      const row = await ctx.registrar(c, label, r, { tipo: 'dano', dados: r.dados, expr: r.expr, alvo: k.danoPara.alvo, fisico: true });
      animar(row || { character_id: c.id, label, total: r.total, detail: { dados: r.dados } });
      if (row) { gastarEfeitos(row); await aplicarGolpe(row); }
      U.calc = { c: k.c, per: 'atk', alvo: k.alvo }; pintarCalc(); pintarPrancha(); pintarPainel(); return;
    }
    const nums = String(k.dados || '').split(/[^0-9]+/).map(Number).filter((n) => n >= 1 && n <= 20);
    if (!c) return toast('Escolha quem rolou.');
    if (!k.per) return toast('Escolha o que está rolando.');
    if (!nums.length) return toast('Digite os números que saíram (de 1 a 20).');
    U.vant = !!(k.vant && vantDe(c.id) > 0);
    if (String(k.per || '').startsWith('ac:')) {
      const ac = calcAc(c); if (!ac) return;
      if (!ac.alvo && ac.ak !== 'riscar') return toast('Escolha em quem.');
      const rot = `${ac.a.n}${ac.alvo ? ' → ' + (nomeAlvo(ac.alvo) || '') : ''}${ac.dif ? ` (precisa de ${ac.dif})` : ''}`;
      const res = await rolarComo(c, ac.per, null, rot, { dados: nums, dif: ac.dif, ajuste: ac.mais, detail: { acao: ac.ak, alvoA: ac.alvo, ferr: ac.ferr } });
      const r = res?._row; if (r) { gastarEfeitos(r); if (r.detail?.vantagem) gastarVantagem(r); aplicarPavor(r); await aplicarAcao(r); }
      U.calc = { c: k.c, per: k.per, alvoA: k.alvoA, ferr: k.ferr }; pintarCalc(); pintarPrancha(); pintarPainel(); return;
    }
    if (k.per === 'atk') {
      const t = calcAtk(c); if (!t.arma?.dano) return toast('Esse personagem não tem arma de dano.');
      if (!t.alvo) return toast('Escolha em quem.');
      const rot = `Atacar com ${t.arma.n} em ${t.alvo.nome}${t.aj > 0 ? ' (o risco morde: +1 dado)' : t.aj < 0 ? ' (o risco não ajuda: −1 dado)' : ''}`;
      const res = await rolarComo(c, t.arma.per, null, rot, { dados: nums, ajuste: t.aj, dif: t.def, alvo: t.alvo.id });
      const r = res?._row; if (r) { gastarEfeitos(r); if (r.detail?.vantagem) gastarVantagem(r); aplicarPavor(r); }
      if (!res) return;
      const acertou = res.passou || C.acertaVinte(t.fN, res);
      if (t.aj && !AR.lido(c.data, t.arma.k)) { c.data.leu = [...(c.data.leu || []), t.arma.k]; await ctx.salvarChar(c); }
      if (acertou) { const q = R.dadosDe(t.arma.dano); U.calc = { c: k.c, per: 'atk', alvo: t.alvo.id, danoPara: { alvo: t.alvo.id, nome: t.alvo.nome, arma: t.arma.n, expr: t.aj > 0 ? `${q.n + 1}d${q.f}` : t.arma.dano } }; toast(res.passou ? 'Acertou! Agora os números do dano.' : 'Tirou 20: acertou mesmo assim. Agora o dano.'); }
      else { U.calc = { c: k.c, per: 'atk', alvo: t.alvo.id }; toast('Não passou da defesa.'); }
      pintarCalc(); pintarPrancha(); pintarPainel(); document.querySelector('[data-calc-dados]')?.focus(); return;
    }
    const res = await rolarComo(c, k.per, k.ped || null, null, { dados: nums });
    const r = res?._row;
    // a rolagem do próprio mestre não volta pelo tempo real: aplica aqui o que a mesa faria (ordem da iniciativa, Pavor, efeitos)
    if (r) { gastarEfeitos(r); if (r.detail?.vantagem) gastarVantagem(r); if (r.detail?.pedido) entrarNaOrdem(r); aplicarPavor(r); }
    if (res) { U.calc = { per: k.per, ped: k.ped }; pintarCalc(); pintarPrancha(); pintarPainel(); }
  }
  function pintarPrancha() {
    const p = (sel, fn) => { const e = document.querySelector(sel); if (e) e.innerHTML = fn(); };
    p('[data-pr-topo]', prTopo); p('[data-pr-passos]', prPassos); p('[data-pr-tv]', prTv);
    p('[data-pr-grupo]', prGrupo); p('[data-pr-amea]', prAmea); p('[data-pr-ult]', prUltima); p('[data-pr-doca]', prDoca);
    const cen = document.querySelector('[data-pr-centro]'); if (cen) { const y = cen.scrollTop; cen.innerHTML = prPasso(); cen.scrollTop = y; }
    const pe = document.querySelector('[data-pr-mesa] .pr-pe'); if (pe) { const tmp = document.createElement('div'); tmp.innerHTML = prMesa(); pe.replaceWith(tmp.querySelector('.pr-pe')); }
    const g = document.querySelector('[data-pr-gav]'); if (g && g.querySelector('[data-ms-aba]') && U.gaveta !== 'guia') { const a = g.querySelector('[data-ms-aba]'); const y = a.scrollTop; a.innerHTML = abaHtml(); a.scrollTop = y; }
  }
  // volta tudo (noite, peças, cenários, pedido, som, vídeo, passo do roteiro) ao começo desta sessão, guardado em marco-sessao3.json
  async function recomecar() {
    const m = await (await fetch('marco-sessao3.json?v=' + Date.now())).json();
    const idsT = m.tokens.map((t) => t.id), idsC = m.cenas.map((c) => c.id);
    let r = await sb.from('breu_tokens').delete().not('id', 'in', `(${idsT.join(',')})`); if (r.error) throw r.error;
    r = await sb.from('breu_cenas').delete().not('id', 'in', `(${idsC.join(',')})`); if (r.error) throw r.error;
    r = await sb.from('breu_cenas').upsert(m.cenas); if (r.error) throw r.error;
    r = await sb.from('breu_tokens').upsert(m.tokens); if (r.error) throw r.error;
    const agora = new Date().toISOString();
    for (const [key, value] of Object.entries(m.state)) { r = await sb.from('breu_state').upsert({ key, value, updated_at: agora }); if (r.error) throw r.error; }
    await ctx.desfazerMarcoNoite?.();
  }
  async function prClick(e) {
    const cc = e.target.closest('[data-calc-c]');
    if (cc) { U.calc = { ...(U.calc || {}), c: cc.dataset.calcC, danoPara: null, dados: '' }; pintarCalc(); document.querySelector('[data-calc-dados]')?.focus(); return true; }
    if (e.target.closest('[data-calc-ok]')) { await calcRegistrar(); return true; }
    const rc = e.target.closest('[data-pr-recomecar]');
    if (rc) {
      const v = rc.dataset.prRecomecar;
      if (v === 'perguntar') U.recomecar = true;
      else if (v === 'nao') U.recomecar = false;
      else { rc.disabled = true; rc.textContent = 'Voltando…'; try { await recomecar(); toast('A mesa voltou para o começo da sessão.'); setTimeout(() => location.reload(), 600); } catch (err) { console.error(err); toast('Não consegui voltar a mesa. Tente de novo.'); } U.recomecar = false; }
      const t = document.querySelector('[data-pr-topo]'); if (t) t.innerHTML = prTopo(); return true;
    }
    const ir = e.target.closest('[data-pr-ir]');
    if (ir) { await salvaMesa({ passo: +ir.dataset.prIr }); document.querySelector('[data-pr-centro]')?.scrollTo(0, 0); return true; }
    const gv = e.target.closest('[data-pr-gaveta]');
    if (gv) { U.gaveta = gv.dataset.prGaveta || null; if (U.gaveta && U.gaveta !== 'guia') U.aba = U.gaveta; const g = document.querySelector('[data-pr-gav]'); if (g) { g.hidden = !U.gaveta; g.innerHTML = prGaveta(); } return true; }
    const sl = e.target.closest('[data-pr-sel]');
    if (sl) { A.selecionar(sl.dataset.prSel); return true; }
    const b = e.target.closest('[data-pr-acao]');
    if (b) {
      const [tipo, v] = b.dataset.prAcao.split('|');
      b.disabled = true;
      try {
        if (tipo === 'som') await ctx.som?.().tocar(v);
        else if (tipo === 'ef') await ctx.som?.().efeito(v);
        else await acao(tipo, v || undefined);
      } finally { b.disabled = false; }
      repintar(); return true;
    }
    return false;
  }

  // ---------- pintar sem recarregar a tela ----------
  function pintarGuia(topo) {
    const g = document.querySelector('[data-ms-guia]'); if (!g) return;
    const y = g.scrollTop; g.innerHTML = G.html(); g.scrollTop = topo ? 0 : y; if (topo) U.scroll = 0;
  }
  function pintarPainel() {
    const a = document.querySelector('[data-ms-aba]'); if (!a) return;
    const y = a.scrollTop; a.innerHTML = abaHtml(); a.scrollTop = y;
    const nav = document.querySelector('.ms-abas');
    if (nav) nav.querySelectorAll('button').forEach((b) => { const on = b.dataset.v === U.aba; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); const i = b.querySelector('i'); if (b.dataset.v === 'rolagens') { if (U.novas && !on) { if (i) i.textContent = U.novas; else b.insertAdjacentHTML('beforeend', `<i>${U.novas}</i>`); } else i?.remove(); } });
  }
  function pintarTopo() {
    const c = document.querySelector('[data-ms-cenas]'); if (c) c.innerHTML = cenasHtml();
    const r = document.querySelector('[data-ms-rel]'); if (r) r.innerHTML = relogioHtml();
    const l = document.querySelector('.ms-mnome .lbl'); const cn = A.cena();
    if (l && cn) l.innerHTML = A.ativa() === cn.id ? '<i class="ms-ponto"></i>Os jogadores veem' : 'Só você vê esta cena';
  }
  function repintar() { if (document.querySelector('.prancha')) { pintarPrancha(); pintarGuia(); pintarDock(); return; } if (document.querySelector('.mesa')) { pintarTopo(); pintarGuia(); pintarPainel(); } pintarDock(); estadoProprio(); }

  function mount() {
    const g = document.querySelector('[data-ms-guia]');
    if (g) { g.scrollTop = U.scroll; g.addEventListener('scroll', () => { U.scroll = g.scrollTop; }, { passive: true }); }
    if (noMapa()) preCarregarVideo();
    estadoProprio();
    if (document.querySelector('.jm')) { /* a ficha de mesa é simples: sem passeio */ }
    else if (!isGM() && meuChar() && !jaViu()) setTimeout(() => { if (noMapa() && !document.querySelector('.vd') && !document.querySelector('.jm')) abrirTour(); }, 1800);
    // quem acabou de ganhar um segundo personagem vê o passeio de novo, uma vez
    else if (!isGM() && meusChars().length > 1) { let v = '1'; try { v = localStorage.getItem('breu-tour-casal'); } catch {} if (v !== '1') setTimeout(() => { if (noMapa() && !document.querySelector('.vd') && !document.querySelector('.jm')) { try { localStorage.setItem('breu-tour-casal', '1'); } catch {} abrirTour(); } }, 1800); }
  }

  // ---------- o jogador: pedido e dados ----------
  const uid = () => S.session?.user.id;
  // quem joga com dois personagens no mesmo aparelho escolhe qual está jogando agora
  const meusChars = () => S.chars.filter((c) => c.owner === uid() && c.status === 'aprovado' && !(S.mesa?.ausentes || []).includes(c.id));
  try { S.atual = localStorage.getItem('breu-atual') || null; } catch { S.atual = null; }
  function meuChar() {
    const ms = meusChars();
    if (ms.length > 1) return ms.find((c) => c.id === S.atual) || ms[0];
    const t = A.tokens().find((x) => x.kind === 'pc' && x.owner === uid());
    return (t && ctx.charById(t.character_id)) || S.chars.find((c) => c.owner === uid() && c.status === 'aprovado') || null;
  }
  const pedidosPara = (c) => (c ? (S.pedidos || []).filter((p) => (!p.quem?.length || p.quem.includes(c.id)) && Date.now() - p.em < 90 * 60e3) : []);
  const pedidoPara = (c) => pedidosPara(c).at(-1) || null;
  const pavorDe = (c) => S.noite?.grupo?.[c.id]?.pavor || 0;
  // ferido (metade do Sangue ou menos) tira um dado, como manda o livro
  const feridoDe = (c) => { const t = S.noite?.grupo?.[c.id]; if (!t || t.sangue == null) return 0; const max = R.barras(c.data).sangue; return t.sangue > 0 && t.sangue <= max / 2 ? 1 : 0; };
  function maoDe(c, per) {
    const at = R.atrib(c.data), attr = ATR[per] || R.PERICIA_ATRIB[per];
    const n = Math.min(5, (at[attr] || 1) - pavorDe(c) - feridoDe(c)), b = ATR[per] ? 0 : R.bonusPericia(R.grauPericia(c.data, per));
    return { n, b, txt: `${n <= 0 ? '2d20 (fica o pior)' : n + 'd20'}${b ? '+' + b : ''}`, forca: (n <= 0 ? 0 : n * 10) + b * 2 };
  }
  const pendente = (c) => pedidosPara(c).some((p) => !S.rolls.find((r) => r.character_id === c.id && r.detail?.pedido === p.id));
  function trocaHtml(atual) {
    const ms = meusChars(); if (ms.length < 2) return '';
    return `<div class="dk-troca"><span class="lbl">Jogando agora como</span><div class="dk-troca-bts">${ms.map((c) => `<button data-dk="trocar" data-v="${c.id}" class="${c.id === atual.id ? 'on' : ''}" aria-pressed="${c.id === atual.id}"><img src="${esc(ctx.picChar(c))}" alt=""><b>${esc(c.data.nome)}</b>${c.id !== atual.id && pendente(c) ? '<i title="O mestre pediu uma rolagem">!</i>' : ''}</button>`).join('')}</div></div>`;
  }
  function fichaMini(c) {
    const b = R.barras(c.data), t = S.noite?.grupo?.[c.id] || { sangue: b.sangue, prumo: b.prumo, pavor: 0, brasa: b.brasa };
    const barra = (k, n, max, lbl) => `<div class="jg-b ${k}"><span>${lbl}</span><b>${n}${max != null ? `<small>/${max}</small>` : ''}</b>${max ? `<i style="--p:${Math.max(0, Math.min(1, n / max))}"></i>` : ''}</div>`;
    return `<a class="jg-ficha" href="#/ficha/${c.id}" title="Abrir a ficha"><span class="ms-pic ${ctx.estCls(c)}"><img src="${esc(ctx.picChar(c))}" alt=""></span><div><b>${esc(c.data.nome)}</b><small>Defesa ${b.defesa}${t.pavor ? ` · <em>Pavor ${t.pavor}</em>` : ''}</small></div></a>
      <div class="jg-barras">${barra('sangue', t.sangue, b.sangue, 'Sangue')}${barra('prumo', t.prumo, b.prumo, 'Prumo')}${barra('pavor', t.pavor, null, 'Pavor')}${b.brasa ? barra('brasa', t.brasa, b.brasa, 'Brasa') : ''}${barra('vigias', t.vigias ?? 25, null, 'Vigias')}</div>`;
  }
  function dockHtml(lateral) {
    if (isGM() && desktop()) return '';
    if (S.me?.role === 'espectador') return lateral ? `<div class="dk-assiste"><span class="lbl">Você está assistindo</span><p>Você vê o que os jogadores veem: o mapa, os bichos que o mestre revela, os vídeos e as rolagens. Fique à vontade.</p></div><div class="jg-feed"><span class="lbl">Rolagens da mesa</span>${S.rolls.slice(0, 10).map(linhaRoll).join('') || '<p class="ms-dica">Ninguém rolou ainda.</p>'}</div>` : '';
    if (!isGM() && pausado()) return `<div class="dk-card dk-pausa"><span class="lbl">A noite está pausada</span><b class="dk-t">Vocês pararam na Hora Morta</b><p>Até a próxima sessão, ${esc(dataPausa())}, ninguém mexe no mapa, rola dado ou muda a ficha. Tudo fica exatamente como estava.</p></div>`;
    const c = meuChar(); if (!c || c.owner !== uid()) return lateral ? '<p class="ms-dica">Seu personagem ainda não foi aprovado pelo mestre.</p>' : '';
    let h = trocaHtml(c) + (lateral ? fichaMini(c) : '') + fisicoHtml(c.id);
    const aberto = lateral || U.dk;
    const meus = pedidosPara(c), ultimo = meus.at(-1);
    for (const p of meus) {
      const feito = S.rolls.find((r) => r.character_id === c.id && r.detail?.pedido === p.id);
      if (feito && p !== ultimo) continue;
      if (feito) h += `<div class="dk-card feito"><span class="lbl">${esc(p.label)}</span><p>Você tirou <b>${feito.total}</b>${p.dif ? (feito.total >= p.dif ? `, contra ${p.dif}: segurou o medo.` : `, contra ${p.dif}: ganhou 1 Pavor (um dado a menos em tudo até o amanhecer).`) : '. O mestre conta o que acontece.'}</p></div>`;
      else {
        const ops = [p.per, p.alt].filter(Boolean).map((per) => ({ per, ...maoDe(c, per) }));
        const top = Math.max(...ops.map((o) => o.forca));
        h += `<div class="dk-card pede"><span class="lbl">O mestre pede</span><b class="dk-t">${esc(p.label)}</b>${p.dif ? `<p class="dk-nota" style="margin:-6px 0 10px">Precisa tirar ${p.dif} ou mais.</p>` : ''}
          <div class="dk-bts">${ops.map((o) => `<button class="btn primary ${ops.length === 1 || o.forca === top ? 'melhor' : ''}" data-dk="rolar" data-per="${esc(o.per)}" data-ped="${p.id}"><span>Rolar ${esc(o.per)}</span><small>${o.txt}</small></button>`).join('')}</div>
          ${pavorDe(c) ? `<p class="dk-nota">Pavor ${pavorDe(c)}: um dado a menos por Pavor.</p>` : ''}${feridoDe(c) ? '<p class="dk-nota">Ferido: um dado a menos até ser tratado.</p>' : ''}</div>`;
      }
    }
    for (const o of meusChars().filter((o) => o.id !== c.id && pendente(o))) h += `<div class="dk-card pede outro"><span class="lbl">O mestre também pede para ${esc(o.data.nome)}</span><b class="dk-t">${esc(pedidoPara(o).label)}</b><div class="dk-bts"><button class="btn primary melhor" data-dk="trocar" data-v="${o.id}"><span>Trocar para ${esc(o.data.nome)} e rolar</span></button></div></div>`;
    const pers = [...Object.keys(ATR).map((n) => ({ n, a: true })), ...R.PERICIAS.map(([n]) => ({ n, g: R.grauPericia(c.data, n) }))];
    h += jogLutaHtml(c);
    if (lateral || !aberto) h += cadeadoHtml() + arsenalHtml(c) + lutaHtml(c, lateral);
    h += `<div class="dk-livre ${aberto ? 'aberto' : ''}">
      ${aberto ? `<div class="dk-folha"><div class="dk-fh"><b>${lateral ? 'Rolar dados' : 'Rolar como ' + esc(c.data.nome)}</b>${lateral ? '' : '<button class="btn sm ghost" data-dk="fechar">Fechar</button>'}</div>
        <span class="lbl">Atributos</span><div class="dk-grid">${pers.filter((x) => x.a).map((x) => `<button data-dk="rolar" data-per="${x.n}"><b>${x.n}</b><small>${maoDe(c, x.n).txt}</small></button>`).join('')}</div>
        <span class="lbl">Perícias</span><div class="dk-grid">${pers.filter((x) => !x.a).sort((a, b) => b.g - a.g).map((x) => `<button class="${x.g ? 'treino' : ''}" data-dk="rolar" data-per="${x.n}"><b>${x.n}</b><small>${maoDe(c, x.n).txt}</small></button>`).join('')}</div>
        <p class="dk-nota">O mestre diz quando rolar e o que é preciso tirar. A rolagem aparece para a mesa toda.</p></div>` : ''}
      ${lateral ? '' : `<button class="dk-abre" data-dk="abrir" aria-expanded="${U.dk}">${dieSvg('?', 'dk-ic')}<span>Rolar dados</span></button>`}</div>`;
    if (lateral) h += `<div class="jg-feed"><span class="lbl">Rolagens da mesa</span>${S.rolls.slice(0, 8).map(linhaRoll).join('') || '<p class="ms-dica">Ninguém rolou ainda.</p>'}</div>`;
    return h;
  }
  const dockWrap = () => `<div class="dock" data-dock>${dockHtml()}</div>${isGM() ? '' : '<button class="tour-flu" data-tour aria-label="Como usar">?</button>'}`;
  quandoMudar(() => pintarDock());
  function pintarDock() { if (document.querySelector('.jm')) { pintarJm(); return; } const d = document.querySelector('[data-dock]'); if (d) d.innerHTML = dockHtml(d.classList.contains('lateral')); const r = document.querySelector('.jog [data-ms-rel]'); if (r) r.innerHTML = relogioHtml(true); }

  // ---------- a tela do jogador no computador: mapa grande e a ficha ao lado ----------
  const jogDesktop = () => !isGM() && window.innerWidth >= 1000;
  function viewJogador() {
    A.setMesa(true);
    if (!A.loaded()) return MAPA.view();
    A.setMesa(true);
    const c = A.cena();
    return `<div class="mesa jog" data-mproot>
      <header class="ms-top"><a class="ms-logo" href="#/" aria-label="Início"><img src="img/logo-horizontal.webp" alt="Breu"></a>
        <div class="jg-titulo">${c ? `<span class="lbl">Cena</span><b>${esc(c.nome)}</b>` : ''}</div>
        <div class="ms-rel" data-ms-rel>${relogioHtml(true)}</div>
        <div class="ms-links">${c ? `<span class="jg-rod">Rodada <b data-mp-rodada>${c.rodada}</b></span>` : ''}<button class="ms-link tour-bt" data-tour>Como usar</button><a class="ms-link" href="#/">Fichas</a><button class="ms-link" data-act="logout">Sair</button></div></header>
      <section class="ms-centro">${c ? `<div class="mp-bar" data-mpbar>${A.barHtml()}</div>${A.stageHtml()}` : `<div class="ms-vazio"><h1>Aguardando o mestre</h1><p class="muted">Quando ele mostrar uma cena, ela aparece aqui sozinha.</p></div>`}</section>
      <aside class="ms-painel jg-painel"><div class="dock lateral" data-dock>${dockHtml(true)}</div>${c ? `<div class="ms-sel mp-side" data-mpside>${A.sideHtml()}</div>` : ''}</aside>
    </div>`;
  }

  // ---------- a ficha de mesa no celular do jogador: topo com as barras e três abas (Agora, Rolar, Ficha) + Mover na sessão online ----------
  const presencial2 = () => !!S.mesa?.presencial;
  // no celular o jogador move a própria peça (no projetor, o círculo aceso dele) também na sessão presencial
  const JM_IC = { agora: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', rolar: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.3"/><circle cx="15" cy="15" r="1.3"/><circle cx="15" cy="9" r="1.3"/><circle cx="9" cy="15" r="1.3"/>', ficha: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', mover: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>' };
  const jmAbas = () => [['agora', 'Agora'], ['rolar', 'Rolar'], ['ficha', 'Ficha'], ['mover', 'Mover']];
  const jmIc = (k) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${JM_IC[k]}</svg>`;
  function jmTopo(c) {
    const b = R.barras(c.data), t = S.noite?.grupo?.[c.id] || { sangue: b.sangue, prumo: b.prumo, pavor: 0, brasa: b.brasa };
    const of = R.oficioDe(c.data), or = R.origemDe(c.data);
    const cx = (n, max, lbl, k) => `<div class="jm-b ${k}"><b>${n ?? '–'}${max != null ? `<small>/${max}</small>` : ''}</b><span>${lbl}</span>${max ? `<i style="--p:${Math.max(0, Math.min(1, (n ?? 0) / max))}"></i>` : ''}</div>`;
    return `<div class="jm-quem"><span class="ms-pic ${ctx.estCls(c)}"><img src="${esc(ctx.picChar(c))}" alt=""></span><div><b>${esc(c.data.nome)}</b><small>${esc([of?.n, or?.n].filter(Boolean).join(' · '))} · Defesa ${b.defesa}</small></div></div>
      <div class="jm-bs">${cx(t.sangue, b.sangue, 'Sangue', 'sangue')}${cx(t.prumo, b.prumo, 'Prumo', 'prumo')}${b.brasa ? cx(t.brasa ?? b.brasa, b.brasa, 'Brasa', 'brasa') : ''}${cx(t.pavor || 0, null, 'Pavor', 'pavor' + (t.pavor ? ' tem' : ''))}</div>
      ${t.pavor ? `<p class="jm-pavor">Pavor ${t.pavor}: ${t.pavor > 1 ? `${t.pavor} dados` : 'um dado'} a menos em tudo até o amanhecer.</p>` : ''}`;
  }
  function jmAgora(c) {
    let h = trocaHtml(c) + fisicoHtml(c.id);
    const meus = pedidosPara(c), ultimo = meus.at(-1);
    for (const p of meus) {
      const feito = S.rolls.find((r) => r.character_id === c.id && r.detail?.pedido === p.id);
      if (feito && p !== ultimo) continue;
      if (feito) h += `<div class="dk-card feito"><span class="lbl">${esc(p.label)}</span><p>Você tirou <b>${feito.total}</b>${p.dif ? (feito.total >= p.dif ? `, contra ${p.dif}: segurou.` : `, contra ${p.dif}: não deu.`) : '. O mestre conta o que acontece.'}</p></div>`;
      else {
        const ops = [p.per, p.alt].filter(Boolean).map((per) => ({ per, ...maoDe(c, per) }));
        const top = Math.max(...ops.map((o) => o.forca));
        h += `<div class="dk-card pede"><span class="lbl">O mestre pede</span><b class="dk-t">${esc(p.label)}</b>${p.dif ? `<p class="dk-nota" style="margin:-6px 0 10px">Precisa tirar ${p.dif} ou mais.</p>` : ''}
          <div class="dk-bts">${ops.map((o) => `<button class="btn primary ${ops.length === 1 || o.forca === top ? 'melhor' : ''}" data-dk="rolar" data-per="${esc(o.per)}" data-ped="${p.id}"><span>Rolar ${esc(o.per)}</span><small>${o.txt}</small></button>`).join('')}</div>
          ${presencial2() ? '<p class="dk-nota">Rolando dado de verdade na mesa? Fale o número para o mestre: ele registra por você.</p>' : ''}</div>`;
      }
    }
    for (const o of meusChars().filter((o) => o.id !== c.id && pendente(o))) h += `<div class="dk-card pede outro"><span class="lbl">O mestre também pede para ${esc(o.data.nome)}</span><b class="dk-t">${esc(pedidoPara(o).label)}</b><div class="dk-bts"><button class="btn primary melhor" data-dk="trocar" data-v="${o.id}"><span>Trocar para ${esc(o.data.nome)} e rolar</span></button></div></div>`;
    const temPedido = h.includes('dk-card');
    h += jogLutaHtml(c) + cadeadoHtml() + arsenalHtml(c);
    if (!temPedido) h += `<div class="jm-calma"><span class="lbl">Nada pedido agora</span><p>Quando o mestre pedir uma rolagem, ela aparece aqui. Para rolar por conta própria, vá em <b>Rolar</b>.</p></div>`;
    return h;
  }
  function jmRolar(c) {
    const pers = [...Object.keys(ATR).map((n) => ({ n, a: true })), ...R.PERICIAS.map(([n]) => ({ n, g: R.grauPericia(c.data, n) }))];
    const tem = pers.filter((x) => !x.a && x.g), resto = pers.filter((x) => !x.a && !x.g);
    const bt = (x) => `<button class="${x.g ? 'treino' : ''}" data-dk="rolar" data-per="${esc(x.n)}"><b>${esc(x.n)}</b><small>${maoDe(c, x.n).txt}</small></button>`;
    return `${lutaHtml(c, true)}
      <span class="lbl">Atributos</span><div class="dk-grid">${pers.filter((x) => x.a).map(bt).join('')}</div>
      ${tem.length ? `<span class="lbl">Perícias que você tem</span><div class="dk-grid">${tem.sort((a, b) => b.g - a.g).map(bt).join('')}</div>` : ''}
      <details class="jm-mais"><summary class="lbl">As outras perícias (${resto.length})</summary><div class="dk-grid">${resto.map(bt).join('')}</div></details>
      <p class="dk-nota">Cada botão já diz quantos dados: o Pavor e os ferimentos já estão descontados. A rolagem aparece para a mesa toda.</p>`;
  }
  function jmFicha(c) {
    const p = c.data, of = R.oficioDe(p), cam = R.caminhoDe(p), dom = R.domDe(p), ess = R.essencias(p), ms = R.marcas(p);
    const bloco = (t, corpo) => `<div class="jm-bl"><span class="lbl">${t}</span>${corpo}</div>`;
    const kv = (n, d) => `<p><b>${n}.</b> ${d}</p>`;
    let h = '';
    if (of) h += bloco('O que eu sei fazer', kv(of.hab[0], of.hab[1]) + (cam ? cam.habs.map(([n, custo, d]) => kv(n + (custo ? ` <span class="dim">(${custo})</span>` : ''), d)).join('') : '') + R.caminhoAlto(p).map((x) => kv(x.n, x.d)).join('') + R.oficiosAprendidos(p).map((o) => kv(o.hab[0], o.hab[1])).join('') + R.geraisDe(p).map((g) => kv(g.n, g.d)).join(''));
    if (R.posDe(p).length) h += bloco('Pós', R.posDe(p).map((k) => { const x = R.POS.find((y) => y.k === k); return kv(`${x.n} · base ${x.ingr}`, x.d); }).join(''));
    h += bloco('Traços e Dom', kv('Dom: ' + dom.n, `(Brasa ${dom.brasa}) ${dom.d}`) + `<p><b>Raízes:</b> ${esc(R.tracosConhecidos(p).join(', ') || '—')}</p><p><b>Essências:</b> ${ess.length ? ess.map((e) => `${e} (${R.ESSENCIAS[e]})`).join(', ') : 'nenhuma'}</p>`
      + ms.map((m) => kv('Marca: ' + m.n, `${m.d} Custa ${Math.max(1, m.custo - (m.sangue ? 1 : 0))} Brasa.`)).join('')
      + (R.tracosProntos(p).length ? `<details class="jm-mais"><summary>Traços prontos que você sabe (${R.tracosProntos(p).length})</summary>${R.tracosProntos(p).map(([n, r, mo, d]) => kv(`${n} <span class="dim">· ${r} · ${mo}</span>`, d)).join('')}</details>` : ''));
    h += bloco('Na bolsa', `<p>${esc([of?.equip, R.KIT].filter(Boolean).join('. '))}</p>`);
    const hist = [['Aparência', p.aparencia], ['A noite que me mudou', p.marcaNoite], ['Laço', p.laco], ['Quem protejo', p.protege], ['Meu maior medo', p.medo]].filter(([, v]) => v);
    if (hist.length) h += `<details class="jm-bl jm-mais"><summary class="lbl">História</summary>${hist.map(([n, v]) => `<p><b>${n}.</b> ${esc(v)}</p>`).join('')}</details>`;
    h += `<a class="btn ghost block" href="#/ficha/${c.id}">Abrir a ficha completa</a>`;
    return h;
  }
  function jmCorpo(c) {
    const a = U.jm || 'agora';
    return a === 'rolar' ? jmRolar(c) : a === 'ficha' ? jmFicha(c) : jmAgora(c);
  }
  function viewJogM() {
    A.setMesa(true);
    if (!A.loaded()) return MAPA.view();
    const c = meuChar(), cena = A.cena(), a = U.jm || 'agora';
    if (!c || c.owner !== uid()) return `<div class="jm"><div class="jm-corpo"><p class="ms-dica" style="padding:20px">Seu personagem ainda não foi aprovado pelo mestre.</p><a class="btn block" href="#/">Voltar</a></div></div>`;
    if (pausado()) return `<div class="jm"><header class="jm-top">${jmTopo(c)}</header><div class="jm-corpo">${dockHtml()}</div></div>`;
    if (R.melhoriasPendentes(c.data)) {
      const mc = c.data.marcos[R.melhoriasFeitas(c.data)], b = R.barras(c.data);
      return `<div class="jm jm-marco"><div class="jmm-brasa" aria-hidden="true"></div>
        <span class="jmm-pic"><img src="${esc(ctx.picChar(c))}" alt=""></span>
        <span class="lbl">Marco ${R.melhoriasFeitas(c.data) + 1}</span>
        <h1>${esc(mc?.motivo || 'Um marco')}</h1>
        <p>A noite deixou coisa em ${esc(c.data.nome.split(' ')[0])}. O corpo endureceu: <b>+2 de Sangue</b> (agora ${b.sangue}).</p>
        <p>E uma coisa você escolhe: o que ${esc(c.data.nome.split(' ')[0])} aprendeu ou melhorou nesta noite.</p>
        <a class="btn primary block" href="#/evoluir/${c.id}">Escolher a melhoria</a></div>`;
    }
    return `<div class="jm ${a === 'mover' ? 'movendo' : ''}" data-mproot>
      <header class="jm-top" data-jm-top>${jmTopo(c)}</header>
      <div class="jm-corpo" data-jm-corpo ${a === 'mover' ? 'hidden' : ''}>${a === 'mover' ? '' : jmCorpo(c)}</div>
      <div class="jm-mapa" ${a === 'mover' ? '' : 'hidden'}>${a !== 'mover' ? '' : cena ? `${presencial2() ? '<p class="jm-dica">Mova a sua peça aqui e a sua miniatura na mesa, as duas juntas.</p>' : ''}<div class="mp-bar" data-mpbar>${A.barHtml()}</div>${A.stageHtml()}<div class="ms-sel mp-side" data-mpside>${A.sideHtml()}</div>` : '<p class="ms-dica" style="padding:20px">O mestre ainda não abriu uma cena.</p>'}</div>
      <nav class="jm-nav">${jmAbas().map(([k, n]) => `<button class="${a === k ? 'on' : ''}" data-jm="${k}" aria-pressed="${a === k}">${jmIc(k)}${n}${k === 'agora' && pendente(c) ? '<em>!</em>' : ''}</button>`).join('')}</nav>
    </div>`;
  }
  function pintarJm() {
    const c = meuChar(); if (!c) return;
    const t = document.querySelector('[data-jm-top]'); if (t) t.innerHTML = jmTopo(c);
    const k = document.querySelector('[data-jm-corpo]'); if (k && !k.hidden) { const y = k.scrollTop; k.innerHTML = jmCorpo(c); k.scrollTop = y; }
    const n = document.querySelector('.jm-nav'); if (n) n.innerHTML = jmAbas().map(([kk, nn]) => `<button class="${(U.jm || 'agora') === kk ? 'on' : ''}" data-jm="${kk}" aria-pressed="${(U.jm || 'agora') === kk}">${jmIc(kk)}${nn}${kk === 'agora' && pendente(c) ? '<em>!</em>' : ''}</button>`).join('');
  }
  const jmTela = () => !isGM() && S.me?.role !== 'espectador' && !jogDesktop();

  // o arsenal de Antero: aparece quando o mestre abre, cada um pega uma carta
  const SIMB_CAD = [['triângulo', '<path d="M20 7 L33 32 H7 Z"/>'], ['círculo', '<circle cx="20" cy="20" r="11"/>'], ['losango', '<path d="M20 6 L32 20 L20 34 L8 20 Z"/>'], ['cruz', '<path d="M20 7 V33 M7 20 H33"/>'], ['xis', '<path d="M9 9 L31 31 M31 9 L9 31"/>']];
  // o jogador vê a ordem, o que vale nele agora e a vantagem guardada
  function jogLutaHtml(c) {
    let h = '';
    const o = S.noite?.ordem, l = o?.lista || [];
    if (l.length) {
      const eu = l.findIndex((x) => x.id === 'pc:' + c.id), agora = l[o.vez];
      const minha = agora?.id === 'pc:' + c.id;
      h += `<div class="dk-card dk-ordem ${minha ? 'minha' : ''}"><span class="lbl">${minha ? 'É a sua vez' : 'A ordem da luta'}</span>${minha ? '<b class="dk-t">Ande e faça uma coisa</b>' : `<b class="dk-t">Agora: ${esc(agora ? (agora.id.startsWith('pc:') ? ctx.charById(agora.id.slice(3))?.data.nome : (A.tokens().find((x) => x.id === agora.id.slice(4))?.data?.nomeVisto || A.tokens().find((x) => x.id === agora.id.slice(4))?.kind === 'npc' ? agora.nome : 'um bicho')) || '' : '')}</b>`}
        <ol class="dk-ol">${l.map((x, i) => `<li class="${i === o.vez ? 'vez' : ''} ${x.id === 'pc:' + c.id ? 'eu' : ''}">${esc(x.id.startsWith('pc:') ? ctx.charById(x.id.slice(3))?.data.nome || x.nome : (A.tokens().find((y) => y.id === x.id.slice(4))?.data?.nomeVisto || A.tokens().find((y) => y.id === x.id.slice(4))?.kind === 'npc' ? x.nome : 'Bicho'))}</li>`).join('')}</ol>${eu < 0 ? '<p class="dk-nota">Você ainda não rolou a iniciativa.</p>' : ''}</div>`;
    }
    const es = C.efeitosDe(S.noite, 'pc:' + c.id);
    if (es.length) h += `<div class="dk-card dk-efs"><span class="lbl">Valendo em você agora</span>${es.map((e) => `<p>${esc(C.efeitoTxt(e))}</p>`).join('')}<p class="dk-nota">O app já conta isso nas suas rolagens.</p></div>`;
    const nv = vantDe(c.id);
    if (nv) h += `<div class="dk-card dk-vant ${U.vant ? 'on' : ''}"><span class="lbl">★ Vantagem guardada${nv > 1 ? ` (${nv})` : ''}</span><p>O mestre gostou da sua cena: +3 num teste que você escolher. Uma vez só.</p><button class="btn block ${U.vant ? 'primary' : ''}" data-dk="vant">${U.vant ? '✓ Vai somar +3 na próxima rolagem (toque para guardar de novo)' : 'Usar na próxima rolagem'}</button></div>`;
    return h;
  }
  function cadeadoHtml() {
    const k = S.mesa?.cadeado; if (!k?.on || k.aberto) return '';
    U.disco ||= [0, 0, 0];
    return `<div class="dk-card cadeado"><span class="lbl">O cadeado do alçapão</span><b class="dk-t">Toque num disco para girar</b>
      <div class="cad-dks">${U.disco.map((x, i) => `<button type="button" data-dk="disco" data-i="${i}" aria-label="Disco ${i + 1}: ${SIMB_CAD[x][0]}"><svg viewBox="0 0 40 40" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round">${SIMB_CAD[x][1]}</svg></button>`).join('')}</div>
      <button class="btn primary block" data-dk="cadeado">Tentar abrir</button>
      ${k.ultima ? `<p class="cad-fala">${esc(k.ultima)}</p>` : ''}${k.erros ? `<small class="cad-n">Tentativas erradas: ${k.erros}</small>` : ''}</div>`;
  }
  function arsenalHtml(c) {
    if (!S.mesa?.arsenal || c.data.armaMarcada) return '';
    const dono = (k) => S.chars.find((o) => o.id !== c.id && o.data.armaMarcada === k);
    const per = AR.periciaLer(c.data);
    return `<div class="dk-card arsenal"><span class="lbl">O arsenal de Antero</span><b class="dk-t">Escolha uma peça</b>
      <button class="ars-foto" data-dk="foto-arsenal" aria-label="Ver o arsenal grande"><img src="img/prova/arsenal.webp" alt=""></button>
      <p class="dk-nota">Cada peça tem um risco a giz: a essência. Contra o bicho certo, ela fere mais; contra o errado, quase não entra. Quem não sabe ler pode tentar, ou perguntar a quem sabe. <b>Deslize para o lado</b> para ver as dez.</p>
      <div class="cartas">${R.ARSENAL.map((x) => { const o = dono(x.k); return AR.cartaHtml(x, { p: c.data, dono: o ? esc(o.data.nome) : '',
        botoes: `${!AR.lido(c.data, x.k) && !AR.tentouLer(c.data, x.k) ? `<button class="btn sm" data-dk="ler" data-v="${x.k}">Ler o risco (${per} 10)</button>` : ''}<button class="btn sm primary" data-dk="pegar" data-v="${x.k}">Pegar esta</button>` }); }).join('')}</div></div>`;
  }
  // o que dá para fazer na luta: aparece à noite, com a carta de quem tem arma
  function lutaHtml(c, lateral = true) {
    const arma = R.armaDe(c.data), noite = S.noite && S.noite.fase != null;
    if (!noite && !arma) return '';
    let h = '';
    if (arma) {
      const mun = AR.municaoDe(c.data, arma);
      const bts = (arma.dano ? `<button class="btn sm primary" data-dk="atacar" ${mun === 0 ? 'disabled' : ''}>${mun === 0 ? 'Acabou a munição' : `Atacar (${arma.per})`}</button><button class="btn sm" data-dk="dano">Só o dano</button>`
        : `<button class="btn sm primary" data-dk="tocar">Tocar (Canto)</button>`)
        + (mun != null && mun < arma.mun && !noite ? '<button class="btn sm" data-dk="recolher">Recolher de manhã</button>' : '')
        + (S.mesa?.arsenal ? '<button class="btn sm ghost" data-dk="soltar">Trocar</button>' : '');
      h += `<div class="dk-arma"><span class="lbl">Sua arma marcada</span>${AR.cartaHtml(arma, { p: c.data, mini: true, botoes: bts })}</div>`;
    }
    if (noite) h += `<details class="dk-lutad" ${lateral ? 'open' : ''}><summary class="lbl">Na luta, na sua vez: o que dá para fazer</summary><div class="dk-luta">${R.ACOES_LUTA.filter((x) => !(arma?.dano && x.k === 'atacar')).map((x) => `<button data-dk="rolar" data-k="${x.k}" data-per="${x.per}" data-rot="${esc(x.n)}" title="${esc(x.d)}"><b>${esc(x.n)}</b><small>${esc(x.d)}</small></button>`).join('')}</div></details>`;
    return h;
  }
  // atacar com a arma: escolhe o bicho, o app conta a essência e a Defesa, e rola o dano se acertar
  const nomeTok = (t) => (t.data?.nomeVisto ? t.nome : 'o bicho');
  async function atacarCom(c) {
    const arma = R.armaDe(c.data); if (!arma?.dano) return;
    const mun = AR.municaoDe(c.data, arma);
    if (mun === 0) { toast('Acabou a munição. De manhã, dá para recolher.'); return; }
    const meu = A.tokens().find((x) => x.kind === 'pc' && x.character_id === c.id);
    const dist = (x) => (meu ? Math.hypot(x.x - meu.x, x.y - meu.y) : 0);
    const bichos = A.tokens().filter((x) => (x.kind === 'assombro' || (x.kind === 'npc' && C.fichaDe(x)?.poupa)) && x.visivel && (A.vidaDe(x).sangue ?? 1) > 0).sort((a, b) => dist(a) - dist(b));
    let alvo = null, b = null;
    if (bichos.length) {
      const e = await AR.escolherAlvo(bichos.map((x, i) => ({ x, img: x.img, nome: esc(x.data?.nomeVisto ? x.nome : bichos.length > 1 ? `Bicho ${i + 1}` : 'O bicho'), perto: meu && bichos.length > 1 ? (i === 0 ? 'o mais perto de você' : `o ${i + 1}º mais perto`) : '' })), `Atacar com ${esc(arma.n)}`);
      if (!e) { pintarDock(); return; }
      if (e !== 'sem') { alvo = e.x; b = M.BESTIARIO.find((y) => y.id === alvo.data?.best) || null; }
    }
    const fN = alvo?.kind === 'npc' ? C.fichaDe(alvo) : null;
    const cf = b ? R.contraFamilia(arma.ess, b.familia) : { t: 'neutra' };
    const aj = cf.t === 'vence' ? 1 : cf.t === 'perde' ? -1 : 0;
    const rot = `Atacar com ${arma.n}${alvo ? ` em ${nomeTok(alvo)}` : ''}${aj > 0 ? ' (o risco morde: +1 dado)' : aj < 0 ? ' (o risco não ajuda: −1 dado)' : ''}`;
    const res = await rolarComo(c, arma.per, null, rot, { ajuste: aj, dif: b?.defesa || fN?.defesa || 0, alvo: alvo?.id });
    if (!res) return;
    let mudou = false;
    if (mun != null) { c.data.municao = mun - 1; mudou = true; }
    if (aj && !AR.lido(c.data, arma.k)) { c.data.leu = [...(c.data.leu || []), arma.k]; mudou = true; toast(aj > 0 ? 'A arma entrou fundo: o risco dela vence esse bicho.' : 'A arma quase não entrou: o risco dela perde para esse bicho.'); }
    if (mudou) await ctx.salvarChar(c);
    if ((b || fN) && (res.passou || C.acertaVinte(fN, res))) { if (!res.passou) toast('Tirou 20: acertou mesmo assim.'); await new Promise((ok) => setTimeout(ok, 1700)); await danoCom(c, arma, aj > 0, alvo); }
    else if (b || fN) toast('Não passou da defesa.');
    pintarDock();
  }
  async function danoCom(c, arma, mais, alvo) {
    const q = R.dadosDe(arma.dano), expr = mais ? `${q.n + 1}d${q.f}` : arma.dano;
    let df = null;
    if (fisico(c.id)) { df = await pedirDados({ n: q.n + (mais ? 1 : 0), faces: q.f, titulo: `Dano: ${arma.n}` }); if (!df) return; }
    const r = R.rolarDano(expr, df);
    const label = `Dano: ${arma.n}${alvo ? ` em ${nomeTok(alvo)}` : ''}${mais ? ' (+1 dado da essência)' : ''}${alvo && arma.k === 'forcado' ? '. Prendeu: ele perde o próximo movimento' : ''}`;
    const row = await ctx.registrar(c, label, r, { tipo: 'dano', dados: r.dados, expr: r.expr, ...(alvo ? { alvo: alvo.id } : {}), ...(df ? { fisico: true } : {}) });
    animar(row || { character_id: c.id, label, total: r.total, detail: { dados: r.dados } });
  }
  const TOQUE = {
    pandeiro: [[15, 'o círculo ganha +4 até a próxima vez dele'], [10, 'o círculo ganha +2 até a próxima vez dele'], [0, 'o som chama: o bicho mais perto vem nele']],
    rabeca: [[15, 'os bichos a até 5 passos perdem 1 dado, e os que sentem medo perdem ele de vista'], [10, 'os bichos a até 5 passos perdem 1 dado no próximo ataque'], [0, 'desafinou: o bicho mais perto vem nele']],
  };

  // riscar um traço: a tela de escolher, a rolagem de Traços e a força que vai para o mapa
  async function riscar(c, ajudantes = []) {
    if (!c) return null;
    const e = await RS.abrir(c.data, ajudantes); if (!e) return null;
    if (e.raizes.some((r) => r.de === 'noite-nova')) { const n = e.raizes.find((r) => r.de === 'noite-nova').n; c.data.raizNoite = { raiz: n, em: Date.now() }; await ctx.salvarChar(c); }
    const nomes = e.raizes.map((r) => r.n), rot = `Riscar: ${nomes.join(' + ')}${e.essencia ? ` de ${e.essencia}` : ''}`;
    const res = await rolarComo(c, 'Traços', null, rot, { ajuste: e.mao.ajuste, detail: { acao: 'riscar', raizes: nomes, essencia: e.essencia, ajuda: e.ajudante?.nome || '' } });
    if (!res) return null;
    const aceso = R.domIndex(c.data) > 0 && e.acender, forca = RS.forcaDe(res.total, aceso);
    toast(aceso ? (res.total >= 10 ? `Traço aceso: força ${forca}. Desconte 1 Brasa.` : `Não acendeu (precisa de 10): força ${forca}. A Brasa se perdeu.`) : `Traço apagado: força ${forca} (metade de ${res.total}).`);
    if (!forca) return null;
    return { forca, raio: e.modo === 'volta' ? e.raio : 0.6, modo: e.modo, raizes: nomes, essencia: e.essencia, ajuda: e.ajudante?.nome || '' };
  }
  async function rolarComo(c, per, pedId, rotulo, ex = {}) {
    const attr = ATR[per] || R.PERICIA_ATRIB[per], pericia = ATR[per] ? '' : per;
    const p = pedId ? (S.pedidos || []).find((x) => x.id === pedId) || null : null;
    const ajuste = -pavorDe(c) - feridoDe(c) + (ex.ajuste || 0) + C.dadosExtra(S.noite, 'pc:' + c.id);
    const dif = ex.dif || p?.dif || 0;
    const label = rotulo || (p ? p.label : pericia ? `${per} (${ATN[attr]})` : per);
    let dadosFisicos = ex.dados || null;
    if (!dadosFisicos && fisico(c.id)) {
      const m = maoDe(c, per);
      dadosFisicos = await pedirDados({ n: m.n <= 0 ? 2 : m.n, titulo: label, como: `${m.n <= 0 ? 'Mão vazia: vale o <b>menor</b> deles.' : m.n > 1 ? 'Vale o <b>maior</b>.' : ''}${m.b ? ` O app soma +${m.b} da perícia.` : ''}${p?.dif ? ` Precisa chegar a ${p.dif}.` : ''}` });
      if (!dadosFisicos) { pintarDock(); return null; }
    }
    const res = R.rolar(c.data, { attr, pericia, ajuste, dif, dadosFisicos });
    if (U.vant && vantDe(c.id) > 0) { res.total += 3; res.vantagem = true; if (dif) res.passou = res.total >= dif; U.vant = false; }
    if (!ex.manter) U.dk = false;
    const lbl = ex.rotuloDe ? ex.rotuloDe(res, label) : label;
    const row = await ctx.registrar(c, lbl, res, { tipo: 'teste', dados: res.dados, fica: res.fica, bonus: res.bonus, mao: res.mao, ajuste, dif, passou: dif ? res.passou : undefined, marcante: res.marcante, desastre: res.desastre, vazia: res.vazia, per, ...(ex.detail || {}), ...(res.vantagem ? { vantagem: true } : {}), ...(ex.alvo ? { alvo: ex.alvo } : {}), ...(dadosFisicos ? { fisico: true } : {}), ...(p ? { pedido: p.id } : {}) });
    animar(row || { character_id: c.id, label: lbl, total: res.total, detail: { dados: res.dados, fica: res.fica, bonus: res.bonus, vazia: res.vazia, marcante: res.marcante, desastre: res.desastre } });
    pintarDock();
    if (row) res._row = row;
    return res;
  }

  // ---------- dados rolando no meio da mesa ----------
  let caixa = null, some = null;
  function dieSvg(v, cls = '') {
    return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><polygon class="d-f" points="50,3 91,26.5 91,73.5 50,97 9,73.5 9,26.5"/><path class="d-l" d="M50,22 L76,66 L24,66 Z M50,22 L50,3 M50,22 L9,26.5 M50,22 L91,26.5 M24,66 L9,26.5 M24,66 L9,73.5 M24,66 L50,97 M76,66 L91,26.5 M76,66 L91,73.5 M76,66 L50,97"/><text x="50" y="${String(v).length > 1 ? 56 : 57}" text-anchor="middle">${v}</text></svg>`;
  }
  function animar(r) {
    if (!r || !noMapa()) return;
    if (!caixa) { caixa = document.createElement('div'); caixa.id = 'dados'; caixa.setAttribute('aria-live', 'polite'); caixa.addEventListener('click', fecharDados); document.body.appendChild(caixa); }
    const w = document.querySelector('.mp-wrap')?.getBoundingClientRect();
    const box = w && w.width > 560 ? { left: Math.max(0, w.left), top: Math.max(0, w.top), width: Math.min(w.width, innerWidth), height: Math.min(w.height, innerHeight - Math.max(0, w.top)) } : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    Object.assign(caixa.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' });
    if (!caixa.classList.contains('on')) { caixa.innerHTML = '<div class="dd-mesa"></div>'; caixa.classList.add('on'); caixa.classList.remove('saindo'); }
    const mesa = caixa.firstChild;
    while (mesa.children.length >= 6) mesa.firstChild.remove();
    const c = ctx.charById(r.character_id), d = r.detail || {};
    const dados = d.dados?.length ? d.dados : [r.total];
    const dano = d.tipo === 'dano', ataque = d.tipo === 'ataque';
    const pic = c ? ctx.picChar(c) : r.img, quem = c?.data?.nome || r.nome || 'Alguém';
    let fi = dados.indexOf(d.fica); if (d.vazia) fi = dados.indexOf(Math.min(...dados));
    const f = ataque ? (d.ruim ? 'dano ataque' : 'f2 ataque') : dano ? 'dano' : d.dif ? (d.marcante ? 'f3' : d.passou ? 'f2' : 'f0') : 'f' + faixaDe(r.total);
    const card = document.createElement('div');
    card.className = `dd-card ${f}`;
    card.innerHTML = `<div class="dd-quem">${pic ? `<img src="${esc(pic)}" alt="">` : ''}<div><b>${esc(quem)}</b><span>${esc(r.label)}</span></div></div>
      <div class="dd-dados">${dados.map((x, i) => `<span class="dd-d ${dano ? 'cubo' : ''} ${!dano && i === fi ? 'fica' : ''} ${!dano && x === 20 ? 'vinte' : ''}" style="--i:${i};--rx:${(Math.random() * 2 - 1).toFixed(2)}" data-v="${x}">${dano ? `<b>?</b>` : dieSvg('?')}</span>`).join('')}</div>
      <div class="dd-total"><strong>${r.total}</strong><small>${ataque ? esc(d.resultado || '') : dano ? 'de dano' : d.dif ? `contra ${d.dif}: ${d.passou ? 'passou' : /Pavor/.test(r.label) ? 'falhou, +1 Pavor' : 'falhou'}` : `${d.vazia ? 'mão vazia: ficou o pior' : dados.length > 1 ? 'ficou o maior' : ''}${d.bonus ? ` · ${d.fica} + ${d.bonus}` : ''}`}</small>${d.marcante ? '<em>Saiu um 20!</em>' : d.desastre ? '<em>Tudo 1</em>' : ''}</div>`;
    mesa.appendChild(card);
    mesa.classList.toggle('muitos', mesa.children.length > 2);
    const ds = [...card.querySelectorAll('.dd-d')], max = dano ? 6 : 20;
    const t0 = performance.now(), dur = 900;
    const tick = () => {
      const t = performance.now() - t0; let ok = 0;
      ds.forEach((el, i) => {
        const fim = dur + i * 110, alvo = el.querySelector('text') || el.querySelector('b');
        if (t >= fim) { if (!el.classList.contains('pousou')) { alvo.textContent = el.dataset.v; el.classList.add('pousou'); } ok++; }
        else if (Math.floor(t / 55) !== +el.dataset.q) { el.dataset.q = Math.floor(t / 55); alvo.textContent = 1 + Math.floor(Math.random() * max); }
      });
      if (ok < ds.length) requestAnimationFrame(tick); else { card.classList.add('pronto'); if (!dano && !ataque && !card.dataset.somou) { card.dataset.somou = 1; const k = d.vazia ? Math.min(...dados) : d.fica ?? Math.max(...dados); if (k === 20) tocarSom('vinte'); else if (k === 1) tocarSom('um'); } if (!dano && !ataque && dados.includes(20) && !card.dataset.vinte) { card.dataset.vinte = 1; efeito({ tipo: 'vinte', nome: quem }); } }
    };
    requestAnimationFrame(tick);
    som(ds.length);
    clearTimeout(some); some = setTimeout(fecharDados, dur + ds.length * 110 + 3800);
  }
  function fecharDados() {
    if (!caixa?.classList.contains('on')) return;
    caixa.classList.add('saindo'); clearTimeout(some);
    setTimeout(() => { caixa.classList.remove('on', 'saindo'); caixa.innerHTML = ''; }, 380);
  }
  const sons = {};
  function tocarSom(q) {
    try { if (!navigator.userActivation?.hasBeenActive) return; const a = (sons[q] ||= new Audio(`som/${q}.mp3?v=1`)); a.currentTime = 0; a.volume = 0.8; a.play().catch(() => {}); } catch { /* sem som, tudo bem */ }
  }
  let ac = null;
  function som(n) {
    try {
      if (!navigator.userActivation?.hasBeenActive) return;
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const buf = ac.createBuffer(1, ac.sampleRate * 0.05, ac.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 3);
      const batidas = 5 + n * 2;
      for (let k = 0; k < batidas; k++) {
        const t = ac.currentTime + k * (0.05 + Math.random() * 0.07) * (1 + k / batidas);
        const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
        src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 1800 + Math.random() * 2200; bp.Q.value = 3;
        g.gain.value = 0.32 * (1 - k / batidas);
        src.connect(bp).connect(g).connect(ac.destination); src.start(t);
      }
    } catch { /* sem som, tudo bem */ }
  }

  // ---------- efeitos na tela: dano, brecha, Assombro aparecendo, um 20 ----------
  let fxBox = null;
  function fx() { if (!fxBox) { fxBox = document.createElement('div'); fxBox.id = 'efeitos'; fxBox.setAttribute('aria-live', 'polite'); document.body.appendChild(fxBox); } return fxBox; }
  function solto(html, cls, ms) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; fx().appendChild(d); setTimeout(() => d.remove(), ms); }
  function tremer(forca) { const a = document.getElementById('app'); a.classList.remove('fx-treme', 'fx-treme2'); void a.offsetWidth; a.classList.add(forca > 1 ? 'fx-treme2' : 'fx-treme'); setTimeout(() => a.classList.remove('fx-treme', 'fx-treme2'), 650); }
  function efeito(e) {
    if (!S.me || !e) return;
    if (!isGM() && S.mesa?.presencial && ctx.route().name !== 'tv' && !(e.tipo === 'dano' && meuChar()?.id === e.cid)) return; // na presencial, as aparições ficam na TV

    if (e.tipo === 'dano' || e.tipo === 'brecha') fecharDados();
    if (e.tipo === 'dano') {
      const meu = !isGM() && meuChar()?.id === e.cid;
      tremer(meu ? 2 : 1);
      solto('', `fx-flash ${meu ? 'forte' : ''}`, 1100);
      solto(`<b>−${e.valor}</b><span>${meu ? 'Você perdeu Sangue' : esc(e.nome) + ' perdeu Sangue'}</span>`, 'fx-num', 1900);
    } else if (e.tipo === 'brecha') {
      tremer(2); solto('', 'fx-flash forte', 1300);
      solto('<span>A linha rompeu</span>', 'fx-faixa brecha', 2600);
    } else if (e.tipo === 'assombro') {
      solto(`${e.img ? `<i style="background-image:url('${esc(e.img)}')"></i>` : ''}<span>${e.nome ? esc(e.nome) : 'Alguma coisa saiu do escuro'}</span>`, 'fx-ass', 2600);
    } else if (e.tipo === 'forma') {
      tremer(1); solto('', 'fx-flash forte', 1400);
      solto(`<i style="background-image:url('${esc(e.img)}')"></i><span>${e.nome ? esc(e.nome) + ', de verdade' : 'O disfarce rasga'}</span>`, 'fx-ass fx-forma', 3600);
    } else if (e.tipo === 'retrato') {
      mostrarRetrato(e);
    } else if (e.tipo === 'vinte') {
      solto(`<span>${esc(e.nome)} tirou um 20</span>`, 'fx-faixa vinte', 2400);
    }
  }
  // a imagem grande de um NPC ou Assombro; toque em qualquer lugar para fechar
  function mostrarRetrato(e) {
    document.querySelector('.retrato')?.remove();
    const r = document.createElement('div'); r.className = 'retrato'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', e.nome || 'Imagem');
    r.innerHTML = `<figure>${e.texto ? `<blockquote class="rt-papel">"${esc(e.texto)}"</blockquote>` : e.svg === 'roda' ? RODA_SVG : `<img src="${esc(e.img)}" alt="" onerror="this.onerror=null;this.src='${esc(e.peq || '')}'">`}<figcaption><b>${e.nome ? esc(e.nome) : '??'}</b>${e.sub ? `<span>${esc(e.sub)}</span>` : ''}<small>Toque para fechar</small></figcaption></figure>`;
    const fechar = () => { r.remove(); document.removeEventListener('keydown', tecla); };
    const tecla = (ev) => { if (ev.key === 'Escape') fechar(); };
    r.addEventListener('click', fechar); document.addEventListener('keydown', tecla);
    document.body.appendChild(r);
    if (['tv', 'projetor'].includes(ctx.route().name)) setTimeout(fechar, 10000);
  }
  // o estado do próprio personagem pinta a borda da tela do jogador
  function estadoProprio() {
    const app = document.getElementById('app'); if (!app) return;
    const c = !isGM() && meuChar(); const t = c && S.noite?.grupo?.[c.id];
    const b = c && R.barras(c.data);
    app.classList.toggle('fx-ferido', !!(t && t.sangue > 0 && t.sangue <= b.sangue / 2));
    app.classList.toggle('fx-caido', !!(t && t.sangue <= 0));
    app.classList.toggle('fx-panico', !!(t && t.prumo <= 0));
    const p = Math.min(3, t?.pavor || 0); app.style.setProperty('--pavor', p); app.classList.toggle('fx-pavor', p > 0);
  }

  // ---------- o vídeo de abertura ----------
  let video = null, preVideo = null;
  // o vídeo inteiro é baixado antes, para tocar sem travar; quem abre o app já começa a baixar
  const vids = {}; // qual -> { url, baixando, progresso }
  const qualDe = (q) => (VIDEOS[q] ? q : 'abertura');
  function baixarVideo(q = 'abertura') {
    q = qualDe(q); const d = vids[q] ||= { url: null, baixando: null, progresso: 0 };
    d.baixando ||= (async () => {
      try {
        const r = await fetch(VIDEOS[q].src, { cache: 'force-cache' });
        const total = +r.headers.get('content-length') || 0, partes = [];
        const leitor = r.body.getReader(); let n = 0;
        for (;;) { const { done, value } = await leitor.read(); if (done) break; partes.push(value); n += value.length; if (total) { d.progresso = n / total; mostrarProgresso(q); } }
        d.url = URL.createObjectURL(new Blob(partes, { type: 'video/mp4' }));
      } catch { d.url = VIDEOS[q].src; }
      d.progresso = 1; mostrarProgresso(q);
      return d.url;
    })();
    return d.baixando;
  }
  function mostrarProgresso(q) { if (video?.dataset.qual !== q) return; const b = video.querySelector('.vd-carrega i'); if (b) b.style.width = Math.round(vids[q].progresso * 100) + '%'; }
  // baixa a abertura primeiro, depois os vídeos da noite
  // na mesa presencial (mestre, projetor, TV) o vídeo toca direto do site, sem baixar antes: várias janelas no mesmo computador travavam
  const semBaixar = () => ['mestre', 'projetor', 'tv'].includes(ctx.route().name);
  const preCarregarVideo = () => semBaixar() ? null : setTimeout(() => baixarVideo('abertura2').then(() => baixarVideo('noite')).then(() => baixarVideo('fenda')).then(() => baixarVideo('celeste')).then(() => baixarVideo('rasgados')), 1500);
  // o vídeo toca para todos, por cima do mapa (não em tela cheia)
  async function tocarVideo(qual) {
    if (!isGM()) return;
    // na sessão presencial o vídeo vai só para a TV (e fica na tela do mestre); online, para todos
    const v = { id: uuid(), em: Date.now(), acao: 'tocar', qual: qualDe(qual), ...(presencial() ? { onde: 'tv' } : {}) };
    S.video = v;
    const { error } = await sb.from('breu_state').upsert({ key: 'video', value: v, updated_at: new Date().toISOString() });
    if (error) toast('Não consegui mandar o vídeo para os jogadores.');
    abrirVideo(v);
  }
  function onVideo(v) {
    S.video = v;
    const naTV = ctx.route().name === 'tv';
    if (!v || (v.onde === 'tv' && !naTV) || (isGM() && ctx.route().name !== 'projetor')) return;
    if (v.acao === 'tocar' && S.videoVisto !== v.id) { // só chega pelo tempo real: não compara relógios (o do celular pode estar adiantado ou atrasado)
      S.videoVisto = v.id;
      if (!noMapa() && !naTV) { ctx.go('mapa'); setTimeout(() => abrirVideo(v), 700); } else abrirVideo(v);
    } else if (v.acao === 'parar' && video) fimVideo(v);
  }
  // a caixa do vídeo fica exatamente em cima da área do mapa
  function encaixarVideo() {
    if (!video) return;
    if (ctx.route().name === 'tv') return; // na TV o vídeo ocupa a tela inteira (CSS)
    const w = document.querySelector('.mp-wrap')?.getBoundingClientRect();
    const r = w && w.width > 200 && w.height > 150 ? { left: w.left, top: Math.max(0, w.top), width: w.width, height: Math.min(w.height, innerHeight - Math.max(0, w.top)) }
      : { left: Math.max(12, (innerWidth - 900) / 2), top: 80, width: Math.min(900, innerWidth - 24), height: Math.min(506, (Math.min(900, innerWidth - 24)) * 9 / 16) };
    Object.assign(video.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  }
  function abrirVideo(v) {
    S.videoVisto = v.id;
    fecharVideo();
    const q = qualDe(v.qual), d = vids[q] || { url: null, progresso: 0 };
    video = document.createElement('div'); video.className = 'vd'; video.dataset.qual = q; video.setAttribute('role', 'dialog'); video.setAttribute('aria-label', VIDEOS[q].nome);
    video.innerHTML = `<video playsinline preload="auto"></video>
      <div class="vd-carrega" ${d.url ? 'hidden' : ''}><span>Carregando ${VIDEOS[q].nome}…</span><b><i style="width:${Math.round(d.progresso * 100)}%"></i></b></div>
      <button class="vd-som" hidden>Toque para ligar o som</button>
      <div class="vd-ui">${isGM() ? `<button class="btn sm" data-vd="pular">${VIDEOS[q].fim}</button>` : ''}</div>`;
    document.body.appendChild(video);
    encaixarVideo(); clearInterval(abrirVideo.t); abrirVideo.t = setInterval(encaixarVideo, 400);
    const el = video.querySelector('video'), somB = video.querySelector('.vd-som');
    document.body.classList.add('vendo-video');
    const caixa = video;
    const comecar = (url) => {
      if (video !== caixa) return;
      caixa.querySelector('.vd-carrega').hidden = true;
      el.src = url;
      // na mesa presencial a tela do mestre toca muda: o som sai só na TV (no mesmo computador, sairia dobrado)
      if (ctx.route().name === 'mestre') el.muted = true;
      // quem chegou atrasado (mais de 8 s) pula para onde os outros estão
      const atraso = (Date.now() - v.em) / 1000;
      if (atraso > 8 && atraso < (q === 'abertura' ? 70 : 12)) el.addEventListener('loadedmetadata', () => { el.currentTime = atraso; }, { once: true });
      el.play().catch(() => { el.muted = true; el.play().catch(() => {}); if (ctx.route().name !== 'mestre') somB.hidden = false; });
    };
    if (semBaixar() && !d.url) { el.preload = 'auto'; comecar(VIDEOS[q].src); } else baixarVideo(q).then(comecar);
    somB.addEventListener('click', () => { el.muted = false; somB.hidden = true; el.play(); });
    el.addEventListener('ended', () => fimVideo(v));
    video.querySelector('[data-vd="pular"]')?.addEventListener('click', async () => {
      await sb.from('breu_state').upsert({ key: 'video', value: { ...v, acao: 'parar' }, updated_at: new Date().toISOString() });
      fimVideo(v);
    });
  }
  function fecharVideo() { clearInterval(abrirVideo.t); document.body.classList.remove('vendo-video'); if (video) { video.querySelector('video')?.pause(); video.remove(); video = null; } }
  async function fimVideo(v) {
    fecharVideo();
    if (qualDe(v?.qual) !== 'abertura') { if (isGM()) repintar(); return; }
    if (isGM()) {
      const c = await A.garantirCena('estrada');
      if (c) await A.mostrarCena(c.id);
      if (G.estado().aqui === 'inicio') G.ir('corrida');
      repintar();
    } else if (!noMapa() && ctx.route().name !== 'tv') ctx.go('mapa');
  }

  // ---------- eventos ----------
  async function click(e) {
    const jt = e.target.closest('[data-jm]');
    if (jt) { U.jm = jt.dataset.jm; ctx.rerender(); window.scrollTo(0, 0); return true; }
    if (isGM() && document.querySelector('.prancha') && await prClick(e)) return true;
    if (e.target.closest('[data-som],[data-som-ef]') && ctx.som?.()) { await ctx.som().click(e); return true; }
    const g = e.target.closest('[data-g]');
    if (g && isGM()) { await G.click(e); return true; }
    const t = e.target.closest('[data-ms],[data-dk]'); if (!t) return false;
    e.preventDefault();
    const a = t.dataset.ms || t.dataset.dk, v = t.dataset.v;
    if (t.dataset.ms) {
      if (a === 'mapg') { U.mapG = !U.mapG; const m = document.querySelector('.mesa.pres, .prancha'); m?.classList.toggle('mapg', U.mapG); t.textContent = U.mapG ? (m?.classList.contains('prancha') ? '↙ Diminuir o mapa' : '↙ Diminuir') : (m?.classList.contains('prancha') ? '⤢ Mapa grande' : '⤢ Aumentar'); window.dispatchEvent(new Event('resize')); return true; }
      if (a === 'add') { U.add = !U.add; const box = document.querySelector('[data-ms-add]'); if (box) box.hidden = !U.add; t.classList.toggle('on', U.add); return true; }
      if (a === 'livre') { U.livre = true; pintarPainel(); return true; }
      if (a === 'aba') { U.aba = v; if (v === 'rolagens') U.novas = 0; pintarPainel(); return true; }
      if (a === 'video') { tocarVideo(v || (['noite', 'aurora'].includes(G.estado().aqui) ? 'abertura2' : 'abertura')); return true; }
      if (a === 'fase') { t.disabled = true; await virar(); return true; }
      if (a === 'ausente' || a === 'chegou') {
        const id = t.dataset.v, l = new Set(S.mesa?.ausentes || []);
        a === 'ausente' ? l.add(id) : l.delete(id);
        S.mesa = { ...(S.mesa || {}), ausentes: [...l] };
        await sb.from('breu_state').upsert({ key: 'mesa', value: S.mesa, updated_at: new Date().toISOString() });
        if (a === 'ausente') await sb.from('breu_tokens').delete().eq('kind', 'pc').eq('character_id', id);
        if (a === 'chegou') { await A.porGrupo(); toast(`${ctx.charById(id)?.data.nome || 'O personagem'} entrou na mesa.`); }
        pintarPainel(); repintar(); return true;
      }
      if (a === 'ini') { await rolarIniciativa(); return true; }
      if (a === 'vez' || a === 'vezde') {
        const o = S.noite?.ordem; if (!o?.lista?.length) return true;
        let nova = a === 'vezde' ? +t.dataset.v : o.vez + 1, volta = false;
        if (nova >= o.lista.length) { nova = 0; volta = true; }
        ctx.mexerNoite((n) => { n.ordem.vez = nova; });
        if (volta) await A.novaRodada?.();
        vezMudou(); pintarPainel(); return true;
      }
      if (a === 'vant') { const v = { ...(S.mesa?.vant || {}) }; v[t.dataset.v] = (v[t.dataset.v] || 0) + 1; await salvaMesa({ vant: v }); toast(`${ctx.charById(t.dataset.v)?.data.nome || 'Ele'} ganhou uma vantagem (+3 num teste que escolher).`); return true; }
      if (a === 'tiravant') { const v = { ...(S.mesa?.vant || {}) }; v[t.dataset.v] = Math.max(0, (v[t.dataset.v] || 0) - 1); await salvaMesa({ vant: v }); toast(`${ctx.charById(t.dataset.v)?.data.nome || 'Ele'}: uma vantagem a menos (agora ${v[t.dataset.v]}).`); return true; }
      if (a === 'tiraef') { ctx.mexerNoite((n) => { const e = (n.efeitos || []).find((x) => x.id === t.dataset.v); if (e?.circ) n.circulo = Math.max(0, (n.circulo ?? 14) - e.circ); n.efeitos = (n.efeitos || []).filter((x) => x.id !== t.dataset.v); }); return true; }
      if (a === 'aceso') { U.aceso = t.dataset.v === '1'; pintarPainel(); return true; }
      if (a === 'pausa') {
        if (t.dataset.v === '0') { await salvaMesa({ pausa: null }); toast('Mesa destravada: os jogadores já podem mexer.'); return true; }
        const d = document.querySelector('[data-ms-pausa-data]')?.value; if (!d) { toast('Escolha o dia da próxima sessão.'); return true; }
        await salvaMesa({ pausa: { ate: d + 'T00:00:00-03:00' } }); toast('Mesa travada até ' + dataPausa() + '.'); return true;
      }
      if (a === 'circ') { ctx.garantirNoite(); const f = S.noite.circulo ?? 14, v = +t.dataset.v; S.noite.circulo = v === 0 ? 0 : Math.max(0, f + v); ctx.logNoite(v === 0 ? 'O círculo abriu uma brecha.' : `Força do círculo: ${S.noite.circulo}.`); await ctx.salvarNoite(); pintarPainel(); return true; }
      if (a === 'tela-preta') { await A.esconderCena(); pintarTopo(); toast('Os jogadores estão sem cena.'); return true; }
    }
    if (a === 'abrir') { U.dk = !U.dk; pintarDock(); return true; }
    if (a === 'fechar') { U.dk = false; pintarDock(); return true; }
    if (a === 'disco') { U.disco ||= [0, 0, 0]; const i = +t.dataset.i; U.disco[i] = (U.disco[i] + 1) % 5; pintarDock(); return true; }
    if (a === 'cadeado') { const c = meuChar(); if (!c) return true; t.disabled = true; const cod = [...(U.disco || [0, 0, 0])]; await ctx.registrar(c, `Girou o cadeado: ${cod.map((x) => SIMB_CAD[x][0]).join(', ')}`, { total: 0 }, { tipo: 'cadeado', cod }); document.querySelector('.cad-dks')?.classList.add('tremeu'); return true; }
    if (a === 'trocar') { S.atual = t.dataset.v; try { localStorage.setItem('breu-atual', S.atual); } catch {} U.dk = false; pintarDock(); MAPA.redraw(); estadoProprio(); toast('Agora você joga como ' + (ctx.charById(S.atual)?.data.nome || '') + '.'); return true; }
    if (a === 'rolar' && ALVO_K[t.dataset.k]) { const c = meuChar(); if (!c) return true; await acaoComAlvo(c, t.dataset.k, t.dataset.per, t.dataset.rot); return true; }
    if (a === 'vant') { U.vant = !U.vant; pintarDock(); return true; }
    if (a === 'rolar') { const c = meuChar(); if (!c) return true; t.disabled = true; if (t.dataset.rot) contar(`vai ${t.dataset.rot.toLowerCase()}`); await rolarComo(c, t.dataset.per, t.dataset.ped || null, t.dataset.rot || null); return true; }
    if (a === 'pegar') { const c = meuChar(); if (!c) return true; const arma = R.ARSENAL.find((x) => x.k === t.dataset.v); if (!arma || S.chars.some((o) => o.id !== c.id && o.data.armaMarcada === arma.k)) { toast('Alguém já pegou essa.'); pintarDock(); return true; } c.data.armaMarcada = arma.k; if (arma.mun) c.data.municao = arma.mun; else delete c.data.municao; await ctx.salvarChar(c); toast(`${arma.n} agora é sua.`); pintarDock(); return true; }
    if (a === 'soltar') { const c = meuChar(); if (!c) return true; delete c.data.armaMarcada; delete c.data.municao; await ctx.salvarChar(c); pintarDock(); return true; }
    if (a === 'dano') { const c = meuChar(), arma = R.armaDe(c?.data); if (arma?.dano) await danoCom(c, arma, false, null); return true; }
    if (a === 'atacar') { const c = meuChar(); if (!c) return true; t.disabled = true; contar('está escolhendo em quem atacar'); await atacarCom(c); return true; }
    if (a === 'tocar') { const c = meuChar(), arma = R.armaDe(c?.data); if (!arma) return true; t.disabled = true; const tq = TOQUE[arma.k] || []; await rolarComo(c, 'Canto', null, `Tocar: ${arma.n}`, { detail: { acao: 'tocar', toque: arma.k }, rotuloDe: (r, l) => { const f = tq.find(([m]) => r.total >= m); return f ? `${l} (${r.total}): ${f[1]}` : l; } }); return true; }
    if (a === 'recolher') { const c = meuChar(), arma = R.armaDe(c?.data); if (!arma?.mun) return true; c.data.municao = arma.mun; await ctx.salvarChar(c); toast(arma.k === 'arco' ? 'As flechas voltaram para a aljava.' : 'As pedras voltaram para a bolsa.'); pintarDock(); return true; }
    if (a === 'ler') { const c = meuChar(), arma = R.ARSENAL.find((x) => x.k === t.dataset.v); if (!c || !arma) return true; t.disabled = true; const r = await rolarComo(c, AR.periciaLer(c.data), null, `Ler o risco: ${arma.n}`, { dif: 10, manter: true }); if (!r) return true; if (r.passou) c.data.leu = [...(c.data.leu || []), arma.k]; else c.data.leuNao = [...(c.data.leuNao || []), arma.k]; await ctx.salvarChar(c); toast(r.passou ? `É ${arma.ess}.` : 'O risco não diz nada para você.'); pintarDock(); return true; }
    if (a === 'foto-arsenal') { mostrarRetrato({ img: 'img/prova/arsenal.webp', nome: 'O arsenal de Antero', sub: 'Dez peças, cada uma com o seu risco' }); return true; }
    return true;
  }
  async function onChange(t) {
    if (t.matches('[data-calc-vant]')) { U.calc = { ...(U.calc || {}), vant: t.checked }; const pv = document.querySelector('[data-calc-previa]'); if (pv) pv.innerHTML = calcPrevia(); return true; }
    if (t.matches('[data-calc-alvoa]')) { U.calc = { ...(U.calc || {}), alvoA: t.value }; const pv = document.querySelector('[data-calc-previa]'); if (pv) pv.innerHTML = calcPrevia(); return true; }
    if (t.matches('[data-calc-ferr]')) { U.calc = { ...(U.calc || {}), ferr: t.value }; const pv = document.querySelector('[data-calc-previa]'); if (pv) pv.innerHTML = calcPrevia(); return true; }
    if (t.matches('[data-calc-alvo]')) { U.calc = { ...(U.calc || {}), alvo: t.value }; const pv = document.querySelector('[data-calc-previa]'); if (pv) pv.innerHTML = calcPrevia(); return true; }
    if (t.matches('[data-calc-per]')) { const v = t.value; U.calc = { ...(U.calc || {}), danoPara: null, ped: v.startsWith('ped:') ? v.slice(4) : null, per: v.startsWith('ped:') ? (S.pedidos || []).find((p) => p.id === v.slice(4))?.per || 'Firmeza' : v }; pintarCalc(); return true; }
    if (t.matches('[data-som-vol]') && ctx.som?.()) { ctx.som().change({ target: t }); return true; }
    if (G.change(t)) return true;
    if (t.matches('[data-proj],[data-proj-lugar]')) { const p = ctx.pres?.()?.ajustar(t); if (p) await salvaMesa(p); return true; }
    if (t.matches('[data-ms-dono]')) {
      const c = ctx.charById(t.dataset.msDono), novo = t.value; if (!c || !novo || novo === c.owner) return true;
      const quem = (S.members || []).find((m) => m.user_id === novo)?.display_name || 'outra conta';
      t.disabled = true;
      const r1 = await sb.from('breu_characters').update({ owner: novo }).eq('id', c.id);
      const r2 = await sb.from('breu_tokens').update({ owner: novo }).eq('character_id', c.id);
      t.disabled = false;
      if (r1.error || r2.error) { toast('Não consegui trocar quem joga. Confira a internet.'); return true; }
      c.owner = novo; A.tokens().forEach((x) => { if (x.character_id === c.id) x.owner = novo; });
      toast(`${c.data.nome} agora é jogado por ${quem}. Na tela dessa pessoa aparece a troca de personagem. Para desfazer, escolha de novo.`);
      pintarPainel(); MAPA.redraw(); return true;
    }
    if (t.matches('[data-ms-forca]')) {
      const r = Math.max(0, +t.value || 0); if (!t.value) return true;
      const acende = U.aceso && r >= 10, semCal = !S.guia?.rec?.cal;
      const forca = Math.max(0, Math.min(45, (acende ? r : Math.floor(r / 2)) - (semCal ? 2 : 0)));
      ctx.garantirNoite(); S.noite.circulo = forca;
      const como = acende ? 'aceso' : U.aceso ? 'não acendeu, a Brasa se perdeu' : 'apagado, metade';
      ctx.logNoite(`Trecho consertado: Traços ${r} (${como}${semCal ? ', sem cal −2' : ''}) = força ${forca}.`);
      await ctx.salvarNoite(); G.marcar('trecho', r < 10 ? 'aberto' : r >= 20 ? 'forte' : 'fino'); MAPA.redraw(); pintarPainel();
      toast(r < 10 ? `Traços ${r}: a linha não pega.` : `Força do círculo: ${forca} (${como}).`); return true;
    }
    if (t.dataset.msEst) { ctx.garantirNoite(); S.noite.retrato = { ...(S.noite.retrato || {}), [t.dataset.msEst]: t.value }; await ctx.salvarNoite(); pintarPainel(); MAPA.redraw(); return true; }
    return false;
  }
  async function onSubmit(f) {
    if (f.dataset.msForm !== 'pedir') return false;
    const per = f.per.value, quem = f.quem.value;
    const nome = quem ? ctx.charById(quem)?.data.nome : '';
    U.livre = false;
    await pedir({ label: per + (nome ? ` (${nome})` : ''), per, quem: quem ? [quem] : [] });
    return true;
  }
  // o Pavor da virada: quem falha ganha 1 Pavor, anotado pelo app do mestre
  function aplicarPavor(r) {
    const p = (S.pedidos || []).find((x) => x.id === r.detail?.pedido); if (!p?.pavor || r.detail?.passou !== false) return;
    ctx.garantirNoite(); const n = S.noite; n.pavorVisto ||= [];
    if (n.pavorVisto.includes(r.id)) return;
    n.pavorVisto.push(r.id); n.pavorVisto = n.pavorVisto.slice(-60);
    const c = ctx.charById(r.character_id); if (!c) return;
    const t = ctx.trackerDe(c); t.pavor = Math.min(9, (t.pavor || 0) + 1);
    ctx.logNoite(`${c.data.nome} falhou no Pavor (${r.total}) e ganhou 1 Pavor.`);
    ctx.salvarNoite();
  }
  async function pedirPavor(fase, dif) { await pedir({ label: `O Pavor: ${fase}`, per: 'Firmeza', dif, pavor: true, quem: [] }); }
  async function salvaMesa(patch) { S.mesa = { ...(S.mesa || {}), ...patch }; await sb.from('breu_state').upsert({ key: 'mesa', value: S.mesa, updated_at: new Date().toISOString() }); repintar(); }
  // o cadeado do alçapão: o jogador gira, o app do mestre confere
  const CADEADO_CERTO = '1,2,1';
  const FALAS_CADEADO = ['Clac. O ferro estala alto na sala quieta. Do canto, a bordadeira levanta os olhos da costura. Volta a costurar.', 'Clac. A bordadeira para a agulha no meio do ponto. O moço dos baldes vira a cabeça para vocês.', 'Clac. A bordadeira sorri, sem levantar: "Achou alguma coisa, meu bem?" O moço já está de pé.', 'Clac. A bordadeira se levanta e vem devagar na direção do tablado, oferecendo chá.'];
  async function avaliarCadeado(r) {
    const k = S.mesa?.cadeado || {}; if (k.aberto || (k.vistas || []).includes(r.id)) return;
    const vistas = [...(k.vistas || []).slice(-20), r.id];
    if ((r.detail.cod || []).join(',') === CADEADO_CERTO) {
      await salvaMesa({ cadeado: { ...k, vistas, aberto: true, on: false }, arsenal: true });
      A.efeitoTodos({ tipo: 'retrato', ...PROVAS.arsenal, sub: 'O cadeado cede. Embaixo da tábua, embrulhado em couro: o arsenal de Antero e o caderno de armadilhas.' });
      toast('O cadeado abriu. O arsenal apareceu no celular de todos.');
    } else {
      const erros = (k.erros || 0) + 1, ultima = FALAS_CADEADO[Math.min(erros, FALAS_CADEADO.length) - 1];
      await salvaMesa({ cadeado: { ...k, vistas, erros, ultima } });
      toast(`Erro ${erros} no cadeado. Leia: ${ultima}${erros === 3 ? ' (Ela agora sabe do esconderijo: na Hora Morta, leva o caderno.)' : ''}`);
    }
  }
  async function aplicarGolpe(r) {
    const x = await A.ferirAssombro?.(r.detail.alvo, r.total, r.id);
    if (!x) { if (!A.tokens().some((t) => t.id === r.detail.alvo)) toast(`${r.label}: ${r.total}. Tire o Sangue do bicho à mão (ele está em outra cena).`); return; }
    const meio = x.max && x.sangue > 0 && x.sangue <= x.max / 2 && x.antes > x.max / 2;
    const poupa = C.fichaDe(x.t)?.poupa;
    toast(`${x.t.nome}: −${x.dano ?? r.total} de Sangue (${x.sangue}${x.max ? '/' + x.max : ''}).${x.couro ? ` A pele costurada segurou ${r.total - x.dano}.` : ''}${x.sangue === 0 ? ' Caiu.' : meio && !poupa ? ' Ferido pela metade: ele foge para a fenda.' : ''}`);
    pintarPainel();
  }
  function onRoll(r) {
    if (isGM() && r.detail?.tipo === 'dano' && r.detail?.alvo) aplicarGolpe(r);
    if (isGM() && r.detail?.tipo === 'cadeado') avaliarCadeado(r);
    if (isGM() && r.detail?.acao) { aplicarAcao(r); if (r.detail.toque) aplicarToque(r); }
    if (isGM() && r.character_id && (r.detail?.tipo === 'teste' || r.detail?.tipo === 'dano')) gastarEfeitos(r);
    if (isGM() && r.detail?.vantagem) gastarVantagem(r);
    if (isGM() && r.detail?.pedido) entrarNaOrdem(r);
    if (isGM() && r.character_id && r.detail?.tipo === 'teste') { const c = ctx.charById(r.character_id); if (c) onEscolhe({ quem: c.data.nome, txt: `rolou ${r.label}: ${r.total}${r.detail.passou === false ? ' (não deu)' : r.detail.passou ? ' (deu certo)' : ''}` }); }
    if (isGM()) { aplicarPavor(r); if (U.aba !== 'rolagens') U.novas++; pintarPainel(); if (r.detail?.pedido) pintarGuia(); }
    pintarDock();
    animar(r);
  }
  function onPedido(v) { const antes = new Set((S.pedidos || []).map((x) => x.id)); S.pedidos = v?.lista || (v?.id ? [v] : []); repintar(); if (!isGM() && noMapa() && pedidosPara(meuChar()).some((x) => !antes.has(x.id))) toast('O mestre pediu uma rolagem.'); }
  function onGuia(v) { S.guia = v; MAPA.redraw?.(); if (JSON.stringify(v) === JSON.stringify(G.estado())) return; G.setEstado(v); if (noMapa()) { pintarGuia(); pintarPainel(); } }
  function onNoite() { repintar(); }

  return { riscar, viewJogM, jmTela, onEscolhe, efeito, baixarVideo: preCarregarVideo, animar, pedirPavor, viewGM, viewJogador, jogDesktop, desktop, mount, dockWrap, pintarDock, repintar, click, onChange, onSubmit, onRoll, onPedido, onGuia, onVideo, onNoite, pintarTopo, pintarPainel };
}
