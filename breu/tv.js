// A TV da sessão presencial: um telão escuro com a hora da noite e brasas subindo.
// Os vídeos da sessão presencial e as aparições (Assombro, retrato) aparecem aqui, grandes.
import { horaDaNoite } from './cenas-vivas.js?v=23';
import { ROTEIRO } from './roteiro.js?v=10';

const FASES = [[0, 'Tarde'], [0.14, 'Entardecer'], [0.28, 'Crepúsculo'], [0.44, 'Breu'], [0.62, 'Hora Morta'], [0.8, 'Antes da aurora'], [0.92, 'Aurora']];
const nomeDa = (h) => FASES.filter(([x]) => h >= x).pop()[1];

export function criarTV(ctx) {
  const { S } = ctx;
  let ligada = false;
  const hora = () => nomeDa(horaDaNoite(S.noite));
  const brasas = () => Array.from({ length: 22 }, () => {
    const x = (Math.random() * 100).toFixed(1), d = (9 + Math.random() * 12).toFixed(1), a = (-Math.random() * 20).toFixed(1), s = (2 + Math.random() * 4).toFixed(1), v = (Math.random() * 60 - 30).toFixed(0);
    return `<i style="left:${x}%;width:${s}px;height:${s}px;animation-duration:${d}s;animation-delay:${a}s;--v:${v}px"></i>`;
  }).join('');
  // antes de a sessão começar (roteiro no passo 1), a TV fica na tela de descanso, com o logo
  const descanso = () => (S.mesa?.passo ?? 0) === 0 || !!ROTEIRO[S.mesa?.passo]?.tvLogo || !!ROTEIRO[S.mesa?.passo]?.tvMarco;
  const marcoOn = () => !!ROTEIRO[S.mesa?.passo]?.tvMarco;
  const MOT = 'Sobreviveu à noite mais comprida';
  function marcoHtml() {
    const pjs = S.chars.filter((c) => c.status === 'aprovado' && !(S.mesa?.ausentes || []).includes(c.id));
    const feitos = pjs.filter((c) => c.data.marcos?.some((m) => m.motivo === MOT) && (c.data.melhorias?.length || 0) >= c.data.marcos.length).length;
    return `<div class="tvm-cab"><span>Marco</span><b>${MOT}</b></div>
      <div class="tvm-pjs">${pjs.map((c) => {
        const ganhou = c.data.marcos?.some((m) => m.motivo === MOT), ok = ganhou && (c.data.melhorias?.length || 0) >= c.data.marcos.length;
        return `<div class="tvm-pj ${ok ? 'aceso' : ganhou ? 'ganhou' : ''}" data-id="${c.id}"><span class="tvm-foto"><img src="${ctx.picChar?.(c) || ''}" alt=""></span><b>${(c.data.nome || '').split(' ')[0]}</b></div>`;
      }).join('')}</div>
      <p class="tvm-pe">${feitos === pjs.length && pjs.length ? 'Todos mais fortes. A estrada espera.' : 'Cada um escolhe, no celular, o que esta noite deixou nele.'}</p>`;
  }
  function view() {
    return `<div class="tv ${descanso() ? 'descanso' : ''}" data-tv>
      <img class="tv-logo" src="img/logo-principal.webp" alt="Breu">
      <div class="tv-brasas" aria-hidden="true">${brasas()}</div>
      <div class="tv-hora"><span class="tv-nome" data-tv-hora>${hora()}</span></div>
      <div class="tv-marco ${marcoOn() ? 'on' : ''}" data-tv-marco>${marcoOn() ? marcoHtml() : ''}</div>
      ${ligada ? '' : '<button class="tv-ligar" data-tv-ligar>Ligar o telão<small>Um toque aqui libera o som dos vídeos e deixa a tela cheia.</small></button>'}
    </div>`;
  }
  function pintar() {
    document.querySelector('[data-tv]')?.classList.toggle('descanso', descanso());
    const mk = document.querySelector('[data-tv-marco]');
    if (mk) {
      const on = marcoOn(); mk.classList.toggle('on', on);
      if (on) {
        const antes = new Set([...mk.querySelectorAll('.tvm-pj.aceso')].map((e) => e.dataset.id));
        mk.innerHTML = marcoHtml();
        mk.querySelectorAll('.tvm-pj.aceso').forEach((e) => { if (!antes.has(e.dataset.id) && mk.dataset.pronto) e.classList.add('acendeu'); });
        mk.dataset.pronto = '1';
      } else { mk.innerHTML = ''; delete mk.dataset.pronto; }
    }
    const el = document.querySelector('[data-tv-hora]'); if (!el) return;
    const h = hora(); if (el.textContent === h) return;
    el.classList.add('troca'); setTimeout(() => { el.textContent = h; el.classList.remove('troca'); }, 1200);
  }
  function mount() {
    document.querySelector('[data-tv-ligar]')?.addEventListener('click', (e) => {
      ligada = true; e.currentTarget.remove();
      document.documentElement.requestFullscreen?.().catch(() => {});
      ctx.aoLigar?.();
    });
  }
  return { view, mount, pintar, ligada: () => ligada };
}
