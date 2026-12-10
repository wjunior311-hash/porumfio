// Riscar um traço: modo + até 2 raízes + essência, com a Raiz da noite do Riscador e o mutirão.
// O desenho do círculo no mapa também mora aqui, para a tela de riscar e o mapa usarem o mesmo.
import * as R from './regras.js?v=11';

export const LIMITE = 2;
const K = { Barrar: 'barrar', Repelir: 'repelir', Revelar: 'revelar', Ferir: 'ferir', Calar: 'calar', Prender: 'prender', Som: 'som', Ocultar: 'ocultar' };
const ESS = ['Cinza', 'Raiz', 'Osso', 'Sopro', 'Lodo', 'Breu'];
export const MODOS = [['volta', 'Em volta'], ['chao', 'No chão'], ['ar', 'No ar'], ['objeto', 'Num objeto'], ['pele', 'Na pele']];
export const TAMANHOS = [[1, 'Roda de pouso'], [3, 'Uma casa'], [6, 'Um pátio']];
export const imgRaiz = (n, osso = false) => `img/tracos/raiz-${K[n]}${osso ? '-osso' : ''}.webp`;
export const imgEss = (e) => `img/tracos/ess-${String(e).toLowerCase()}.webp`;
export const imgModo = (k) => `img/tracos/modo-${k}.webp`;

export const ehRiscador = (p) => p?.oficio === 'riscador' || R.oficiosAprendidos(p || {}).some((o) => o.k === 'riscador');
// a Raiz da noite vale até a aurora; sem relógio de aurora no app, ela some 14 horas depois de escolhida
export const raizNoite = (p) => (p?.raizNoite && Date.now() - p.raizNoite.em < 14 * 3600e3 ? p.raizNoite.raiz : '');
const grauDe = (n) => R.RAIZES.find((x) => x.n === n)?.grau;
const pede = { 'básica': 0, 'avançada': 2, 'mestra': 3 };
const NOME_DOM = ['', '', 'Chama', 'Fogueira'];

// o que a pessoa pode fazer com cada raiz: sabe, raiz da noite, emprestada, ou o motivo de não poder
function estado(p, n, ajudante) {
  const sabe = R.tracosConhecidos(p).includes(n), g = grauDe(n), di = R.domIndex(p);
  if (sabe) return { ok: true, de: 'eu' };
  if (raizNoite(p) === n) return { ok: true, de: 'noite' };
  if (ajudante && ajudante.raizes.includes(n)) return { ok: true, de: 'ajuda', quem: ajudante.nome };
  if (ehRiscador(p) && !raizNoite(p) && g !== 'mestra') return { ok: true, de: 'noite-nova' };
  return { ok: false, porque: di < pede[g] ? `pede ${NOME_DOM[pede[g]]}` : 'não sabe' };
}

// a mão do traço: Juízo, menos 1 por raiz a mais, menos 1 pela raiz da noite, mais 1 por quem ajuda
export function contaMao(p, esc) {
  const base = R.atrib(p).juizo || 1, linhas = [[`Juízo ${base}`, base]];
  if (esc.raizes.length > 1) linhas.push(['segunda raiz', -1]);
  if (esc.raizes.some((r) => r.de === 'noite' || r.de === 'noite-nova')) linhas.push(['raiz da noite', -1]);
  if (esc.ajudante) linhas.push([`${esc.ajudante.nome} ajuda`, 1]);
  return { linhas, ajuste: linhas.slice(1).reduce((s, l) => s + l[1], 0), n: linhas.reduce((s, l) => s + l[1], 0) };
}

const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// abre a tela. ajudantes: [{ id, nome, raizes }]. Devolve a escolha ou null.
export function abrir(p, ajudantes = []) {
  return new Promise((ok) => {
    const e = { modo: 'volta', raio: 1, raizes: [], essencia: '', ajudante: null, acender: R.domIndex(p) > 0 };
    const ess = R.essencias(p);
    const fundo = document.createElement('div'); fundo.className = 'fis-fundo rs-fundo';
    const pinta = () => {
      const m = contaMao(p, e), bonus = R.grauPericia(p, 'Traços') * 3;
      const sel = (n) => e.raizes.find((r) => r.n === n);
      fundo.innerHTML = `<div class="fis-caixa rs-caixa" role="dialog" aria-label="Riscar um traço">
        <span class="fis-lbl">Riscar</span>
        <div class="rs-t"><span>Onde</span></div>
        <div class="rs-g rs-g5">${MODOS.map(([k, n]) => `<button type="button" class="rs-op ${e.modo === k ? 'sel' : ''}" data-rs="modo" data-v="${k}"><img src="${imgModo(k)}" alt="">${n}</button>`).join('')}</div>
        ${e.modo === 'volta' ? `<div class="rs-tam">${TAMANHOS.map(([r, n]) => `<button type="button" class="${e.raio === r ? 'on' : ''}" data-rs="raio" data-v="${r}">${n}</button>`).join('')}</div>` : ''}
        <div class="rs-t"><span>Raízes</span><em>até ${LIMITE} · cada uma a mais tira 1 dado</em></div>
        <div class="rs-g rs-g4">${Object.keys(K).map((n) => {
          const st = estado(p, n, e.ajudante), s = sel(n);
          const tag = st.de === 'noite' || st.de === 'noite-nova' ? 'raiz da noite' : st.de === 'ajuda' ? `do ${escH(st.quem.split(' ')[0])}` : '';
          return `<button type="button" class="rs-op ${s ? 'sel' : ''} ${st.ok ? '' : 'off'}" data-rs="raiz" data-v="${n}" ${st.ok ? '' : 'aria-disabled="true"'}>${tag && st.ok ? `<span class="rs-tag">${tag}</span>` : ''}<img src="${imgRaiz(n)}" alt="">${n}${st.ok ? '' : `<small>${st.porque}</small>`}</button>`;
        }).join('')}</div>
        ${ehRiscador(p) && !raizNoite(p) ? '<p class="rs-dica">Raiz da noite: você pode usar uma raiz que ainda não sabe, até a aurora, com 1 dado a menos. Escolhida, ela fica até o sol.</p>' : raizNoite(p) ? `<p class="rs-dica">Sua raiz desta noite: <b>${raizNoite(p)}</b>, até a aurora.</p>` : ''}
        <div class="rs-t"><span>Essência</span><em>opcional · só uma</em></div>
        <div class="rs-g rs-g6">${ESS.map((x) => { const pode = ess.includes(x); return `<button type="button" class="rs-op ${e.essencia === x ? 'sel' : ''} ${pode ? '' : 'off'}" data-rs="ess" data-v="${x}" ${pode ? '' : 'aria-disabled="true"'}><img src="${imgEss(x)}" alt="">${x}</button>`; }).join('')}</div>
        ${ajudantes.length ? `<div class="rs-t"><span>Mutirão</span><em>quem ajuda dá +1 dado e pode emprestar uma raiz</em></div>
        <div class="rs-tam">${ajudantes.map((a) => `<button type="button" class="${e.ajudante?.id === a.id ? 'on' : ''}" data-rs="ajuda" data-v="${a.id}">${escH(a.nome.split(' ')[0])}</button>`).join('')}</div>` : ''}
        ${R.domIndex(p) > 0 ? `<label class="rs-brasa"><input type="checkbox" data-rs="acender" ${e.acender ? 'checked' : ''}> Acender com 1 Brasa (sem acender, o traço sai com metade da força)</label>` : '<p class="rs-dica">Seu Dom ainda dorme: o traço sai apagado, com metade da força do resultado.</p>'}
        <div class="rs-mao">${m.linhas.map(([t, v], i) => `<span class="${i ? (v > 0 ? 'p' : 'm') : ''}">${i ? (v > 0 ? '+ ' : '− ') + Math.abs(v) + ' ' : ''}${t}</span>`).join('')}
          <b>Mão: ${m.n <= 0 ? '2 dados, vale o menor' : `${m.n} dado${m.n > 1 ? 's' : ''}${m.n > 1 ? ', vale o maior' : ''}`}${bonus ? ` · +${bonus} de Traços` : ''}</b><small>Pavor e ferimento entram na conta na hora de rolar.</small></div>
        <div class="fis-bts"><button type="button" class="btn ghost" data-rs="x">Cancelar</button><button type="button" class="btn primary" data-rs="ok" ${e.raizes.length ? '' : 'disabled'}>Riscar</button></div>
      </div>`;
    };
    const fim = (v) => { fundo.remove(); document.removeEventListener('keydown', tecla); ok(v); };
    const tecla = (ev) => { if (ev.key === 'Escape') fim(null); };
    fundo.addEventListener('click', (ev) => {
      if (ev.target === fundo) return fim(null);
      const b = ev.target.closest('[data-rs]'); if (!b || b.getAttribute('aria-disabled')) return;
      const a = b.dataset.rs, v = b.dataset.v;
      if (a === 'x') return fim(null);
      if (a === 'ok') return fim({ ...e, mao: contaMao(p, e) });
      if (a === 'modo') e.modo = v;
      if (a === 'raio') e.raio = +v;
      if (a === 'ess') e.essencia = e.essencia === v ? '' : v;
      if (a === 'acender') { e.acender = b.checked; return; }
      if (a === 'ajuda') { e.ajudante = e.ajudante?.id === v ? null : ajudantes.find((x) => x.id === v); e.raizes = e.raizes.filter((r) => r.de !== 'ajuda' || e.ajudante?.raizes.includes(r.n)); }
      if (a === 'raiz') {
        const ja = e.raizes.find((r) => r.n === v);
        if (ja) e.raizes = e.raizes.filter((r) => r !== ja);
        else {
          const st = estado(p, v, e.ajudante);
          if (st.de === 'noite-nova' || st.de === 'noite') e.raizes = e.raizes.filter((r) => r.de !== 'noite' && r.de !== 'noite-nova');
          if (st.de === 'ajuda') e.raizes = e.raizes.filter((r) => r.de !== 'ajuda');
          if (e.raizes.length >= LIMITE) e.raizes.shift();
          e.raizes.push({ n: v, de: st.de });
        }
      }
      pinta();
    });
    document.addEventListener('keydown', tecla);
    pinta(); document.body.appendChild(fundo);
  });
}

// a força: aceso (com Brasa e 10 ou mais) vale o resultado; apagado, a metade
export const forcaDe = (total, aceso) => (aceso && total >= 10 ? total : Math.floor(total / 2));

// ---------- o desenho: linha de giz dupla, as raízes como nós, a essência na ponta de cima ----------
export function desenho(d, px, uid = '') {
  const raizes = (d.raizes?.length ? d.raizes : ['Barrar']).filter((n) => K[n]);
  const N = px < 90 ? 4 : px < 220 ? 6 : 8, R0 = 40, c = 50, no = Math.min(10, Math.max(5.5, (24 / px) * 100)), vao = 0.1 + no / 80;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const arco = (a1, a2, r, j) => { let s = ''; for (let k = 0; k <= 24; k++) { const a = a1 + (a2 - a1) * k / 24, rr = r + (rnd() - 0.5) * j; s += `${k ? 'L' : 'M'}${(c + rr * Math.cos(a)).toFixed(2)} ${(c + rr * Math.sin(a)).toFixed(2)}`; } return s; };
  const o = Math.PI / N, topo = 1.5 * Math.PI;
  let linhas = '';
  for (let i = 0; i < N; i++) {
    const a0 = -Math.PI / 2 + o + i * 2 * Math.PI / N + vao, a1 = -Math.PI / 2 + o + (i + 1) * 2 * Math.PI / N - vao;
    const segs = d.essencia && i === N - 1 ? [[a0, topo - 0.09], [topo + 0.09, a1]] : [[a0, a1]];
    segs.forEach(([b0, b1]) => { linhas += `<path d="${arco(b0, b1, R0, 0.5)}" stroke-width="1.7" opacity=".92" vector-effect="non-scaling-stroke"/><path d="${arco(b0 + 0.04, b1 - 0.04, R0 - 2.3, 0.6)}" stroke-width=".9" opacity=".45" vector-effect="non-scaling-stroke"/>`; });
  }
  const nos = Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 + o + i * 2 * Math.PI / N; return `<image href="${imgRaiz(raizes[i % raizes.length], true)}" x="${(c + R0 * Math.cos(a) - no).toFixed(2)}" y="${(c + R0 * Math.sin(a) - no).toFixed(2)}" width="${2 * no}" height="${2 * no}"/>`; }).join('');
  const cortes = (d.cortes || []).map((a) => { const x = c + R0 * Math.cos(a), y = c + R0 * Math.sin(a); return `<path d="M${(x - 1.8).toFixed(1)} ${(y - 1.8).toFixed(1)} l3.6 3.6 M${(x + 1.6).toFixed(1)} ${(y - 2).toFixed(1)} l-3 3.8" stroke="#d0552c" stroke-width=".9" stroke-linecap="round"/>`; }).join('');
  const ew = Math.max(6.8, (14 / px) * 100), ess = d.essencia ? `<image href="${imgEss(d.essencia)}" x="${(c - ew / 2).toFixed(1)}" y="${(c - R0 - ew * 0.9).toFixed(1)}" width="${ew.toFixed(1)}" height="${(ew * 1.85).toFixed(1)}"/>` : '';
  const f = `giz${uid}`;
  return `<svg viewBox="0 0 100 100" class="rs-desenho" aria-hidden="true"><defs><filter id="${f}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.1"/></filter></defs><g fill="none" stroke="#e9dfca" stroke-linecap="round" filter="url(#${f})">${linhas}</g>${nos}${cortes}${ess}</svg>`;
}
