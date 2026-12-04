// Os sons da sessão presencial: o mestre aperta na tela dele, o som sai na TV.
// Trilhas de fundo repetem e trocam com transição suave; efeitos tocam por cima.
// Durante um vídeo, a trilha baixa sozinha e volta no fim.
export const FAIXAS = [
  { k: 'tema', nome: 'Tema da noite', dica: 'chegada, abertura da mesa', loop: true },
  { k: 'respiro', nome: 'Respiro', dica: 'casa de farinha, conversa', loop: true },
  { k: 'horamorta', nome: 'Hora Morta', dica: 'tensão, a Corcunda escuta', loop: true },
  { k: 'luta', nome: 'Luta com a bordadeira', dica: 'Celeste e Zeca', loop: true },
  { k: 'combate', nome: 'Combate', dica: 'Roladores, encurralados', loop: true },
  { k: 'antes', nome: 'Fuga dos bichos', dica: 'batida rápida, a fuga para as fendas', loop: true },
  { k: 'aurora', nome: 'Aurora', dica: 'o sol nasce (toca uma vez)', loop: false },
  { k: 'fim', nome: 'Encerramento', dica: 'a frase de cada um', loop: true },
];
export const EFEITOS = [
  { k: 'linha', nome: 'A linha' }, { k: 'fenda', nome: 'Fenda' }, { k: 'bicho', nome: 'Bicho' },
  { k: 'bordadeira', nome: 'Bordadeira' }, { k: 'cai', nome: 'Alguém cai' },
];
const V = 1;
const urlT = (k) => `som/t-${k}.mp3?v=${V}`, urlE = (k) => `som/e-${k}.mp3?v=${V}`;
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

export function criarSom(ctx) {
  const { S, sb, esc } = ctx;
  const estado = () => S.som || { amb: null, ef: null, vol: 0.8 };
  async function salvar(v) {
    S.som = v; pintar(); ctx.mudou?.();
    const { error } = await sb.from('breu_state').upsert({ key: 'som', value: v, updated_at: new Date().toISOString() });
    if (error) ctx.toast?.('Não consegui mandar o som para a TV.');
  }

  // ---------- o painel do mestre ----------
  function painelHtml() {
    const s = estado(), tocando = s.amb?.k;
    return `<div class="sm" data-som-painel>
      <p class="ms-dica">O som sai na TV (abra a tela da TV e toque em "Ligar o telão"). As trilhas repetem até você trocar; durante um vídeo elas baixam sozinhas.</p>
      <div class="sm-grade">${FAIXAS.map((f) => `<button class="sm-f ${tocando === f.k ? 'on' : ''}" data-som="${f.k}" aria-pressed="${tocando === f.k}"><b>${tocando === f.k ? '■ ' : '▶ '}${esc(f.nome)}</b><small>${esc(f.dica)}</small></button>`).join('')}</div>
      <button class="btn sm block sm-parar" data-som="parar" ${tocando ? '' : 'disabled'}>Silêncio (a trilha some devagar)</button>
      <span class="lbl sm-lbl">Efeitos, por cima da trilha</span>
      <div class="sm-efs">${EFEITOS.map((e) => `<button class="btn sm" data-som-ef="${e.k}">${esc(e.nome)}</button>`).join('')}</div>
      <label class="sm-vol"><span class="lbl">Volume na TV</span><input type="range" min="0" max="100" step="5" value="${Math.round((s.vol ?? 0.8) * 100)}" data-som-vol></label>
    </div>`;
  }
  function pintar() { const p = document.querySelector('[data-som-painel]'); if (p) p.outerHTML = painelHtml(); }
  async function click(e) {
    const b = e.target.closest('[data-som],[data-som-ef]'); if (!b) return false;
    e.preventDefault();
    const s = { ...estado() };
    if (b.dataset.somEf) { s.ef = { k: b.dataset.somEf, id: uuid(), em: Date.now() }; await salvar(s); return true; }
    const k = b.dataset.som;
    s.amb = k === 'parar' || s.amb?.k === k ? null : { k, id: uuid() };
    await salvar(s); return true;
  }
  let volT = null;
  function change(e) {
    const r = e.target.closest('[data-som-vol]'); if (!r) return false;
    clearTimeout(volT); volT = setTimeout(() => salvar({ ...estado(), vol: +r.value / 100 }), 250);
    return true;
  }

  // ---------- a TV toca ----------
  let ligado = false, atual = null, saindo = [], efVisto = null, ambId = null;
  const naTV = () => ctx.route().name === 'tv';
  const alvo = () => (estado().vol ?? 0.8) * (document.body.classList.contains('vendo-video') ? 0.12 : 1);
  function fade(a, para, ms, fim) {
    const de = a.volume, t0 = performance.now();
    clearInterval(a._f);
    a._f = setInterval(() => {
      const p = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, de + (para - de) * p));
      if (p >= 1) { clearInterval(a._f); a._f = null; fim?.(); }
    }, 50);
  }
  function tocarAmb(amb) {
    if (atual) { const velho = atual; saindo.push(velho); fade(velho, 0, 2500, () => { velho.pause(); saindo = saindo.filter((x) => x !== velho); }); atual = null; }
    if (!amb) return;
    const f = FAIXAS.find((x) => x.k === amb.k); if (!f) return;
    const a = new Audio(urlT(f.k)); a.loop = f.loop; a.volume = 0;
    a.play().then(() => fade(a, alvo(), 2500)).catch(() => {});
    a.addEventListener('ended', () => { if (atual === a) atual = null; });
    atual = a;
  }
  function onSom(v) {
    S.som = v || null;
    if (!naTV()) { pintar(); ctx.mudou?.(); return; }
    if (!ligado) return;
    const s = estado();
    if ((s.amb?.id || null) !== ambId) { ambId = s.amb?.id || null; tocarAmb(s.amb); }
    else if (atual && !atual._f) atual.volume = alvo();
    if (s.ef?.id && s.ef.id !== efVisto) {
      efVisto = s.ef.id;
      if (Date.now() - (s.ef.em || 0) < 15000) { const a = new Audio(urlE(s.ef.k)); a.volume = Math.min(1, (s.vol ?? 0.8) * 1.1); a.play().catch(() => {}); }
    }
  }
  // a trilha acompanha o vídeo: baixa quando ele começa, volta quando ele acaba
  let duck = null;
  function ligar() {
    if (ligado) return; ligado = true;
    efVisto = estado().ef?.id || null; // um efeito antigo não toca ao ligar
    [...FAIXAS.map((f) => urlT(f.k)), ...EFEITOS.map((e) => urlE(e.k))].forEach((u) => fetch(u, { cache: 'force-cache' }).catch(() => {}));
    onSom(S.som);
    clearInterval(duck);
    duck = setInterval(() => { if (atual && !atual._f) { const v = alvo(); if (Math.abs(atual.volume - v) > 0.02) fade(atual, v, 900); } }, 400);
  }
  // atalhos para a prancha do mestre
  const tocar = (k) => { const s = { ...estado() }; s.amb = !k || k === 'parar' ? null : { k, id: uuid() }; return salvar(s); };
  const efeito = (k) => salvar({ ...estado(), ef: { k, id: uuid(), em: Date.now() } });
  const tocando = () => estado().amb?.k || null;
  const nome = (k) => FAIXAS.find((f) => f.k === k)?.nome || EFEITOS.find((e) => e.k === k)?.nome || k;
  return { painelHtml, click, change, onSom, ligar, tocar, efeito, tocando, nome };
}
