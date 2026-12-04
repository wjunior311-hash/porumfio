// A mesa presencial: a tela do projetor, que vira o tabuleiro em cima da mesa.
// O tabuleiro fica no meio, longe das bordas (onde as mãos fazem sombra);
// em volta, o lugar de cada jogador, virado para quem senta ali.
export const LUGARES = [
  ['b1', 'Embaixo, à esquerda'], ['b2', 'Embaixo, no meio'], ['b3', 'Embaixo, à direita'],
  ['t1', 'Em cima, à esquerda'], ['t2', 'Em cima, no meio'], ['t3', 'Em cima, à direita'],
  ['e', 'Cabeceira esquerda'], ['d', 'Cabeceira direita'],
];

export function criarPresencial(ctx) {
  const { S, esc, MAPA, sb } = ctx;
  let ro = null, arr = null;
  const ROT = { t: 180, e: 90, d: -90, b: 0 };
  const PADRAO = { b1: { x: 25, y: 91 }, b2: { x: 50, y: 91 }, b3: { x: 75, y: 91 }, t1: { x: 25, y: 9 }, t2: { x: 50, y: 9 }, t3: { x: 75, y: 9 }, e: { x: 6, y: 50 }, d: { x: 94, y: 50 } };
  // o desenho da mesa na prancha do mestre: arrastar e girar os lugares dali
  document.addEventListener('click', async (e) => {
    const g = e.target.closest('[data-mini-girar]'); if (!g) return;
    e.stopPropagation(); const k = g.dataset.miniGirar, p = posDe(k) || { ...PADRAO[k], r: ROT[k[0]] ?? 0 };
    setPos(k, { ...p, r: ((p.r || 0) + 90) % 360 }); repMini(); await salvar();
  }, true);
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-mini-girar]')) return;
    const el = e.target.closest('[data-mini]'), root = el?.closest('[data-pj-mini]'); if (!el || !root) return;
    e.preventDefault();
    const k = el.dataset.mini, box = root.getBoundingClientRect(), ini = posDe(k) || { ...PADRAO[k], r: ROT[k[0]] ?? 0 }, sx = e.clientX, sy = e.clientY;
    const mover = (ev) => { const x = Math.max(3, Math.min(97, ini.x + ((ev.clientX - sx) / box.width) * 100)), y = Math.max(3, Math.min(97, ini.y + ((ev.clientY - sy) / box.height) * 100)); setPos(k, { ...ini, x, y }); el.style.left = x + '%'; el.style.top = y + '%'; };
    const soltar = async () => { removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); await salvar(); };
    addEventListener('pointermove', mover); addEventListener('pointerup', soltar);
  });
  function repMini() { const m = document.querySelector('[data-pj-mini]'); if (!m) return; const t = document.createElement('div'); t.innerHTML = configHtml(); const n = t.querySelector('[data-pj-mini]'); if (n) m.replaceWith(n); }
  const posDe = (k) => conf().pos?.[k];

  const conf = () => S.mesa?.proj || {};
  const ativos = () => S.chars.filter((c) => c.status === 'aprovado' && !(S.mesa?.ausentes || []).includes(c.id));
  // quem senta onde: o que o mestre escolheu; quem sobrou vai ocupando os lugares livres
  function lugares() {
    const esc0 = conf().lugares || {}, out = {}, usados = new Set();
    for (const [k] of LUGARES) { const id = esc0[k]; if (id && ativos().some((c) => c.id === id) && !usados.has(id)) { out[k] = id; usados.add(id); } }
    const livres = ativos().filter((c) => !usados.has(c.id));
    for (const [k] of LUGARES) { if (out[k] || esc0[k] === '-') continue; const c = livres.shift(); if (c) out[k] = c.id; }
    return out;
  }

  function cartao(k, id) {
    const p = posDe(k), livre = p ? ` livre" style="left:${p.x}%;top:${p.y}%;transform:translate(-50%,-50%) rotate(${p.r || 0}deg)` : '';
    const c = S.chars.find((x) => x.id === id); if (!c) return `<div class="pj-lugar vazio" data-lugar="${k}"></div>`;
    const b = ctx.barras(c), t = S.noite?.grupo?.[c.id] || { sangue: b.sangue, prumo: b.prumo, brasa: b.brasa, pavor: 0 };
    const est = ctx.estadoDe(c);
    const o = S.noite?.ordem, vez = o?.lista?.[o.vez]?.id === 'pc:' + c.id;
    const barra = (cls, v, max, lbl) => `<div class="pj-bar ${cls}"><span>${lbl}</span><i><b style="width:${max ? Math.max(0, Math.min(100, (v / max) * 100)) : 0}%"></b></i><em>${v}<small>/${max}</small></em></div>`;
    const pips = (n, max) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    const quem = S.members?.find((m) => m.user_id === c.owner)?.display_name || '';
    return `<div class="pj-lugar ${est} ${vez ? 'vez' : ''}${livre}" data-lugar="${k}">${ctx.podeArrumar?.() ? `<button class="pj-girar" data-pj-girar="${k}" title="Girar o cartão" aria-label="Girar o cartão">⟳</button>` : ''}
      <span class="pj-foto"><img src="${esc(ctx.picChar(c))}" alt=""></span>
      <div class="pj-info">
        <div class="pj-nome"><b>${esc(c.data.nome?.split(' ')[0] || '')}</b>${quem ? `<small>${esc(quem)}</small>` : ''}${vez ? '<em class="pj-vez">É a sua vez</em>' : est === 'caido' ? '<em>Caído</em>' : est === 'panico' ? '<em>Em pânico</em>' : est === 'ferido' ? '<em>Ferido</em>' : ''}</div>
      </div></div>`;
  }

  function lugaresHtml(lado) {
    const L = lugares();
    if (lado === 'livre') return LUGARES.filter(([k]) => posDe(k) && L[k]).map(([k]) => cartao(k, L[k])).join('');
    return LUGARES.filter(([k]) => (k[0] === lado || k === lado) && !(posDe(k) && L[k])).map(([k]) => cartao(k, L[k])).join('');
  }

  // antes da cena da vila (o capítulo de abertura e o vídeo), a mesa mostra só o logo do Breu, grande
  const logoProj = () => (S.mesa?.passo ?? 0) === 0;
  function view() {
    MAPA.api.setMesa(true);
    if (!MAPA.api.loaded()) { MAPA.load().then(() => ctx.rerender()); return '<div class="proj"><p class="pj-espera">Abrindo a mesa…</p></div>'; }
    const c = MAPA.api.cena(), k = conf();
    return `<div class="proj ${k.grade === false ? '' : 'grade'} ${logoProj() ? 'logo' : ''}" data-mproot style="--pm:${k.margem ?? 2}vmin">
      <div class="pj-lado pj-cima" data-pj-lado="t">${lugaresHtml('t')}</div>
      <div class="pj-lado pj-esq" data-pj-lado="e">${lugaresHtml('e')}</div>
      <div class="pj-tab">${c ? MAPA.api.stageHtml() : '<div class="pj-espera">A mesa está escura.</div>'}</div>
      <div class="pj-lado pj-dir" data-pj-lado="d">${lugaresHtml('d')}</div>
      <div class="pj-lado pj-baixo" data-pj-lado="b">${lugaresHtml('b')}</div>
      <div class="pj-livres" data-pj-lado="livre">${lugaresHtml('livre')}</div>
      <div class="pj-logo" aria-hidden="true"><img src="img/logo-principal.webp" alt=""></div>
      <button class="pj-cheia" data-pj-cheia title="Ocupa a tela inteira: some a barra do Windows e o navegador. Para sair, Esc.">⛶ Tela cheia</button>
    </div>`;
  }

  // a grade de passos em cima do cenário: as casas onde as peças param
  function grade() {
    const st = document.querySelector('.proj [data-mpstage]'), c = MAPA.api.cena();
    if (!st || !c) return;
    let g = st.querySelector('.pj-grade');
    if (!g) { g = document.createElement('div'); g.className = 'pj-grade'; st.insertBefore(g, st.querySelector('[data-mptoks]')); }
    const p = st.clientWidth / (c.largura || 30);
    g.style.backgroundSize = `${p}px ${p}px`;
  }

  // o mestre arruma os lugares direto na tela do projetor: arrastar move, ⟳ gira
  async function salvar() { if (!ctx.podeArrumar?.()) return; await sb.from('breu_state').upsert({ key: 'mesa', value: S.mesa, updated_at: new Date().toISOString() }); }
  function setPos(k, v) { S.mesa ||= {}; const p = { ...(S.mesa.proj || {}) }; p.pos = { ...(p.pos || {}), [k]: v }; S.mesa.proj = p; }
  function arrumar(root) {
    root.addEventListener('click', async (e) => {
      const g = e.target.closest('[data-pj-girar]'); if (!g) return;
      e.stopPropagation(); const k = g.dataset.pjGirar, el = g.closest('.pj-lugar'), box = root.getBoundingClientRect(), r = el.getBoundingClientRect();
      const p = posDe(k) || { x: ((r.left + r.width / 2 - box.left) / box.width) * 100, y: ((r.top + r.height / 2 - box.top) / box.height) * 100, r: ROT[k[0]] ?? 0 };
      setPos(k, { ...p, r: ((p.r || 0) + 90) % 360 }); pintar(); await salvar();
    });
    root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-pj-girar]')) return;
      const el = e.target.closest('.pj-lugar:not(.vazio)'); if (!el) return;
      e.preventDefault();
      const k = el.dataset.lugar, box = root.getBoundingClientRect(), r = el.getBoundingClientRect();
      const ini = posDe(k) || { x: ((r.left + r.width / 2 - box.left) / box.width) * 100, y: ((r.top + r.height / 2 - box.top) / box.height) * 100, r: ROT[k[0]] ?? 0 };
      if (!posDe(k)) { setPos(k, ini); pintar(); }
      const sx = e.clientX, sy = e.clientY;
      arr = { k, ini, el: root.querySelector(`.pj-lugar[data-lugar="${k}"]`), box };
      arr.el?.classList.add('arrastando');
      const mover = (ev) => {
        const x = Math.max(3, Math.min(97, ini.x + ((ev.clientX - sx) / box.width) * 100)), y = Math.max(3, Math.min(97, ini.y + ((ev.clientY - sy) / box.height) * 100));
        setPos(k, { ...ini, x, y }); if (arr.el) { arr.el.style.left = x + '%'; arr.el.style.top = y + '%'; }
      };
      const soltar = async () => { removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); arr?.el?.classList.remove('arrastando'); arr = null; await salvar(); };
      addEventListener('pointermove', mover); addEventListener('pointerup', soltar);
    });
  }

  function mount() {
    ro?.disconnect();
    const raiz = document.querySelector('.proj');
    raiz?.querySelector('[data-pj-cheia]')?.addEventListener('click', () => document.documentElement.requestFullscreen?.().catch(() => {}));
    if (raiz && ctx.podeArrumar?.() && !raiz.dataset.arruma) { raiz.dataset.arruma = '1'; arrumar(raiz); }
    const st = document.querySelector('.proj [data-mpstage]');
    if (st) { ro = new ResizeObserver(grade); ro.observe(st); grade(); }
    document.documentElement.classList.add('modo-proj');
  }
  function unmount() { ro?.disconnect(); ro = null; document.documentElement.classList.remove('modo-proj'); }

  // atualiza só os lugares (vida, vez da luta), sem mexer no tabuleiro
  function pintar() {
    const r = document.querySelector('.proj'); if (!r || arr) return;
    for (const lado of ['t', 'b', 'e', 'd', 'livre']) { const el = r.querySelector(`[data-pj-lado="${lado}"]`); if (el) el.innerHTML = lugaresHtml(lado); }
    const k = conf(); r.style.setProperty('--pm', (k.margem ?? 2) + 'vmin'); r.classList.toggle('grade', k.grade !== false); r.classList.toggle('logo', logoProj());
    grade();
  }

  // o painel do mestre: quem senta onde, tamanho dos círculos, margem
  function configHtml() {
    const L = lugares(), k = conf();
    return `<div class="ms-proj"><span class="lbl">A mesa presencial (projetor)</span>
      <p class="ms-dica">Abra <b>#/projetor</b> na janela que vai para o projetor. Ajuste aqui: muda lá na hora.</p>
      <p class="ms-dica"><b>Onde cada um senta:</b> arraste os nomes no desenho da mesa. Toque no ⟳ para virar o cartão para quem senta daquele lado.</p>
      <div class="pj-mini" data-pj-mini>${Object.entries(L).filter(([, id]) => id).map(([kk, id]) => {
        const c = S.chars.find((x) => x.id === id); if (!c) return '';
        const p = posDe(kk) || { ...PADRAO[kk], r: ROT[kk[0]] ?? 0 };
        return `<div class="pj-mchip" data-mini="${kk}" style="left:${p.x}%;top:${p.y}%;transform:translate(-50%,-50%) rotate(${p.r || 0}deg)"><button data-mini-girar="${kk}" aria-label="Girar">⟳</button><img src="${esc(ctx.picChar(c))}" alt=""><b>${esc(c.data.nome.split(' ')[0])}</b></div>`;
      }).join('')}<span class="pj-mtab">mesa</span></div>
      <div class="ms-projl">${LUGARES.map(([key, n]) => `<label><span>${n}</span><select data-proj-lugar="${key}"><option value="-" ${L[key] ? '' : 'selected'}>Ninguém</option>${ativos().map((c) => `<option value="${c.id}" ${L[key] === c.id ? 'selected' : ''}>${esc(c.data.nome)}</option>`).join('')}</select></label>`).join('')}</div>
      <label class="ms-projr"><span>Tamanho dos NPCs e Assombros: <b>${Math.round((k.bon ?? 3) * 100)}%</b></span><input type="range" min="100" max="500" step="10" value="${Math.round((k.bon ?? 3) * 100)}" data-proj="bon"></label>
      <label class="ms-projr"><span>Círculo das peças: <b>${k.anel ?? 90}px</b></span><input type="range" min="40" max="220" step="5" value="${k.anel ?? 90}" data-proj="anel"></label>
      <label class="ms-projr"><span>Margem até a borda da mesa: <b>${k.margem ?? 2}</b></span><input type="range" min="0" max="25" step="1" value="${k.margem ?? 2}" data-proj="margem"></label>
      <p class="ms-dica">Na tela do projetor, arraste os cartões dos jogadores para onde quiser e gire no ⟳.</p>
      ${Object.keys(k.pos || {}).length ? '<label class="ms-projc"><input type="checkbox" data-proj="recolocar"> Voltar os cartões para os lugares de fábrica</label>' : ''}
      <label class="ms-projc"><input type="checkbox" data-proj="grade" ${k.grade === false ? '' : 'checked'}> Mostrar a grade de passos</label>
      <label class="ms-projc"><input type="checkbox" data-proj="todos" ${k.todos ? 'checked' : ''}> Bichos e gente da vila também viram círculo (para peças de papel)</label></div>`;
  }
  // mudar um ajuste: grava em mesa.proj
  function ajustar(t) {
    const k = { ...conf() };
    if (t.dataset.projLugar) {
      const lug = { ...(k.lugares || {}) };
      const id = t.value;
      for (const x in lug) if (lug[x] === id && id !== '-') lug[x] = '-'; // quem troca de cadeira sai da antiga
      lug[t.dataset.projLugar] = id;
      // trava o resto como está agora, para ninguém pular de lugar sozinho
      const atual = lugares();
      for (const [key] of LUGARES) if (!(key in lug)) lug[key] = atual[key] && atual[key] !== id ? atual[key] : '-';
      k.lugares = lug;
    } else if (t.dataset.proj === 'recolocar') { if (t.checked) k.pos = {}; }
    else if (t.dataset.proj === 'grade' || t.dataset.proj === 'todos') k[t.dataset.proj] = t.checked;
    else if (t.dataset.proj === 'bon') k.bon = +t.value / 100;
    else if (t.dataset.proj) k[t.dataset.proj] = +t.value;
    else return false;
    return { proj: k };
  }

  return { view, mount, unmount, pintar, configHtml, ajustar, anel: () => conf().anel ?? 90, todos: () => !!conf().todos, bon: () => conf().bon ?? 3 };
}
