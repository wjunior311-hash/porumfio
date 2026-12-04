// A TV da sessão presencial: um telão escuro com a hora da noite e brasas subindo.
// Os vídeos da sessão presencial e as aparições (Assombro, retrato) aparecem aqui, grandes.
import { horaDaNoite } from './cenas-vivas.js?v=23';
import { ROTEIRO } from './roteiro.js?v=5';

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
  const descanso = () => (S.mesa?.passo ?? 0) === 0 || !!ROTEIRO[S.mesa?.passo]?.tvLogo;
  function view() {
    return `<div class="tv ${descanso() ? 'descanso' : ''}" data-tv>
      <img class="tv-logo" src="img/logo-principal.webp" alt="Breu">
      <div class="tv-brasas" aria-hidden="true">${brasas()}</div>
      <div class="tv-hora"><span class="tv-nome" data-tv-hora>${hora()}</span></div>
      ${ligada ? '' : '<button class="tv-ligar" data-tv-ligar>Ligar o telão<small>Um toque aqui libera o som dos vídeos e deixa a tela cheia.</small></button>'}
    </div>`;
  }
  function pintar() {
    document.querySelector('[data-tv]')?.classList.toggle('descanso', descanso());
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
