// Mapa compartilhado da mesa: cena, peças, escuro, círculos e movimento limitado por rodada.
// Posições são guardadas de 0 a 1 (fração da largura e da altura da imagem).
import * as M from './mestre-dados.js?v=3';
import * as C from './combate.js?v=4';
import { ASS_TEXTO, JOGADAS, JOGADA_BASE, FAMILIA, RASGADOS } from './ass-texto.js?v=6';
import * as R from './regras.js?v=13';
import * as RS from './riscar.js?v=4';
import { criarCenaViva, CENAS_VIVAS, ASPECTO_VIVO, horaDaNoite } from './cenas-vivas.js?v=23';

const HORAS = [['', 'Seguir a noite'], [0.06, 'Tarde'], [0.2, 'Entardecer'], [0.34, 'Crepúsculo'], [0.52, 'Breu'], [0.7, 'Hora Morta'], [0.86, 'Antes da aurora'], [0.95, 'Aurora']];
const VENTOS = [[0.15, 'Vento calmo'], [0.45, 'Vento médio'], [0.85, 'Vento forte']];

// o elenco da one-shot: quem tem retrato entra no mapa com ele
const ELENCO = [['Celeste', 'celeste'], ['Zeca', 'zeca'], ['Brás', 'bras'], ['Rosário', 'rosario'], ['Bento', 'bento'], ['Dona Lindalva', 'lindalva'], ['Dona Zuleide', 'zuleide'], ['Seu Orlando', 'orlando'], ['Joana', 'joana'], ['Dona Firmina', 'firmina']];
// onde cada pessoa da vila fica: entram sozinhas na primeira vez que a cena vai ao ar.
// Quem tem 1 no fim entra escondido: ainda não foi apresentado na chegada.
const NPC_LUGAR = {
  'viva:vila': [['Dona Lindalva', 0.483, 0.349], ['Rosário', 0.457, 0.357], ['Celeste', 0.624, 0.385], ['Dona Zuleide', 0.6, 0.355, 1], ['Zeca', 0.742, 0.401], ['Bento', 0.71, 0.421], ['Brás', 0.463, 0.56], ['Seu Orlando', 0.355, 0.512, 1], ['Joana', 0.364, 0.611, 1], ['Dona Firmina', 0.67, 0.707, 1]],
  'viva:velorio': [['Dona Lindalva', 0.25, 0.38], ['Rosário', 0.42, 0.63]],
  'viva:zuleide': [['Dona Zuleide', 0.36, 0.64]],
};
const semAcento = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^(dona|seu) /, '').trim();
const fotoNpc = (nome) => { const e = ELENCO.find(([n]) => semAcento(n) === semAcento(nome)); return e && !e[2] ? `img/tok/${e[1]}.webp` : null; };
// quem tem uma forma verdadeira para revelar no meio da noite
const FORMA = { celeste: 'img/tok/celeste-rasgada.webp', zeca: 'img/tok/zeca-rasgado.webp' };
// a forma só aparece quando a imagem existe de verdade
const formaOk = {};
Object.values(FORMA).forEach((src) => { const im = new Image(); im.onload = () => { formaOk[src] = true; }; im.src = src; });
const formaDe = (nome) => { const f = FORMA[semAcento(nome)]; return f && formaOk[f] ? f : null; };
// peça do personagem: recorte de rosto em fundo claro, quando existe
const TOK_PJ = ['tiao', 'flecha', 'inacio', 'damiao', 'priya', 'kaeleen'];
// bonecos de pé, em tamanho real (1 passo ≈ 1 m): altura em metros
const BON = { kaeleen: 1.97, priya: 1.55, inacio: 1.75, damiao: 1.85, flecha: 1.65, tiao: 1.75, rosario: 1.65, bras: 1.85, bento: 1.8, lindalva: 1.6, celeste: 1.65, zeca: 1.75, 'celeste-rasgada': 1.65, 'zeca-rasgado': 1.75,
  'cinza-1': 0.45, 'cinza-2': 0.95, 'cinza-3': 2.6, 'cinza-4': 3.0, 'osso-1': 1.0, 'osso-2': 1.0, 'osso-3': 2.2, 'osso-4': 2.6 };
const BON_EF = { 'cinza-1': 'tis', 'cinza-2': 'fare', 'cinza-3': 'vara', 'cinza-4': 'corc', 'osso-1': 'rola', 'osso-2': 'fare', 'osso-3': 'vara', 'osso-4': 'corc', 'celeste-rasgada': 'rasg', 'zeca-rasgado': 'rasg' };
const bonDe = (src) => { const m = /img\/(?:tok|ass|npc|pj)\/([a-z0-9-]+)\.webp$/.exec(src || ''); return m && BON[m[1]] ? m[1] : null; };
const fase = (id) => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 997; return (h % 40) / 10; };
const tokDe = (src) => { const m = /img\/pj\/([a-z]+)\.webp$/.exec(src || ''); return m && TOK_PJ.includes(m[1]) ? `img/tok/${m[1]}.webp` : src; };
const RAIOS = [{ n: 'Pequeno', r: 1 }, { n: 'Médio', r: 3 }, { n: 'Grande', r: 6 }];

export function criarMapa(ctx) {
  const { sb, S, isGM, esc, toast, picOf, picChar, charById } = ctx;
  const estCls = ctx.estCls || (() => '');
  // gente da vila e Assombros entram sem nome: os jogadores só veem ?? até o mestre revelar
  const nomeTok = (t) => { if ((t.kind !== 'npc' && t.kind !== 'assombro') || t.data?.nomeVisto) return esc(t.nome); return isGM() ? `${esc(t.nome)} <i class="nm-oc">??</i>` : '??'; };
  const uid = () => S.session?.user.id;
  const MP = { cenas: [], ativa: null, ver: null, tokens: [], tool: 'mover', brush: 3, sel: null, zoom: window.innerWidth < 700 ? 1.6 : 1, loaded: false, busy: false, live: {} };
  let bc = null; // canal de broadcast (arrasto ao vivo)
  let viva = null; // cenário vivo desenhado em código
  const vivaId = (c) => (c?.img?.startsWith('viva:') ? c.img.slice(5) : null);
  const horaCena = (c) => (c?.fog?.hora != null && c.fog.hora !== '' ? +c.fog.hora : horaDaNoite(S.noite));
  // o trecho apagado da vila acompanha o que aconteceu: consertado, fino, aberto ou com brecha
  const trechoAgora = () => (ctx.noite?.()?.circulo === 0 && (ctx.noite?.()?.fase ?? -1) >= 0 ? 'brecha' : S.guia?.trecho || '');
  const syncViva = () => { const c = cena(); if (viva && c) { viva.setHora(horaCena(c)); viva.setVento(c.fog?.vento ?? 0.45); viva.setTrecho?.(trechoAgora()); } };
  let el = null; // raiz montada
  let W = 0, H = 0;

  const cena = () => MP.cenas.find((c) => c.id === MP.ver) || null;
  const passoPx = () => (cena() ? W / cena().largura : 10);
  const tokPx = () => Math.max(40, Math.min(72, passoPx() * 1.5));
  const meuPc = () => { const ts = MP.tokens.filter((t) => t.kind === 'pc' && t.owner === uid()); return ts.find((t) => t.character_id === S.atual) || ts[0]; };
  const pausado = () => !!(S.mesa?.pausa?.ate && new Date(S.mesa.pausa.ate) > new Date());
  const podeMover = (t) => isGM() || (!pausado() && t.owner === uid() && (t.kind === 'pc' || t.kind === 'circulo'));
  const distPassos = (t, x, y) => { const c = cena(); return Math.hypot(x - t.ax, (y - t.ay) * c.aspecto) * c.largura; };

  // ---------- dados ----------
  async function load() {
    const [cs, st] = await Promise.all([
      sb.from('breu_cenas').select('*').order('created_at'),
      sb.from('breu_state').select('*').eq('key', 'cena').maybeSingle(),
    ]);
    MP.cenas = cs.data || [];
    MP.ativa = st.data?.value?.ativa || null; MP.por = st.data?.value?.por || {};
    if (!MP.ver || !MP.cenas.some((c) => c.id === MP.ver) || !isGM()) MP.ver = isGM() ? (MP.ver && MP.cenas.some((c) => c.id === MP.ver) ? MP.ver : MP.ativa || MP.cenas.find((c) => c.img === 'viva:estrada')?.id || MP.cenas.at(-1)?.id || null) : minhaCena();
    await loadTokens();
    MP.loaded = true;
  }
  async function loadTokens() {
    if (!MP.ver) { MP.tokens = []; return; }
    const { data } = await sb.from('breu_tokens').select('*').eq('cena_id', MP.ver);
    MP.tokens = data || [];
  }

  function canal() {
    if (bc) return;
    bc = sb.channel('breu-mapa', { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'mv' }, ({ payload: p }) => {
        if (p.cena !== MP.ver) return;
        const t = MP.tokens.find((x) => x.id === p.id); if (!t) return;
        t.x = p.x; t.y = p.y; posToken(t);
      })
      .on('broadcast', { event: 'dado' }, ({ payload: p }) => ctx.animar?.(p))
      .on('broadcast', { event: 'efeito' }, ({ payload: p }) => ctx.efeito?.(p))
      .on('broadcast', { event: 'reload' }, async () => { if (!el) return; await loadTokens(); draw(); })
      .on('broadcast', { event: 'escolhe' }, ({ payload: p }) => ctx.escolhe?.(p))
      .subscribe();
  }
  const enviar = (event, payload) => bc?.send({ type: 'broadcast', event, payload });
  // um efeito na tela de todo mundo (dano, brecha, Assombro aparecendo)
  const efeitoTodos = (e) => { ctx.efeito?.(e); enviar('efeito', e); };

  // eventos do banco (chamados pelo canal principal do app)
  function onCena(p) {
    if (p.eventType === 'DELETE') { MP.cenas = MP.cenas.filter((c) => c.id !== p.old.id); if (MP.ver === p.old.id) MP.ver = null; refresh(); return; }
    const i = MP.cenas.findIndex((c) => c.id === p.new.id);
    if (i < 0) MP.cenas.push(p.new); else MP.cenas[i] = p.new;
    if (p.new.id === MP.ver && el) { syncViva(); if (MP.tool === 'mover' || !isGM()) { drawFog(); draw(); paintBar(); } }
  }
  function onToken(p) {
    if (p.eventType === 'DELETE') { MP.tokens = MP.tokens.filter((t) => t.id !== p.old.id); if (MP.sel === p.old.id) MP.sel = null; draw(); return; }
    if (p.new.cena_id !== MP.ver) return;
    if (MP.drag?.id === p.new.id) return;
    const i = MP.tokens.findIndex((t) => t.id === p.new.id);
    if (i < 0) MP.tokens.push(p.new); else MP.tokens[i] = p.new;
    draw();
  }
  // o jogador vê a cena do grupo, ou a cena para onde o mestre levou só ele
  function minhaCena() {
    for (const ch of S.chars) if (ch.owner === uid() && MP.por?.[ch.id] && MP.cenas.some((c) => c.id === MP.por[ch.id])) return MP.por[ch.id];
    return MP.ativa;
  }
  async function onAtiva(v) {
    MP.ativa = v?.ativa || null; MP.por = v?.por || {};
    if (!isGM()) { const nova = minhaCena(); if (nova !== MP.ver) { MP.ver = nova; await loadTokens(); refresh(); } }
    else { paintBar(); ctx.onCenas?.(); }
  }

  // ---------- visão ----------
  function view() {
    MP.mesa = false;
    if (!MP.loaded) { load().then(() => ctx.rerender()); return `<p class="muted">Abrindo o mapa…</p>`; }
    const c = cena();
    const gm = isGM();
    if (!c) {
      return `<section class="hero"><p class="lbl">O mapa</p><h1>Nenhuma cena</h1></section>
        ${gm ? `<button class="btn primary block" data-mp="vivas">Criar os cenários vivos da one-shot</button>${formNovaCena(true)}` : `<div class="empty"><p>O mestre ainda não mostrou nenhuma cena.</p><p class="small">Quando ele mostrar, ela aparece aqui sozinha.</p></div>`}`;
    }
    return `<div class="mp" data-mproot>
      <div class="mp-head">
        <div><p class="lbl">${gm && MP.ativa !== c.id ? 'Só você vê esta cena' : 'Cena'}</p><h1 class="mp-title">${esc(c.nome)}</h1></div>
        <div class="mp-rod"><span class="lbl">Rodada</span><b data-mp-rodada>${c.rodada}</b></div>
      </div>
      <div class="mp-bar" data-mpbar>${barHtml()}</div>
      ${stageHtml()}
      <div class="mp-side" data-mpside>${sideHtml()}</div>
      ${gm ? `<details class="mp-more"><summary>Cenas</summary>${listaCenas()}${formNovaCena(false)}</details>` : ''}
    </div>`;
  }

  function stageHtml() {
    const c = cena(); if (!c) return '';
    return `<div class="mp-wrap"><div class="mp-stage ${isGM() && MP.tool !== 'mover' ? 'pintando' : ''}" data-mpstage style="width:${MP.zoom * 100}%">
        ${vivaId(c) ? `<canvas class="mp-bg mp-viva" data-mpviva aria-hidden="true"></canvas>` : c.img ? `<img class="mp-bg" src="${esc(c.img)}" alt="" draggable="false">` : `<div class="mp-bg mp-blank"></div>`}
        <svg class="mp-svg" data-mpsvg></svg>
        <div class="mp-toks" data-mptoks></div>
        <canvas class="mp-fog" data-mpfog></canvas>
        <div class="mp-ring" data-mpring hidden></div>
      </div></div>`;
  }

  // a barra de cima do mapa: só o que se usa toda hora; o resto fica em "Ajustes"
  function barHtml() {
    const c = cena(); if (!c) return '';
    const zoom = `<div class="seg"><button class="${MP.zoom === 1 ? 'on' : ''}" data-mp="zoom" data-v="1">1×</button><button class="${MP.zoom === 1.6 ? 'on' : ''}" data-mp="zoom" data-v="1.6">1,6×</button><button class="${MP.zoom === 2.4 ? 'on' : ''}" data-mp="zoom" data-v="2.4">2,4×</button></div>`;
    const ajBtn = `<button class="btn sm ghost mp-ajb ${MP.aj ? 'on' : ''}" data-mp="ajustes" aria-expanded="${!!MP.aj}">Ajustes ${MP.aj ? '▴' : '▾'}</button>`;
    if (!isGM()) {
      const pc = meuPc();
      const mov = pc ? `<span class="mp-mov">Pode andar <b>${Math.max(0, pc.passos - distPassos(pc, pc.x, pc.y)).toFixed(1).replace('.', ',')}</b> de ${String(pc.passos).replace('.', ',')} passos</span>` : '';
      const entrar = !pc && meusChars().length ? meusChars().map((ch) => `<button class="btn sm primary" data-mp="entrar" data-v="${ch.id}">Colocar ${esc(ch.data.nome || 'meu personagem')} na cena</button>`).join('') : '';
      const risca = pc ? `<button class="btn sm primary mp-riscar" data-mp="riscar"><img src="img/tracos/raiz-barrar-osso.webp" alt="">Riscar</button>` : '';
      return `${mov}${entrar}${risca}${ajBtn}${MP.aj ? `<div class="mp-aj"><span class="mp-ajl">Zoom</span>${zoom}${somBtn()}</div>` : ''}`;
    }
    const fogOn = c.fog?.on !== false;
    return `<button class="btn sm primary" data-mp="rodada" title="Libera o movimento de todos de novo">Nova rodada</button>
      ${MP.tool !== 'mover' ? `<span class="mp-pintando">Pintando o escuro: clique e arraste no mapa</span><button class="btn sm" data-mp="tool" data-v="mover">Terminar</button>` : ''}
      ${ajBtn}
      ${MP.aj ? `<div class="mp-aj">
        <span class="mp-ajl">Zoom</span>${zoom}${somBtn()}
        <span class="mp-ajl">Escuro</span><button class="btn sm" data-mp="fog">${fogOn ? 'Tirar o escuro' : 'Pôr o escuro'}</button>
        ${fogOn ? `<div class="seg"><button class="${MP.tool === 'revelar' ? 'on' : ''}" data-mp="tool" data-v="revelar">Revelar área</button><button class="${MP.tool === 'cobrir' ? 'on' : ''}" data-mp="tool" data-v="cobrir">Cobrir área</button></div>` : ''}
        ${MP.tool !== 'mover' ? `<div class="seg">${[1.5, 3, 6].map((b) => `<button class="${MP.brush === b ? 'on' : ''}" data-mp="brush" data-v="${b}">${b === 1.5 ? 'Fino' : b === 3 ? 'Médio' : 'Largo'}</button>`).join('')}</div>` : ''}
        ${vivaId(c) ? `<span class="mp-ajl">Luz</span><select class="field sm" data-mphora aria-label="Hora da cena">${HORAS.map(([v, n]) => `<option value="${v}" ${String(c.fog?.hora ?? '') === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select><select class="field sm" data-mpvento aria-label="Vento">${VENTOS.map(([v, n]) => `<option value="${v}" ${(c.fog?.vento ?? 0.45) === v ? 'selected' : ''}>${n}</option>`).join('')}</select>` : ''}
        ${MP.mesa ? '' : MP.ativa === c.id ? `<button class="btn sm" data-mp="esconderCena">Tirar dos jogadores</button>` : `<button class="btn sm" data-mp="mostrar">Mostrar aos jogadores</button>`}
      </div>` : ''}
      ${!MP.mesa && !MP.aj ? (MP.ativa === c.id ? `<span class="mp-on">Os jogadores estão vendo</span>` : `<button class="btn sm" data-mp="mostrar">Mostrar aos jogadores</button>`) : ''}`;
  }

  const somBtn = () => (vivaId(cena()) ? `<button class="btn sm ${viva?.somLigado() ? 'primary' : ''}" data-mp="som">${viva?.somLigado() ? 'Som ligado' : 'Ligar o som'}</button>` : '');
  const meusChars = () => S.chars.filter((ch) => ch.owner === uid() && ch.status === 'aprovado');

  function sideHtml() {
    if (MP.mesa) return selHtml() || (isGM() ? `<p class="ms-dica">Clique numa peça no mapa para mexer nela: Sangue, nome, esconder, tirar.</p>` : `<p class="ms-dica">Arraste o seu personagem. Ele anda até o limite de passos da rodada; na próxima rodada, o limite volta.</p>`);
    const c = cena(); if (!c) return '';
    const sel = selHtml();
    if (!isGM()) return sel;
    return sel + addHtml();
  }
  function selHtml() {
    const c = cena(); if (!c) return '';
    const t = MP.tokens.find((x) => x.id === MP.sel);
    let sel = '';
    if (t) {
      const d = t.kind === 'npc' || t.kind === 'assombro' ? vidaDe(t) : t.data || {};
      if (t.kind === 'circulo') {
        sel = `<div class="mp-sel"><b>${esc(t.nome || 'Círculo')}</b>${d.raizes?.length ? `<div class="mp-row"><span>${esc(d.raizes.join(' + '))}${d.essencia ? ` · ${esc(d.essencia)}` : ''}${d.ajuda ? ` · com ${esc(d.ajuda.split(' ')[0])}` : ''}</span></div>` : ''}
          ${podeMover(t) ? `<div class="mp-row"><span>Força</span><button class="btn sm" data-mp="forca" data-v="-1">−</button><b>${d.forca ?? 0}</b><button class="btn sm" data-mp="forca" data-v="1">+</button></div>
          <div class="mp-row"><span>Tamanho</span><button class="btn sm" data-mp="raiomais" data-v="-0.5" aria-label="Diminuir">−</button><b>${String(d.raio ?? 1).replace('.', ',')} passo${(d.raio ?? 1) === 1 ? '' : 's'}</b><button class="btn sm" data-mp="raiomais" data-v="0.5" aria-label="Aumentar">+</button></div>
          <div class="mp-row">${RAIOS.map((r) => `<button class="btn sm ${d.raio === r.r ? 'primary' : ''}" data-mp="raio" data-v="${r.r}">${r.n}</button>`).join('')}</div>
          <p class="mp-dica">Arraste o círculo para onde quiser. Para mudar o tamanho, puxe a bolinha da borda.</p>
          <button class="btn sm ghost" data-mp="apagar">Apagar o círculo</button>` : `<div class="mp-row"><span>Força</span><b>${d.forca ?? 0}</b></div>`}</div>`;
      } else if (isGM()) {
        const b = d.best ? M.BESTIARIO.find((x) => x.id === d.best) : null;
        const oculto = t.kind !== 'pc' && !t.visivel;
        const sangue = t.kind !== 'pc' ? `<div class="mp-sg"><span>Sangue</span><button class="btn sm" data-mp="sangue" data-v="-5">−5</button><button class="btn sm" data-mp="sangue" data-v="-1">−1</button><b>${d.sangue ?? '–'}${d.max ? `<small>/${d.max}</small>` : ''}</b><button class="btn sm" data-mp="sangue" data-v="1">+1</button></div>` : '';
        const mais = `<div class="mp-mais">
            <div class="mp-row"><span>Passos por rodada</span><button class="btn sm" data-mp="passos" data-v="-1">−</button><b>${t.passos}</b><button class="btn sm" data-mp="passos" data-v="1">+</button></div>
            ${t.kind === 'npc' || t.kind === 'assombro' ? `<div class="mp-row"><span>Nome que os jogadores leem</span><b>${d.nomeVisto ? esc(t.nome) : '??'}</b><button class="btn sm" data-mp="nome">${d.nomeVisto ? 'Esconder' : 'Mostrar o nome'}</button></div>` : ''}
            ${t.kind === 'npc' && formaDe(t.nome) ? `<div class="mp-row"><span>Forma</span><b>${t.img === formaDe(t.nome) ? 'verdadeira' : 'disfarçada'}</b><button class="btn sm" data-mp="forma">${t.img === formaDe(t.nome) ? 'Voltar ao disfarce' : 'Mostrar a forma verdadeira'}</button></div>` : ''}
            ${t.kind !== 'pc' && t.visivel ? `<button class="btn sm ghost" data-mp="visivel">Esconder de novo</button>` : ''}
            <button class="btn sm ghost" data-mp="apagar">Tirar do mapa</button></div>`;
        const levarHtml = t.kind === 'pc' && t.character_id ? `<div class="mp-levar"><span class="lbl">Levar só ${esc(t.nome.split(' ')[0])} para outra cena</span><div class="mp-row"><select class="field sm" data-mp-levar aria-label="Cena">${MP.cenas.filter((x) => x.id !== c.id).map((x) => `<option value="${x.id}">${esc(x.nome)}</option>`).join('')}</select><button class="btn sm" data-mp="levar">Levar</button></div><small>Só quem for levado vê aquela cena. Para juntar todo mundo de novo, aperte ▶ numa cena.</small></div>` : '';
        sel = `<div class="mp-sel ${oculto ? 'oculto' : ''}">
          <div class="mp-selh"><b>${esc(t.nome)}</b>${b ? `<span>Defesa ${b.defesa} · ${esc(b.sentido)}</span>` : ''}${oculto ? '<em>escondido</em>' : ''}</div>
          ${oculto ? `<button class="btn primary block" data-mp="visivel">Mostrar aos jogadores</button>` : ''}
          ${C.fichaDe(t) && !oculto ? ataqueHtml(t, C.fichaDe(t)) + periciaHtml(t, C.fichaDe(t)) : ''}${efeitosHtml('tok:' + t.id)}
          ${t.kind === 'assombro' && b ? narraHtml(oculto, b) + jogadasHtml(b) : ''}
          ${t.kind !== 'pc' ? `<div class="mp-row mp-ver"><button class="btn sm" data-mp="retrato">Ver a imagem grande</button>${oculto ? '' : '<button class="btn sm" data-mp="retodos">Mostrar grande para todos</button>'}</div>` : ''}
          ${t.kind === 'npc' ? rasgadoHtml(t) : ''}
          ${t.kind === 'npc' ? `<button class="btn sm block" data-g="npc" data-v="${semAcento(t.nome).replace(/^(dona|seu) /, '').split(' ')[0]}">O que ${esc(t.nome)} responde</button>` : ''}
          ${sangue}${levarHtml}
          <button class="mp-maisb" data-mp="mais" aria-expanded="${!!MP.mais}">${MP.mais ? 'Menos opções ▴' : 'Mais opções ▾'}</button>
          ${MP.mais ? mais : ''}</div>`;
      }
    }
    return sel;
  }
  // como narrar o Assombro: antes de aparecer, quando aparece, como luta, como morre
  function narraHtml(oculto, b) {
    const T = ASS_TEXTO[b.id] || b.texto || {};
    const leia = (rot, txt) => txt ? `<span class="lbl">${rot}</span><p class="mp-leia">${esc(txt)}</p>` : '';
    if (oculto) return `<div class="mp-narra">${leia('Ele ainda não apareceu. Leia o que se ouve:', T.chega || 'Um som lá fora, no escuro. Alguma coisa se mexe e para. Ninguém vê o que é.')}${leia('Quando ele aparecer, aperte Mostrar e leia:', T.aparece || T.desc)}</div>`;
    return `<details class="mp-narra"><summary>Como narrar ${esc(b.nome)}</summary>
      ${leia('O que eles veem', T.aparece || T.desc)}
      ${T.esp ? `<span class="lbl">Como ele luta (só para você)</span><p>${esc(T.esp)}</p>` : ''}
      ${leia('Quando ele morrer, leia', T.morre || 'Ele se desfaz no chão, em pó e fumaça, e o silêncio volta.')}
      ${T.despojos ? `<span class="lbl">O que dá para tirar dele</span><p>${esc(T.despojos)}</p>` : ''}</details>`;
  }
  // o que o bicho pode fazer: você anuncia a intenção no começo da rodada, e ele age depois dos jogadores
  function jogadasHtml(b) {
    const js = JOGADAS[b.id] || [...JOGADA_BASE, FAMILIA[String(b.id).split('-')[0]], ...(b.tracos || []).map((x) => ({ n: x.n + ' (traço)', quando: 'Traço deste Assombro', diga: '', faz: x.d }))].filter(Boolean);
    return `<div class="mp-jogadas"><span class="lbl">O que ele pode fazer nesta rodada</span>
      <p class="mp-jn">No começo da rodada, escolha uma e leia a intenção. Os jogadores reagem, e ele age depois.</p>
      ${listaJog(js)}</div>`;
  }
  function listaJog(js) {
    return `${js.map((j) => `<details class="mp-jog${/poder/.test(j.n) ? ' poder' : ''}"><summary><b>${esc(j.n)}</b><small>${esc(j.quando)}</small></summary><p class="mp-leia">${esc(j.diga)}</p><p>${esc(j.faz)}</p></details>`).join('')}`;
  }
  // a bordadeira e o moço: a ficha de luta aparece na peça deles
  function rasgadoHtml(t) {
    const k = semAcento(t.nome || '').includes('celeste') ? 'celeste' : semAcento(t.nome || '').includes('zeca') ? 'zeca' : null;
    if (!k) return '';
    const R2 = RASGADOS[k];
    return `<details class="mp-jogadas mp-rasg"><summary><b>Se lutarem com ${k === 'celeste' ? 'ela' : 'ele'}</b></summary><p class="mp-jn">${esc(R2.ficha)}</p>${listaJog(R2.jogadas)}</details>`;
  }
  // a imagem grande de uma peça
  function grande(t) {
    if (t.kind === 'assombro' && t.data?.best) return `img/ass-g/${t.data.best}.webp`;
    return (t.img || '').replace('img/tok/', 'img/npc/');
  }
  function retratoDe(t, paraTodos = false) {
    const vis = paraTodos ? t.data?.nomeVisto : isGM() || t.data?.nomeVisto, T = t.data?.best ? ASS_TEXTO[t.data.best] : null;
    return { tipo: 'retrato', img: grande(t), peq: t.img, nome: vis ? t.nome : '', sub: T?.alt ? `${T.alt} (a sombra cinza é uma pessoa, para comparar)` : '' };
  }
  // a vida de uma peça: bicho pelo bestiário, NPC pela ficha curta
  function vidaDe(t) {
    const f = C.fichaDe(t), d = { ...(t.data || {}) };
    if (f && d.max == null) { d.max = f.sangue; if (d.sangue == null) d.sangue = f.sangue; }
    return d;
  }
  const pertoDe = (t) => (x) => Math.hypot(x.x - t.x, (x.y - t.y) * (cena()?.aspecto || 1)) * (cena()?.largura || 1);
  const nomeVivo = (x) => `${esc(x.nome)}${x.visivel ? '' : ' (escondido)'}`;
  // o ataque de um bicho ou de um NPC: contra um personagem, outra peça (bicho ou NPC) ou um círculo
  function ataqueHtml(t, f) {
    const n = ctx.noite?.() || {}, perto = pertoDe(t);
    const pcs = MP.tokens.filter((x) => x.kind === 'pc' && x.character_id && charById(x.character_id)).sort((a, c) => perto(a) - perto(c));
    const pecas = MP.tokens.filter((x) => x.id !== t.id && (x.kind === 'assombro' || x.kind === 'npc') && C.fichaDe(x) && (vidaDe(x).sangue ?? 1) > 0).sort((a, c) => perto(a) - perto(c));
    const circs = MP.tokens.filter((x) => x.kind === 'circulo');
    const ops = [...pcs.map((x) => { const ch = charById(x.character_id); return `<option value="pc:${ch.id}">${esc(ch.data.nome)} (Defesa ${R.barras(ch.data).defesa})</option>`; }),
      ...pecas.map((x) => `<option value="peca:${x.id}">${nomeVivo(x)} (Defesa ${C.fichaDe(x).defesa})</option>`),
      `<option value="circ">O círculo da vila (força ${n.circulo ?? 14})</option>`, ...circs.map((x) => `<option value="tok:${x.id}">${esc(x.nome || 'Círculo')} (força ${x.data?.forca ?? 0})</option>`)];
    const ex = C.dadosExtra(n, 'tok:' + t.id);
    return `<div class="mp-atq"><span class="lbl">Atacar</span><select class="field sm" data-mp-alvo aria-label="Alvo do ataque">${ops.join('')}</select><button class="btn primary block" data-mp="atacar">Rolar o ataque (${esc(f.atq)}${ex ? `, ${ex > 0 ? '+' : '−'}${Math.abs(ex)} dado` : ''})</button></div>`;
  }
  // um teste de perícia do bicho ou do NPC, rolado pelo mestre
  function periciaHtml(t, f) {
    const ps = Object.entries(f.pericias || {}); if (!ps.length) return '';
    return `<div class="mp-atq mp-per"><span class="lbl">Rolar um teste</span><div class="mp-row"><select class="field sm" data-mp-per aria-label="Perícia">${ps.map(([k, v]) => `<option value="${esc(k)}">${esc(k)} (${esc(v)})</option>`).join('')}</select><button class="btn sm" data-mp="pericia">Rolar</button></div></div>`;
  }
  function efeitosHtml(alvo) {
    const es = C.efeitosDe(ctx.noite?.(), alvo); if (!es.length) return '';
    return `<div class="mp-efs"><span class="lbl">Valendo agora</span>${es.map((e) => `<div class="mp-ef"><span>${esc(C.efeitoTxt(e))}</span>${isGM() ? `<button class="btn sm ghost" data-mp="tiraef" data-v="${e.id}" aria-label="Tirar">✕</button>` : ''}</div>`).join('')}</div>`;
  }
  async function rolarPericia(t) {
    const f = C.fichaDe(t); if (!f) return;
    const per = el.querySelector('[data-mp-per]')?.value; if (!per) return;
    const ex = C.dadosExtra(ctx.noite?.(), 'tok:' + t.id), r = C.rolarExpr(f.pericias[per], ex);
    if (ex) ctx.mexerNoite?.((n) => C.gastarProxima(n, 'tok:' + t.id));
    const row = { id: 'per-' + Date.now(), nome: t.nome, img: t.img, label: `${t.nome}: ${per}`, total: r.total, detail: { tipo: 'ataque', dados: r.dados, fica: r.fica, bonus: r.bonus, resultado: `${per}: ${r.total}` } };
    ctx.animar?.(row); if (t.visivel) enviar('dado', t.data?.nomeVisto || t.kind === 'npc' ? row : { ...row, nome: '??', label: 'Teste' });
    ctx.logNoite?.(`${t.nome} rolou ${per}: ${r.total}.`);
  }
  async function atacar(t) {
    const f = C.fichaDe(t); if (!f) return;
    const alvo = el.querySelector('[data-mp-alvo]')?.value || '';
    const ex = C.dadosExtra(ctx.noite?.(), 'tok:' + t.id), r = C.rolarExpr(f.atq, ex);
    const dados = r.dados, fica = r.fica, bonus = r.bonus, total = r.total;
    if (C.efeitosDe(ctx.noite?.(), 'tok:' + t.id).some((e) => e.dura === 'proxima')) ctx.mexerNoite?.((n) => C.gastarProxima(n, 'tok:' + t.id));
    let texto = '', ruim = false;
    if (alvo.startsWith('pc:')) {
      const ch = charById(alvo.slice(3)), def = R.barras(ch.data).defesa;
      if (total >= def) {
        let dn = (C.rolarDanoExpr(f.dano) || { total: 1 }).total; ruim = true;
        const atual = ctx.noite?.()?.grupo?.[ch.id]?.sangue;
        if (f.poupa && atual != null && atual - dn < 1) dn = Math.max(0, atual - 1);
        texto = `acertou ${ch.data.nome}: ${dn} de dano${f.poupa && dn === 0 ? ' (ela não deixa cair)' : ''}`;
        ctx.ferir?.(ch, dn, `${t.nome} acertou ${ch.data.nome} (${total} contra Defesa ${def}): ${dn} de dano.`);
        setTimeout(() => efeitoTodos({ tipo: 'dano', cid: ch.id, nome: ch.data.nome, valor: dn }), 1400);
      } else texto = `errou ${ch.data.nome} (Defesa ${def})`;
    } else if (alvo.startsWith('peca:')) {
      const o = MP.tokens.find((x) => x.id === alvo.slice(5)), fo = C.fichaDe(o); if (!o || !fo) return;
      if (total >= fo.defesa || C.acertaVinte(fo, r)) {
        const dn0 = (C.rolarDanoExpr(f.dano) || { total: 1 }).total; ruim = true;
        const x = await ferirAssombro(o.id, dn0), dn = x ? x.dano : dn0;
        texto = `acertou ${o.nome}: ${dn} de dano${x?.couro ? ` (a pele costurada segurou ${dn0 - dn})` : ''}${x ? ` (Sangue ${x.sangue}/${x.max})` : ''}${x?.sangue === 0 ? '. Caiu' : ''}`;
        ctx.logNoite?.(`${t.nome} acertou ${o.nome} (${total} contra Defesa ${fo.defesa}): ${dn} de dano.`);
      } else { texto = `errou ${o.nome} (Defesa ${fo.defesa})`; ctx.logNoite?.(`${t.nome} errou ${o.nome}.`); }
    } else if (alvo === 'circ') {
      const f = ctx.noite?.()?.circulo ?? 14;
      if (total > f) { texto = `abriu uma brecha no círculo!`; ruim = true; ctx.forcaCirculo?.(0, `${t.nome} abriu uma brecha no círculo (${total} contra força ${f}).`); setTimeout(() => efeitoTodos({ tipo: 'brecha' }), 1400); }
      else { texto = `a linha segura: força ${Math.max(0, f - 2)}`; ctx.forcaCirculo?.(Math.max(0, f - 2), `${t.nome} investiu contra o círculo (${total} contra ${f}): segurou, força ${Math.max(0, f - 2)}.`); }
    } else if (alvo.startsWith('tok:')) {
      const c = MP.tokens.find((x) => x.id === alvo.slice(4)); if (!c) return;
      const d = { ...(c.data || {}) }, f = d.forca ?? 0;
      if (total > f) { texto = `rompeu o círculo!`; ruim = true; d.forca = 0; setTimeout(() => efeitoTodos({ tipo: 'brecha' }), 1400); } else { d.forca = Math.max(0, f - 2); d.cortes = [...(d.cortes || []), Math.random() * Math.PI * 2]; texto = `o círculo segura: força ${d.forca}`; }
      c.data = d; await sb.from('breu_tokens').update({ data: d }).eq('id', c.id); draw(); paintSide();
    }
    const row = { id: 'atq-' + Date.now(), nome: t.nome, img: t.img, label: `Ataque: ${t.nome}`, total, detail: { tipo: 'ataque', dados, fica, bonus, resultado: texto, ruim } };
    ctx.animar?.(row);
    // escondido, só o mestre vê o ataque; sem o nome revelado, os jogadores veem ??
    if (t.visivel) enviar('dado', t.data?.nomeVisto ? row : { ...row, nome: '??', label: 'Ataque' });
    toast(`${t.nome}: ${total}, ${texto}.`);
    paintSide();
  }

  function addHtml() {
    if (!cena()) return '';
    const naCena = new Set(MP.tokens.filter((x) => x.kind === 'pc').map((x) => x.character_id));
    const faltam = S.chars.filter((ch) => ch.status === 'aprovado' && !(S.mesa?.ausentes || []).includes(ch.id) && !naCena.has(ch.id));
    return `<div class="mp-add">
        ${faltam.length ? `<button class="btn sm" data-mp="grupo">Colocar o grupo (${faltam.length})</button>` : ''}
        <select class="field sm" data-mpbest><option value="">+ Assombro (entra escondido)</option>${['Cinza', 'Raiz', 'Osso', 'Sopro', 'Lodo', 'Velho'].map((f) => `<optgroup label="${f}">${M.BESTIARIO.filter((b) => (f === 'Velho' ? b.grau === 'Velho' : b.familia === f && b.grau !== 'Velho')).map((b) => `<option value="${b.id}">${esc(b.nome)} · ${b.grau}</option>`).join('')}</optgroup>`).join('')}</select>
        <div class="mp-elenco">${ELENCO.filter(([n]) => !MP.tokens.some((x) => x.kind === 'npc' && semAcento(x.nome) === semAcento(n))).map(([n, k, sem]) => `<button class="btn sm" data-mp="elenco" data-v="${esc(n)}" title="${sem ? 'Ainda sem retrato' : ''}">${sem ? '' : `<img src="img/tok/${k}.webp" alt="">`}${esc(n)}</button>`).join('')}</div>
        <form class="mp-npc" data-mpform="npc"><input class="field sm" name="nome" placeholder="+ Pessoa (nome)" maxlength="40"><button class="btn sm">Pôr</button></form>
        <div class="seg">${RAIOS.map((r) => `<button data-mp="circ" data-v="${r.r}">Círculo ${r.n.toLowerCase()}</button>`).join('')}</div>
      </div>`;
  }

  function listaCenas() {
    const faltam = Object.keys(CENAS_VIVAS).filter((k) => !MP.cenas.some((c) => c.img === 'viva:' + k));
    return `${faltam.length ? `<button class="btn sm primary" data-mp="vivas">Criar os cenários vivos da one-shot (${faltam.length})</button>` : ''}<div class="mp-cenas">${MP.cenas.map((c) => `<div class="mp-cena ${c.id === MP.ver ? 'on' : ''}">
      <button class="linkish" data-mp="ver" data-v="${c.id}">${esc(c.nome)}</button>${c.id === MP.ativa ? '<span class="mp-on">no ar</span>' : ''}
      <label class="small">Largura em passos <input class="field sm" type="number" min="5" max="400" value="${c.largura}" data-mplarg="${c.id}"></label>
      <button class="btn sm ghost" data-mp="delcena" data-v="${c.id}">Apagar</button></div>`).join('')}</div>`;
  }
  function formNovaCena(first) {
    return `<form class="card mp-nova" data-mpform="cena">
      <h3>${first ? 'Crie a primeira cena' : 'Nova cena'}</h3>
      <label class="flab">Nome</label><input class="field" name="nome" required maxlength="60" placeholder="O pouso da encruzilhada">
      <label class="flab" style="margin-top:10px">Imagem do cenário</label><input class="field" type="file" name="img" accept="image/*" required>
      <label class="flab" style="margin-top:10px">Quantos passos cabem na largura da imagem?</label>
      <input class="field" name="largura" type="number" min="5" max="400" value="30">
      <p class="fhelp">Um cômodo grande tem uns 10 passos; um pátio, uns 30; um trecho de estrada, uns 80. Isso decide o quanto cada um anda por rodada.</p>
      <button class="btn primary block" ${MP.busy ? 'disabled' : ''}>${MP.busy ? 'Enviando…' : 'Criar a cena'}</button></form>`;
  }

  // ---------- desenho ----------
  function mount() {
    el = document.querySelector('[data-mproot]');
    canal();
    if (!el) { el = null; return; }
    const stage = el.querySelector('[data-mpstage]');
    MP.mesa = el.classList.contains('mesa') || el.classList.contains('proj');
    if (!stage || !cena()) return;
    const img = el.querySelector('img.mp-bg');
    viva?.destruir(); viva = null;
    const cvv = el.querySelector('[data-mpviva]');
    if (cvv) { viva = criarCenaViva(cvv, vivaId(cena())); viva.setHora(horaCena(cena()), true); viva.setVento(cena().fog?.vento ?? 0.45); viva.setTrecho?.(trechoAgora(), true); }
    MP.mesa = el.classList.contains('mesa') || el.classList.contains('proj');
    const wrap0 = el.querySelector('.mp-wrap');
    const size = () => {
      if (MP.mesa) { const a = cena().aspecto, w = Math.min(wrap0.clientWidth, wrap0.clientHeight / a) * MP.zoom; stage.style.width = Math.floor(w) + 'px'; }
      W = stage.clientWidth; H = W * cena().aspecto; stage.style.height = H + 'px'; drawFog(); draw();
    };
    if (img && !img.complete) img.addEventListener('load', size, { once: true });
    size();
    const meu = !isGM() && meuPc(), wrap = el.querySelector('.mp-wrap');
    if (meu && wrap.scrollWidth > wrap.clientWidth) { wrap.scrollLeft = meu.x * W - wrap.clientWidth / 2; wrap.scrollTop = meu.y * H - wrap.clientHeight / 2; }
    new ResizeObserver(() => { if (stage.clientWidth !== W || MP.mesa) size(); }).observe(MP.mesa ? wrap0 : stage);
    stage.addEventListener('pointerdown', onDown);
  }
  function refresh() { ctx.rerender(); }
  function paintBar() { const b = el?.querySelector('[data-mpbar]'); if (b) b.innerHTML = barHtml(); const r = el?.querySelector('[data-mp-rodada]'); if (r && cena()) r.textContent = cena().rodada; }
  function paintSide() { const s = el?.querySelector('[data-mpside]'); if (s) s.innerHTML = sideHtml(); const a = el?.querySelector('[data-mpadd]'); if (a) a.innerHTML = addHtml(); ctx.onSel?.(); }

  function revelado(x, y) {
    const c = cena(); if (!c || c.fog?.on === false) return true;
    return (c.fog?.revela || []).some((r) => Math.hypot((x - r.x), (y - r.y) * c.aspecto) * c.largura <= r.r * 0.85);
  }

  function drawFog() {
    const cv = el?.querySelector('[data-mpfog]'); const c = cena(); if (!cv || !c) return;
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, W, H);
    if (c.fog?.on === false) return;
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = isGM() ? 'rgba(4,6,9,.7)' : 'rgba(4,6,9,1)';
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    const pp = passoPx();
    for (const r of c.fog?.revela || []) {
      const cx = r.x * W, cy = r.y * H, rr = r.r * pp;
      const gr = g.createRadialGradient(cx, cy, rr * 0.55, cx, cy, rr);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill();
    }
  }

  function draw() {
    viva?.setPessoas?.(MP.tokens.filter((t) => t.kind === 'pc' && t.visivel !== false).map((t) => ({ x: t.x, y: t.y })));
    if (!el) return;
    const box = el.querySelector('[data-mptoks]'); if (!box || !cena()) return;
    const sz = tokPx(), pp = passoPx();
    const vis = MP.tokens.filter((t) => isGM() || t.owner === uid() || (t.visivel && (t.kind === 'pc' || t.kind === 'circulo' || revelado(t.x, t.y))));
    const circ = vis.filter((t) => t.kind === 'circulo').map((t) => {
      const d = t.data || {}, r = Math.max(26, (d.raio || 1) * pp), caiu = (d.forca ?? 0) <= 0;
      const volta = !d.modo || d.modo === 'volta';
      const dentro = volta ? RS.desenho(d, r * 2, t.id.slice(0, 6)) : `<span class="mp-sigilo"><img src="${RS.imgModo(d.modo)}" alt="">${(d.raizes || []).map((n) => `<img src="${RS.imgRaiz(n, true)}" alt="">`).join('')}${d.essencia ? `<img class="e" src="${RS.imgEss(d.essencia)}" alt="">` : ''}</span>`;
      return `<div class="mp-circ giz ${volta ? '' : 'sigilo'} ${caiu ? 'caiu' : ''} ${MP.sel === t.id ? 'sel' : ''} ${podeMover(t) ? 'mov' : ''}" data-tok="${t.id}" style="width:${r * 2}px;height:${r * 2}px;left:${t.x * W}px;top:${t.y * H}px">${dentro}<span>${caiu ? 'caiu' : d.forca ?? 0}</span>${MP.sel === t.id && podeMover(t) ? '<i class="mp-alca" data-alca title="Puxe para mudar o tamanho"></i>' : ''}</div>`;
    }).join('');
    const pecas = vis.filter((t) => t.kind !== 'circulo').map((t) => {
      const ch = t.character_id ? charById(t.character_id) : null;
      const src = t.img || (ch ? tokDe(picChar(ch)) : '');
      const d = t.data || {};
      const ferido = d.max && d.sangue != null && d.sangue <= d.max / 2;
      // na mesa presencial, a peça de verdade fica em cima da mesa: a tela só acende o círculo onde ela está
      if (ctx.projetor?.() && (t.kind === 'pc' || ctx.projTodos?.())) {
        const a = ctx.anelPx?.() || 90;
        return `<div class="mp-tok mp-anel k-${t.kind} ${ch ? estCls(ch) : ''} ${ferido ? 'ferido' : ''}" data-tok="${t.id}" style="width:${a}px;height:${a}px;left:${t.x * W}px;top:${t.y * H}px"><span class="nm">${t.kind === 'pc' ? esc((ch?.data?.nome || t.nome || '').split(' ')[0]) : nomeTok(t)}</span></div>`;
      }
      const bk = bonDe(src);
      if (bk) {
        let hp = Math.max(t.kind === 'assombro' ? 22 : 34, BON[bk] * pp);
        // no projetor, NPCs e Assombros maiores, e nunca menores que o círculo dos jogadores
        if (ctx.projetor?.()) hp = Math.max((ctx.anelPx?.() || 90) * 1.3, hp * (ctx.projBon?.() || 3));
        return `<div class="mp-tok mp-bon ef-${BON_EF[bk] || 'gente'} k-${t.kind} ${ch ? estCls(ch) : ''} ${MP.sel === t.id ? 'sel' : ''} ${t.visivel ? '' : 'oculto'} ${t.owner === uid() ? 'meu' : ''} ${podeMover(t) ? 'mov' : ''} ${ferido ? 'ferido' : ''} ${t._dir < 0 ? 'esq' : ''}" data-tok="${t.id}" style="height:${hp}px;left:${t.x * W}px;top:${t.y * H}px;--ph:-${fase(t.id)}s">
          <img src="img/bon/${bk}.webp" alt="" draggable="false"><span class="nm">${nomeTok(t)}</span></div>`;
      }
      return `<div class="mp-tok k-${t.kind} ${ch ? estCls(ch) : ''} ${MP.sel === t.id ? 'sel' : ''} ${t.visivel ? '' : 'oculto'} ${t.owner === uid() ? 'meu' : ''} ${podeMover(t) ? 'mov' : ''} ${ferido ? 'ferido' : ''}" data-tok="${t.id}" style="width:${sz}px;height:${sz}px;left:${t.x * W}px;top:${t.y * H}px">
        ${src ? `<img src="${esc(src)}" alt="" draggable="false">` : `<i>${esc((t.nome || '?')[0])}</i>`}<span class="nm">${nomeTok(t)}</span></div>`;
    }).join('');
    box.innerHTML = circ + pecas;
    const pc = !isGM() && meuPc();
    const ring = el.querySelector('[data-mpring]');
    if (pc && !MP.drag) showRing(pc, false); else if (!MP.drag) ring.hidden = true;
    paintBar();
  }
  function posToken(t) {
    const n = el?.querySelector(`[data-tok="${t.id}"]`); if (!n) return;
    const dx = t.x * W - parseFloat(n.style.left || 0);
    n.style.left = t.x * W + 'px'; n.style.top = t.y * H + 'px';
    if (n.classList.contains('mp-bon')) {
      if (Math.abs(dx) > 0.5) { t._dir = dx < 0 ? -1 : 1; n.classList.toggle('esq', t._dir < 0); }
      n.classList.add('anda'); clearTimeout(n._anda); n._anda = setTimeout(() => n.classList.remove('anda'), 350);
    }
  }
  function showRing(t, forte) {
    const ring = el.querySelector('[data-mpring]'); const r = t.passos * passoPx();
    ring.hidden = false; ring.classList.toggle('forte', !!forte);
    Object.assign(ring.style, { width: r * 2 + 'px', height: r * 2 + 'px', left: t.ax * W + 'px', top: t.ay * H + 'px' });
  }

  // ---------- arrastar, revelar, cobrir ----------
  function pos(e) {
    const r = el.querySelector('[data-mpstage]').getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
  }
  function onDown(e) {
    const c = cena(); if (!c) return;
    const stage = e.currentTarget;
    if (isGM() && MP.tool !== 'mover') {
      e.preventDefault(); stage.setPointerCapture(e.pointerId);
      pintar(pos(e));
      const mv = (ev) => pintar(pos(ev));
      const up = () => { stage.removeEventListener('pointermove', mv); stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', up); salvarFog(); };
      stage.addEventListener('pointermove', mv); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
      return;
    }
    let n = e.target.closest('[data-tok]');
    if (n && !podeMover(MP.tokens.find((x) => x.id === n.dataset.tok) || {})) {
      // peças empilhadas: prefere a que esta pessoa pode mover
      const alt = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest?.('[data-tok]')).find((x) => x && podeMover(MP.tokens.find((y) => y.id === x.dataset.tok) || {}));
      if (alt) n = alt;
    }
    if (!n) { if (MP.sel) { MP.sel = null; draw(); paintSide(); } return; }
    const t = MP.tokens.find((x) => x.id === n.dataset.tok); if (!t) return;
    if (e.target.closest('[data-alca]') && t.kind === 'circulo' && podeMover(t)) {
      // puxar a borda: o raio é a distância do centro até o dedo, em passos
      e.preventDefault(); e.stopPropagation(); stage.setPointerCapture(e.pointerId);
      const raioEm = (p) => Math.max(0.5, Math.min(12, Math.round(Math.hypot(p.x - t.x, (p.y - t.y) * c.aspecto) * c.largura * 2) / 2));
      const pp = n.offsetWidth / 2 / (t.data?.raio || 1);
      const mv = (ev) => { const r = raioEm(pos(ev)); if (r === t.data.raio) return; t.data = { ...t.data, raio: r }; n.style.width = n.style.height = `${Math.max(26, r * pp) * 2}px`; };
      const up = async () => { stage.removeEventListener('pointermove', mv); stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', up); await sb.from('breu_tokens').update({ data: t.data }).eq('id', t.id); enviar('reload', {}); draw(); paintSide(); };
      stage.addEventListener('pointermove', mv); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
      return;
    }
    if (MP.sel !== t.id) { MP.sel = t.id; paintSide(); }
    if (!podeMover(t)) { draw(); if (!isGM() && (t.kind === 'npc' || t.kind === 'assombro') && t.img) ctx.efeito?.(retratoDe(t)); return; }
    e.preventDefault(); stage.setPointerCapture(e.pointerId);
    const p0 = pos(e), o = { x: t.x, y: t.y };
    const limite = !isGM() && t.kind === 'pc';
    MP.drag = { id: t.id, moved: false };
    if (limite) showRing(t, true);
    let last = 0;
    const mv = (ev) => {
      const p = pos(ev);
      let x = o.x + (p.x - p0.x), y = o.y + (p.y - p0.y);
      x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y));
      if (limite) {
        const d = distPassos(t, x, y);
        if (d > t.passos) { const k = t.passos / d; x = t.ax + (x - t.ax) * k; y = t.ay + (y - t.ay) * k; }
      }
      if (Math.abs(x - t.x) + Math.abs(y - t.y) > 0.0005) MP.drag.moved = true;
      t.x = x; t.y = y; posToken(t);
      if (limite) { const m = el.querySelector('.mp-mov b'); if (m) m.textContent = Math.max(0, t.passos - distPassos(t, x, y)).toFixed(1).replace('.', ','); }
      const now = Date.now(); if (now - last > 70) { last = now; enviar('mv', { cena: c.id, id: t.id, x, y }); }
    };
    const up = async () => {
      stage.removeEventListener('pointermove', mv); stage.removeEventListener('pointerup', up); stage.removeEventListener('pointercancel', up);
      const moved = MP.drag.moved; MP.drag = null;
      if (!moved) { draw(); return; }
      enviar('mv', { cena: c.id, id: t.id, x: t.x, y: t.y });
      const patch = { x: t.x, y: t.y };
      if (isGM() && t.kind === 'pc' && !e.altKey) { /* o mestre empurra: a rodada do jogador conta a partir daqui */ patch.ax = t.x; patch.ay = t.y; t.ax = t.x; t.ay = t.y; }
      const { error } = await sb.from('breu_tokens').update(patch).eq('id', t.id);
      if (error) { toast(/alcance/.test(error.message) ? 'Fora do alcance desta rodada.' : 'Não consegui mover.'); t.x = o.x; t.y = o.y; enviar('mv', { cena: c.id, id: t.id, x: o.x, y: o.y }); }
      draw();
    };
    stage.addEventListener('pointermove', mv); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  }

  function pintar(p) {
    const c = cena(); c.fog = c.fog || { on: true, revela: [] }; c.fog.revela = c.fog.revela || [];
    const L = c.largura;
    if (MP.tool === 'revelar') {
      const perto = c.fog.revela.some((r) => Math.hypot(p.x - r.x, (p.y - r.y) * c.aspecto) * L < MP.brush * 0.35 && r.r >= MP.brush);
      if (!perto) c.fog.revela.push({ x: +p.x.toFixed(4), y: +p.y.toFixed(4), r: MP.brush });
    } else {
      c.fog.revela = c.fog.revela.filter((r) => Math.hypot(p.x - r.x, (p.y - r.y) * c.aspecto) * L > MP.brush);
    }
    drawFog();
  }
  async function salvarFog() {
    const c = cena(); if (c.fog.revela.length > 1500) c.fog.revela = c.fog.revela.slice(-1500);
    const { error } = await sb.from('breu_cenas').update({ fog: c.fog }).eq('id', c.id);
    if (error) toast('Não consegui salvar o escuro.');
  }

  // ---------- ações ----------
  async function act(t, e) {
    const a = t.dataset.mp, v = t.dataset.v, c = cena();
    const sel = MP.tokens.find((x) => x.id === MP.sel);
    if (a === 'zoom') { MP.zoom = +v; refresh(); return; }
    if (a === 'ajustes') { MP.aj = !MP.aj; paintBar(); return; }
    if (a === 'mais') { MP.mais = !MP.mais; paintSide(); return; }
    if (a === 'mostrarId') { await mostrarCena(v); return; }
    if (a === 'som') { viva?.som(); paintBar(); return; }
    if (a === 'elenco') { await porNpc(v); return true; }
    if (a === 'vivas') {
      const faltam = Object.entries(CENAS_VIVAS).filter(([k]) => !MP.cenas.some((x) => x.img === 'viva:' + k));
      const rows = faltam.map(([k, d]) => ({ nome: d.nome, img: 'viva:' + k, aspecto: ASPECTO_VIVO, largura: d.largura, fog: { on: false, revela: [] } }));
      const { data, error } = await sb.from('breu_cenas').insert(rows).select();
      if (error) { toast('Não consegui criar os cenários.'); return; }
      data.forEach((d) => { if (!MP.cenas.some((x) => x.id === d.id)) MP.cenas.push(d); });
      MP.ver = data[0]?.id || MP.ver; await loadTokens(); toast('Cenários criados. Mostre aos jogadores quando quiser.'); refresh(); return;
    }
    if (a === 'tool') { MP.tool = v; paintBar(); el.querySelector('[data-mpstage]').classList.toggle('pintando', v !== 'mover'); return; }
    if (a === 'brush') { MP.brush = +v; paintBar(); return; }
    if (a === 'ver') { MP.ver = v; MP.sel = null; await loadTokens(); refresh(); return; }
    if (a === 'esconderCena') {
      const { error } = await sb.from('breu_state').upsert({ key: 'cena', value: { ativa: null, por: {} }, updated_at: new Date().toISOString() });
      if (error) { toast('Não consegui tirar a cena.'); return; }
      MP.ativa = null; toast('Os jogadores não veem mais esta cena.'); paintBar(); return;
    }
    if (a === 'mostrar') { await mostrarCena(c.id); return; }
    if (a === 'fog') {
      c.fog = { ...(c.fog || {}), on: c.fog?.on === false, revela: c.fog?.revela || [] };
      if (c.fog.on === false) MP.tool = 'mover';
      await sb.from('breu_cenas').update({ fog: c.fog }).eq('id', c.id); drawFog(); draw(); return;
    }
    if (a === 'rodada') { t.disabled = true; await novaRodada(); t.disabled = false; return; }

    if (a === 'grupo') { await porGrupo(); return; }
    if (a === 'entrar') {
      const ch = charById(v); if (!ch) return;
      const { error } = await sb.from('breu_tokens').insert({ cena_id: c.id, kind: 'pc', character_id: ch.id, owner: uid(), nome: ch.data.nome || 'Sem nome', x: 0.5, y: 0.55 });
      if (error) toast('Não consegui entrar na cena.'); else { await loadTokens(); draw(); }
      return;
    }
    if (a === 'riscar') {
      const pc = meuPc(), ch = pc && charById(pc.character_id); if (!ch) return;
      const aj = MP.tokens.filter((x) => x.kind === 'pc' && x.character_id && x.character_id !== ch.id).map((x) => charById(x.character_id)).filter(Boolean)
        .map((o) => ({ id: o.id, nome: o.data.nome || 'Alguém', raizes: R.tracosConhecidos(o.data) }));
      t.disabled = true; const r = await ctx.riscar?.(ch, aj); t.disabled = false; if (!r) return;
      const d = { raio: r.raio, forca: r.forca, forca0: r.forca, modo: r.modo, raizes: r.raizes, essencia: r.essencia, autor: ch.data.nome || '', ajuda: r.ajuda, cortes: [] };
      const { data, error } = await sb.from('breu_tokens').insert({ cena_id: c.id, kind: 'circulo', owner: uid(), nome: `Traço de ${(ch.data.nome || '').split(' ')[0]}`, x: pc.x, y: pc.y, ax: pc.x, ay: pc.y, data: d }).select().single();
      if (error) { toast('Não consegui pôr o traço no mapa.'); return; }
      if (!MP.tokens.some((x2) => x2.id === data.id)) MP.tokens.push(data);
      MP.sel = data.id; draw(); paintSide(); return;
    }
    if (a === 'circ') {
      const base = isGM() ? (sel && sel.kind !== 'circulo' ? sel : null) : meuPc();
      const x = base ? base.x : 0.5, y = base ? base.y : 0.5;
      let forca = 10;
      if (!isGM()) {
        const r = +(prompt('Qual foi o resultado da sua rolagem de Traços?', '') || 0); if (!r) return;
        const ch = ctx.charById(meuPc()?.character_id), dom = ch ? R.domIndex(ch.data) > 0 : false;
        const aceso = dom && confirm('Você tem o Dom. Gastar 1 Brasa para acender o traço? (OK = gastar, Cancelar = riscar apagado)');
        forca = aceso && r >= 10 ? r : Math.floor(r / 2);
        toast(aceso ? (r >= 10 ? `Traço aceso: força ${forca}. Avise o mestre que gastou 1 Brasa.` : `Não acendeu (precisa de 10). A Brasa se perdeu; traço apagado, força ${forca}.`) : `Traço apagado: força ${forca} (metade de ${r}).`);
        if (!forca) return;
      }
      const { data, error } = await sb.from('breu_tokens').insert({ cena_id: c.id, kind: 'circulo', owner: uid(), nome: 'Círculo', x, y, ax: x, ay: y, data: { raio: +v, forca } }).select().single();
      if (error) { toast('Não consegui traçar.'); return; }
      if (!MP.tokens.some((x2) => x2.id === data.id)) MP.tokens.push(data);
      MP.sel = data.id; draw(); paintSide(); return;
    }
    if (a === 'tiraef') { ctx.mexerNoite?.((n) => { n.efeitos = (n.efeitos || []).filter((e) => e.id !== v); }); paintSide(); return; }
    if (!sel) return;
    if (a === 'atacar') { t.disabled = true; await atacar(sel); t.disabled = false; return; }
    if (a === 'pericia') { await rolarPericia(sel); return; }
    if (a === 'levar') { const v2 = el.querySelector('[data-mp-levar]')?.value; if (v2) await levar(sel.character_id, v2); return; }
    const d = vidaDe(sel);
    if (a === 'forca') { d.forca = Math.max(0, (d.forca || 0) + +v); }
    else if (a === 'raio') { d.raio = +v; }
    else if (a === 'raiomais') { d.raio = Math.max(0.5, Math.min(12, Math.round(((d.raio ?? 1) + +v) * 2) / 2)); }
    else if (a === 'sangue') { d.sangue = Math.max(0, Math.min(d.max || 999, (d.sangue ?? d.max ?? 0) + +v)); }
    else if (a === 'forma') { await trocarForma(sel.nome); return; }
    else if (a === 'nome') { d.nomeVisto = !d.nomeVisto; sel.data = d; await sb.from('breu_tokens').update({ data: d }).eq('id', sel.id); enviar('reload', {}); draw(); paintSide(); return; }
    else if (a === 'passos') { const p = Math.max(0, sel.passos + +v); sel.passos = p; await sb.from('breu_tokens').update({ passos: p }).eq('id', sel.id); draw(); paintSide(); return; }
    else if (a === 'retrato') { ctx.efeito?.(retratoDe(sel)); return; }
    else if (a === 'retodos') { efeitoTodos(retratoDe(sel, true)); toast('A imagem abriu na tela de todos.'); return; }
    else if (a === 'visivel') {
      sel.visivel = !sel.visivel;
      await sb.from('breu_tokens').update({ visivel: sel.visivel }).eq('id', sel.id);
      enviar('reload', {}); draw(); paintSide();
      if (sel.visivel && sel.kind === 'assombro') efeitoTodos({ tipo: 'assombro', nome: sel.data?.nomeVisto ? sel.nome : '', img: grande(sel) });
      return;
    } else if (a === 'apagar') {
      const { error } = await sb.from('breu_tokens').delete().eq('id', sel.id);
      if (error) { toast('Não consegui apagar.'); return; }
      MP.tokens = MP.tokens.filter((x) => x.id !== sel.id); MP.sel = null; draw(); paintSide(); return;
    } else return;
    sel.data = d;
    const { error } = await sb.from('breu_tokens').update({ data: d }).eq('id', sel.id);
    if (error) toast('Não consegui salvar.');
    draw(); paintSide();
  }

  async function onChange(t) {
    const c = cena();
    if (t.matches('[data-mpbest]') && t.value) { const id = t.value; t.value = ''; await porAssombro(id); return true; }
    if (t.matches('[data-mphora]') || t.matches('[data-mpvento]')) {
      const fog = { ...(c.fog || {}) };
      if (t.matches('[data-mphora]')) fog.hora = t.value === '' ? null : +t.value; else fog.vento = +t.value;
      c.fog = fog; syncViva();
      await sb.from('breu_cenas').update({ fog }).eq('id', c.id);
      return true;
    }
    if (t.dataset.mplarg) {
      const v = Math.max(5, Math.min(400, +t.value || 30));
      await sb.from('breu_cenas').update({ largura: v }).eq('id', t.dataset.mplarg);
      const cc = MP.cenas.find((x) => x.id === t.dataset.mplarg); if (cc) cc.largura = v;
      refresh(); return true;
    }
    return false;
  }

  async function onSubmit(f) {
    const k = f.dataset.mpform; if (!k) return false;
    const c = cena();
    if (k === 'npc') {
      const nome = f.nome.value.trim(); if (!nome) return true;
      const { error } = await sb.from('breu_tokens').insert({ cena_id: c.id, kind: 'npc', nome, img: fotoNpc(nome), x: 0.5, y: 0.5, ax: 0.5, ay: 0.5, visivel: true });
      if (error) toast('Não consegui pôr a pessoa.'); else { f.reset(); await loadTokens(); draw(); }
      return true;
    }
    if (k === 'cena') {
      const file = f.img.files[0]; if (!file) return true;
      MP.busy = true; refresh();
      try {
        const { blob, aspecto } = await reduzir(file, 2000);
        const path = `cenas/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
        const up = await sb.storage.from('breu').upload(path, blob, { contentType: 'image/webp', upsert: false });
        if (up.error) throw up.error;
        const url = sb.storage.from('breu').getPublicUrl(path).data.publicUrl;
        const { data, error } = await sb.from('breu_cenas').insert({ nome: f.nome.value.trim() || 'Cena', img: url, aspecto, largura: Math.max(5, Math.min(400, +f.largura.value || 30)) }).select().single();
        if (error) throw error;
        if (!MP.cenas.some((x) => x.id === data.id)) MP.cenas.push(data);
        MP.ver = data.id; MP.tokens = []; toast('Cena criada. Ela só aparece para os jogadores quando você mostrar.');
      } catch (err) { console.error(err); toast('Não consegui criar a cena.'); }
      MP.busy = false; refresh();
      return true;
    }
    return false;
  }

  // ---------- o que o guia do mestre aperta ----------
  // procura um lugar vazio perto de (cx, cy), longe das outras peças
  function lugarLivre(cx, cy, raio, extra = []) {
    const a = cena()?.aspecto || 0.667, ocup = [...MP.tokens.filter((t) => t.kind !== 'circulo').map((t) => [t.x, t.y]), ...extra];
    let best = { x: cx, y: cy }, bd = -1;
    for (let i = 0; i < 80; i++) {
      const ang = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * raio;
      const x = Math.max(0.06, Math.min(0.94, cx + Math.cos(ang) * r)), y = Math.max(0.08, Math.min(0.92, cy + (Math.sin(ang) * r) / a));
      const d = ocup.length ? Math.min(...ocup.map(([ox, oy]) => Math.hypot(x - ox, (y - oy) * a))) - Math.hypot(x - cx, (y - cy) * a) * 0.15 : 1 - Math.hypot(x - cx, y - cy);
      if (d > bd) { bd = d; best = { x, y }; }
    }
    return best;
  }
  const cenaDe = (key) => MP.cenas.find((c) => c.img === 'viva:' + key) || null;
  async function garantirCena(key) {
    let c = cenaDe(key); if (c) return c;
    const d = CENAS_VIVAS[key]; if (!d) return null;
    const { data, error } = await sb.from('breu_cenas').insert({ nome: d.nome, img: 'viva:' + key, aspecto: ASPECTO_VIVO, largura: d.largura, fog: { on: false, revela: [] } }).select().single();
    if (error) { toast('Não consegui criar o cenário.'); return null; }
    if (!MP.cenas.some((x) => x.id === data.id)) MP.cenas.push(data);
    return data;
  }
  async function verCena(id) { if (MP.ver === id) return; MP.ver = id; MP.sel = null; await loadTokens(); refresh(); }
  async function mostrarCena(id) {
    // mostrar uma cena chama todo mundo para ela, inclusive quem estava separado
    const { error } = await sb.from('breu_state').upsert({ key: 'cena', value: { ativa: id, por: {} }, updated_at: new Date().toISOString() });
    if (error) { toast('Não consegui mostrar a cena.'); return false; }
    MP.ativa = id; MP.por = {};
    if (MP.ver !== id) await verCena(id); else { paintBar(); ctx.onCenas?.(); }
    await gentePadrao(id);
    toast('Os jogadores agora veem: ' + (MP.cenas.find((c) => c.id === id)?.nome || 'a cena') + '.');
    return true;
  }
  // a gente da vila entra no seu lugar na primeira vez que a cena vai ao ar (uma vez só: depois o mestre mexe à vontade)
  async function gentePadrao(id) {
    const c = MP.cenas.find((x) => x.id === id); const lista = c && NPC_LUGAR[c.img];
    if (!lista || c.fog?.npcs) return;
    const tem = new Set(MP.tokens.filter((x) => x.cena_id === id && x.kind === 'npc').map((x) => semAcento(x.nome)));
    const novos = lista.filter(([n]) => !tem.has(semAcento(n))).map(([nome, x, y, esc]) => ({ cena_id: id, kind: 'npc', nome, img: fotoNpc(nome), x, y, ax: x, ay: y, visivel: !esc }));
    if (novos.length) await sb.from('breu_tokens').insert(novos);
    c.fog = { ...(c.fog || {}), npcs: true };
    await sb.from('breu_cenas').update({ fog: c.fog }).eq('id', id);
    await loadTokens(); draw(); paintSide(); enviar('reload', {});
    const esc = novos.filter((n) => !n.visivel).length;
    if (novos.length) toast(`${novos.length} pessoas da vila já estão no lugar delas.${esc ? ` ${esc} entraram escondidas: só aparecem quando você apertar Mostrar.` : ''}`);
  }
  async function esconderCena() {
    await sb.from('breu_state').upsert({ key: 'cena', value: { ativa: null, por: {} }, updated_at: new Date().toISOString() });
    MP.ativa = null; MP.por = {}; paintBar(); ctx.onCenas?.();
  }
  // leva um personagem sozinho para outra cena: só ele passa a ver aquela cena
  async function levar(charId, cenaId) {
    const ch = charById(charId), alvo = MP.cenas.find((c) => c.id === cenaId); if (!ch || !alvo) return;
    MP.por = { ...(MP.por || {}) };
    if (cenaId === MP.ativa) delete MP.por[charId]; else MP.por[charId] = cenaId;
    const { error } = await sb.from('breu_state').upsert({ key: 'cena', value: { ativa: MP.ativa, por: MP.por }, updated_at: new Date().toISOString() });
    if (error) { toast('Não consegui levar.'); return; }
    // a peça sai das outras cenas e entra na nova, no meio
    await sb.from('breu_tokens').delete().eq('character_id', charId).neq('cena_id', cenaId);
    const { data: ja } = await sb.from('breu_tokens').select('id').eq('character_id', charId).eq('cena_id', cenaId);
    if (!ja?.length) { const x = 0.45 + Math.random() * 0.1, y = 0.55 + Math.random() * 0.1; await sb.from('breu_tokens').insert({ cena_id: cenaId, kind: 'pc', character_id: charId, owner: ch.owner, nome: ch.data.nome || 'Sem nome', x, y, ax: x, ay: y, passos: S.mesa?.passos || 6 }); }
    MP.sel = null; await loadTokens(); draw(); paintSide(); ctx.onCenas?.();
    toast(`${ch.data.nome} foi para ${alvo.nome}. Só ${ch.data.nome} vê essa cena; clique nela no topo para acompanhar.`);
  }
  const separados = () => Object.entries(MP.por || {}).map(([cid, sc]) => ({ ch: charById(cid), cena: sc })).filter((x) => x.ch);
  async function porGrupo() {
    const c = cena(); if (!c) return;
    const naCena = new Set(MP.tokens.filter((x) => x.kind === 'pc').map((x) => x.character_id));
    const faltam = S.chars.filter((ch) => ch.status === 'aprovado' && !(S.mesa?.ausentes || []).includes(ch.id) && !naCena.has(ch.id));
    if (!faltam.length) { toast('O grupo já está na cena.'); return; }
    // o grupo entra junto, perto do centro de baixo
    const usados = [];
    const rows = faltam.map((ch) => { const { x, y } = lugarLivre(0.5, 0.62, 0.12, usados); usados.push([x, y]); return { cena_id: c.id, kind: 'pc', character_id: ch.id, owner: ch.owner, nome: ch.data.nome || 'Sem nome', x, y, ax: x, ay: y, passos: S.mesa?.passos || 6 }; });
    const { error } = await sb.from('breu_tokens').insert(rows);
    if (error) toast('Não consegui colocar o grupo.'); else { await loadTokens(); draw(); paintSide(); toast('O grupo entrou na cena.'); }
  }
  async function porNpc(nome) {
    const c = cena(); if (!c) return;
    const ja = MP.tokens.find((x) => x.kind === 'npc' && semAcento(x.nome) === semAcento(nome));
    if (ja && !ja.visivel) { ja.visivel = true; await sb.from('breu_tokens').update({ visivel: true }).eq('id', ja.id); enviar('reload', {}); MP.sel = ja.id; draw(); paintSide(); toast(nome + ' apareceu para os jogadores.'); return; }
    if (ja) { MP.sel = ja.id; draw(); paintSide(); toast(nome + ' já está no mapa: selecionei a peça.'); return; }
    const { x, y } = lugarLivre(0.5, 0.42, 0.26);
    const { error } = await sb.from('breu_tokens').insert({ cena_id: c.id, kind: 'npc', nome, img: fotoNpc(nome), x, y, ax: x, ay: y, visivel: true });
    if (error) toast('Não consegui pôr a pessoa.'); else { await loadTokens(); draw(); paintSide(); toast(nome + ' entrou no mapa. Os jogadores veem ??.'); }
  }
  async function porAssombro(id) {
    const c = cena(); if (!c) return;
    const b = M.BESTIARIO.find((x) => x.id === id); if (!b) return;
    const n = MP.tokens.filter((x) => x.data?.best === b.id).length;
    const sel = MP.tokens.find((x) => x.id === MP.sel);
    // sem peça escolhida, entra na borda do mapa, fora da vila
    const ang = Math.random() * Math.PI * 2, x = sel ? Math.min(0.97, sel.x + 0.05) : 0.5 + Math.cos(ang) * 0.44, y = sel ? sel.y : 0.5 + Math.sin(ang) * 0.42;
    const { data: novo, error } = await sb.from('breu_tokens').insert({ cena_id: c.id, kind: 'assombro', nome: b.nome + (n ? ' ' + (n + 1) : ''), img: b.img || `img/ass/${b.id}.webp`, x, y, ax: x, ay: y, passos: 6, visivel: false, data: { best: b.id, sangue: b.sangue, max: b.sangue } }).select().single();
    if (error) toast('Não consegui pôr o Assombro.'); else { await loadTokens(); MP.sel = novo?.id || MP.sel; draw(); paintSide(); toast(b.nome + ' está no mapa, escondido. Arraste e revele quando aparecer.'); }
  }
  async function revelarAssombro(id) {
    const t = MP.tokens.find((x) => x.kind === 'assombro' && x.data?.best === id && !x.visivel);
    if (!t) { toast('Não há ' + (M.BESTIARIO.find((b) => b.id === id)?.nome || 'Assombro') + ' escondido nesta cena. Ponha um primeiro.'); return; }
    t.visivel = true; await sb.from('breu_tokens').update({ visivel: true }).eq('id', t.id);
    efeitoTodos({ tipo: 'assombro', nome: t.data?.nomeVisto ? t.nome : '', img: grande(t) });
    enviar('reload', {}); MP.sel = t.id; draw(); paintSide(); toast(t.nome + ' apareceu para os jogadores.');
  }
  async function trocarForma(nome) {
    const t = MP.tokens.find((x) => x.kind === 'npc' && semAcento(x.nome) === semAcento(nome));
    const alt = formaDe(nome);
    if (!t || !alt) { toast(t ? 'A imagem da forma verdadeira ainda não chegou.' : nome + ' não está nesta cena.'); return; }
    t.img = t.img === alt ? fotoNpc(t.nome) : alt;
    await sb.from('breu_tokens').update({ img: t.img }).eq('id', t.id); enviar('reload', {}); MP.sel = t.id; draw(); paintSide();
    // a revelação: o retrato grande abre na tela de todo mundo, rasgando
    if (t.img === alt) efeitoTodos({ tipo: 'forma', img: alt.replace('img/tok/', 'img/npc/'), nome: t.data?.nomeVisto ? t.nome : '' });
  }
  async function novaRodada() {
    const c = cena(); if (!c) return;
    await Promise.all(MP.tokens.filter((x) => x.kind === 'pc' || x.kind === 'npc' || x.kind === 'assombro').map((x) => { x.ax = x.x; x.ay = x.y; return sb.from('breu_tokens').update({ ax: x.x, ay: x.y }).eq('id', x.id); }));
    c.rodada = (c.rodada || 1) + 1;
    await sb.from('breu_cenas').update({ rodada: c.rodada }).eq('id', c.id);
    ctx.mexerNoite?.((n) => { C.limparEfeitos(n, 'rodada'); if (n.ordem) n.ordem.vez = 0; });
    draw(); paintBar(); toast(`Rodada ${c.rodada}: todos podem andar de novo.`);
  }
  async function curarPeca(id, n) {
    const t = MP.tokens.find((x) => x.id === id); if (!t) return null;
    const d = vidaDe(t); d.sangue = Math.min(d.max ?? 999, (d.sangue ?? 0) + n); t.data = d;
    await sb.from('breu_tokens').update({ data: d }).eq('id', id); draw(); paintSide();
    return { t, sangue: d.sangue, max: d.max };
  }
  // o golpe de um jogador chega pela rolagem: o app do mestre tira o Sangue do bicho (uma vez por golpe)
  async function ferirAssombro(id, n, rid) {
    const t = MP.tokens.find((x) => x.id === id); if (!t) return null;
    const d = { ...(t.data || {}) }, golpes = d.golpes || [];
    if (rid && golpes.includes(rid)) return null;
    if (rid) d.golpes = [...golpes.slice(-30), rid];
    const couro = C.fichaDe(t)?.couro || 0; n = Math.max(0, n - couro);
    const v = vidaDe(t); d.max = v.max; const antes = v.sangue ?? v.max ?? 0; d.sangue = Math.max(0, antes - n); t.data = d;
    await sb.from('breu_tokens').update({ data: d }).eq('id', id);
    draw(); paintSide();
    return { t, antes, sangue: d.sangue, max: d.max, couro, dano: n };
  }
  const api = {
    ferirAssombro, curarPeca, novaRodada, enviar, vidaDe, selecionar: (id) => { if (!MP.tokens.some((x) => x.id === id)) return; MP.sel = id; draw(); paintSide(); },
    setMesa: (v) => { MP.mesa = v; }, efeitoTodos, levar, separados, minhaCena, cenas: () => MP.cenas, ativa: () => MP.ativa, ver: () => MP.ver, cena, cenaDe, garantirCena, verCena, mostrarCena, esconderCena,
    porGrupo, porNpc, npcEscondido: (nome) => MP.tokens.some((x) => x.kind === 'npc' && !x.visivel && semAcento(x.nome) === semAcento(nome)), porAssombro, revelarAssombro, trocarForma, formaDe, tokens: () => MP.tokens,
    temNpc: (nome) => MP.tokens.some((x) => x.kind === 'npc' && semAcento(x.nome) === semAcento(nome)),
    grupoFalta: () => { const na = new Set(MP.tokens.filter((x) => x.kind === 'pc').map((x) => x.character_id)); return S.chars.filter((ch) => ch.status === 'aprovado' && !(S.mesa?.ausentes || []).includes(ch.id) && !na.has(ch.id)).length; },
    stageHtml, barHtml, sideHtml, addHtml, listaCenas, formNovaCena, paintBar, paintSide, loaded: () => MP.loaded,
  };

  async function delCena(id) {
    if (!confirm('Apagar esta cena e tudo o que está nela?')) return;
    const { error } = await sb.from('breu_cenas').delete().eq('id', id);
    if (error) { toast('Não consegui apagar.'); return; }
    MP.cenas = MP.cenas.filter((c) => c.id !== id);
    if (MP.ver === id) { MP.ver = MP.cenas.at(-1)?.id || null; await loadTokens(); }
    refresh();
  }

  return {
    view, mount, redraw: () => { draw(); syncViva(); }, onCena, onToken, onAtiva, onChange, onSubmit, load, api,
    unmount() { el = null; viva?.destruir(); viva = null; },
    async click(e) {
      const t = e.target.closest('[data-mp]'); if (!t) return false;
      e.preventDefault();
      if (t.dataset.mp === 'delcena') { await delCena(t.dataset.v); return true; }
      await act(t, e); return true;
    },
  };
}

// reduz a imagem no navegador antes de enviar (o ChatGPT entrega PNG pesado)
function reduzir(file, max) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      cv.toBlob((b) => (b ? ok({ blob: b, aspecto: cv.height / cv.width }) : fail(new Error('blob'))), 'image/webp', 0.86);
      URL.revokeObjectURL(img.src);
    };
    img.onerror = fail;
    img.src = URL.createObjectURL(file);
  });
}
