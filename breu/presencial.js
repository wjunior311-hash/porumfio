// A mesa presencial: a tela do projetor, que vira o tabuleiro em cima da mesa.
// O tabuleiro fica no meio, longe das bordas (onde as mãos fazem sombra);
// em volta, o lugar de cada jogador, virado para quem senta ali.
export const LUGARES = [
  ['b1', 'Embaixo, à esquerda'], ['b2', 'Embaixo, no meio'], ['b3', 'Embaixo, à direita'],
  ['t1', 'Em cima, à esquerda'], ['t2', 'Em cima, no meio'], ['t3', 'Em cima, à direita'],
  ['e', 'Cabeceira esquerda'], ['d', 'Cabeceira direita'],
];

export function criarPresencial(ctx) {
  const { S, esc, MAPA } = ctx;
  let ro = null;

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
    const c = S.chars.find((x) => x.id === id); if (!c) return `<div class="pj-lugar vazio" data-lugar="${k}"></div>`;
    const b = ctx.barras(c), t = S.noite?.grupo?.[c.id] || { sangue: b.sangue, prumo: b.prumo, brasa: b.brasa, pavor: 0 };
    const est = ctx.estadoDe(c);
    const o = S.noite?.ordem, vez = o?.lista?.[o.vez]?.id === 'pc:' + c.id;
    const barra = (cls, v, max, lbl) => `<div class="pj-bar ${cls}"><span>${lbl}</span><i><b style="width:${max ? Math.max(0, Math.min(100, (v / max) * 100)) : 0}%"></b></i><em>${v}<small>/${max}</small></em></div>`;
    const pips = (n, max) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    const quem = S.members?.find((m) => m.user_id === c.owner)?.display_name || '';
    return `<div class="pj-lugar ${est} ${vez ? 'vez' : ''}" data-lugar="${k}">
      <span class="pj-foto"><img src="${esc(ctx.picChar(c))}" alt=""></span>
      <div class="pj-info">
        <div class="pj-nome"><b>${esc(c.data.nome?.split(' ')[0] || '')}</b>${quem ? `<small>${esc(quem)}</small>` : ''}${vez ? '<em class="pj-vez">É a sua vez</em>' : est === 'caido' ? '<em>Caído</em>' : est === 'panico' ? '<em>Em pânico</em>' : est === 'ferido' ? '<em>Ferido</em>' : ''}</div>
        ${barra('sangue', t.sangue, b.sangue, 'Sangue')}${barra('prumo', t.prumo, b.prumo, 'Prumo')}
        <div class="pj-mini">${b.brasa ? `<span class="pj-brasa" title="Brasa">${pips(t.brasa ?? b.brasa, b.brasa)}</span>` : ''}${t.pavor ? `<span class="pj-pavor">Pavor ${t.pavor}</span>` : ''}</div>
      </div></div>`;
  }

  function lugaresHtml(lado) {
    const L = lugares();
    return LUGARES.filter(([k]) => k[0] === lado || k === lado).map(([k]) => cartao(k, L[k])).join('');
  }

  function view() {
    MAPA.api.setMesa(true);
    if (!MAPA.api.loaded()) { MAPA.load().then(() => ctx.rerender()); return '<div class="proj"><p class="pj-espera">Abrindo a mesa…</p></div>'; }
    const c = MAPA.api.cena(), k = conf();
    return `<div class="proj ${k.grade === false ? '' : 'grade'}" data-mproot style="--pm:${k.margem ?? 6}vmin">
      <div class="pj-lado pj-cima" data-pj-lado="t">${lugaresHtml('t')}</div>
      <div class="pj-lado pj-esq" data-pj-lado="e">${lugaresHtml('e')}</div>
      <div class="pj-tab">${c ? MAPA.api.stageHtml() : '<div class="pj-espera">A mesa está escura.</div>'}</div>
      <div class="pj-lado pj-dir" data-pj-lado="d">${lugaresHtml('d')}</div>
      <div class="pj-lado pj-baixo" data-pj-lado="b">${lugaresHtml('b')}</div>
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

  function mount() {
    ro?.disconnect();
    const st = document.querySelector('.proj [data-mpstage]');
    if (st) { ro = new ResizeObserver(grade); ro.observe(st); grade(); }
    document.documentElement.classList.add('modo-proj');
  }
  function unmount() { ro?.disconnect(); ro = null; document.documentElement.classList.remove('modo-proj'); }

  // atualiza só os lugares (vida, vez da luta), sem mexer no tabuleiro
  function pintar() {
    const r = document.querySelector('.proj'); if (!r) return;
    for (const lado of ['t', 'b', 'e', 'd']) { const el = r.querySelector(`[data-pj-lado="${lado}"]`); if (el) el.innerHTML = lugaresHtml(lado); }
    const k = conf(); r.style.setProperty('--pm', (k.margem ?? 6) + 'vmin'); r.classList.toggle('grade', k.grade !== false);
    grade();
  }

  // o painel do mestre: quem senta onde, tamanho dos círculos, margem
  function configHtml() {
    const L = lugares(), k = conf();
    return `<div class="ms-proj"><span class="lbl">A mesa presencial (projetor)</span>
      <p class="ms-dica">Abra <b>#/projetor</b> na janela que vai para o projetor. Ajuste aqui: muda lá na hora.</p>
      <div class="ms-projl">${LUGARES.map(([key, n]) => `<label><span>${n}</span><select data-proj-lugar="${key}"><option value="-" ${L[key] ? '' : 'selected'}>Ninguém</option>${ativos().map((c) => `<option value="${c.id}" ${L[key] === c.id ? 'selected' : ''}>${esc(c.data.nome)}</option>`).join('')}</select></label>`).join('')}</div>
      <label class="ms-projr"><span>Círculo das peças: <b>${k.anel ?? 90}px</b></span><input type="range" min="40" max="220" step="5" value="${k.anel ?? 90}" data-proj="anel"></label>
      <label class="ms-projr"><span>Margem até a borda da mesa: <b>${k.margem ?? 6}</b></span><input type="range" min="0" max="25" step="1" value="${k.margem ?? 6}" data-proj="margem"></label>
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
    } else if (t.dataset.proj === 'grade' || t.dataset.proj === 'todos') k[t.dataset.proj] = t.checked;
    else if (t.dataset.proj) k[t.dataset.proj] = +t.value;
    else return false;
    return { proj: k };
  }

  return { view, mount, unmount, pintar, configHtml, ajustar, anel: () => conf().anel ?? 90, todos: () => !!conf().todos };
}
