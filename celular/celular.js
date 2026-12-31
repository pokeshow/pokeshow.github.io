/* Jogo no celular. Carregar no <body>, antes dos outros arquivos. O desenho fica em celular.css; em tela de computador nada daqui aparece.
   Tela nova: se entrar no menu do topo (window.JANELAS) ou na barra da hunt, ela já aparece no botão Mais, sem mudar nada aqui. Ícone próprio: acrescente em IC.
   Celular.mostrar(seletor): abre a parte onde está uma peça escondida e devolve o que apontar na tela (usado pelo tour). */
(function () {
'use strict';
const H = document.documentElement, $ = s => document.querySelector(s), pequena = matchMedia('(max-width:760px),(max-height:500px) and (max-width:1099px)'), deitada = matchMedia('(max-height:500px) and (orientation:landscape)');
const ler = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, por = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } };
const ABAS = {equipe: 'Equipe', auto: 'Auto', sessao: 'Sessão', registro: 'Registro', chat: 'Chat'}, ABA = 'ps-cel-aba', ACESA = 'ps-cel-acesa', cel = () => H.classList.contains('cel');
let aba = ler(ABA); if (aba === null) aba = 'equipe';

/* ---------- Partes embaixo da cena ---------- */
function mudar(a, guarda = true) {
  aba = a; if (a && ABAS[a]) H.dataset.aba = a; else delete H.dataset.aba; if (guarda) por(ABA, a);
  for (const b of document.querySelectorAll('.cel-ab button')) b.setAttribute('aria-pressed', b.dataset.pt === a);
  if (a === 'chat') abrirChat(); dispatchEvent(new Event('resize'));
}
/* no celular quem abre e fecha o chat é a aba, então ele fica sempre aberto por dentro */
function abrirChat() { if (cel() && $('.ch.fe')) $('.ch.fe .ch-t').click(); const l = $('.ch-l'); if (l) l.scrollTop = l.scrollHeight; }
function montar() {
  const g = $('#hunt.jg .hu-g'), t = $('#hunt.jg .hu-top'); if (!g) return;
  if (!g.querySelector('.cel-ab')) {
    const n = document.createElement('div'); n.className = 'cel-ab'; n.setAttribute('role', 'group'); n.setAttribute('aria-label', 'Partes da hunt');
    n.innerHTML = Object.entries(ABAS).map(([k, x]) => `<button type="button" data-pt="${k}" aria-pressed="${k === aba}">${x}${k === 'chat' ? '<em></em>' : ''}</button>`).join('');
    n.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (b) mudar(b.dataset.pt === aba ? '' : b.dataset.pt); }); g.append(n);
  }
  if (!t.querySelector('.cel-mais')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'b cel-mais'; b.innerHTML = `${ic('mais')}Mais<em></em>`; b.addEventListener('click', ev => { ev.stopPropagation(); menu(); }); t.append(b); }
  marcas();
}
/* números vermelhos: o do botão Mais soma os do menu, o do Chat repete o do próprio chat */
function marcas() {
  const soma = [...document.querySelectorAll('#nav .am-n')].reduce((s, e) => s + (parseInt(e.textContent) || 0), 0), m = $('.cel-mais>em'), c = $('.cel-ab em'), o = $('.ch-t em'); const v = soma ? soma > 99 ? '99+' : String(soma) : '', w = o && !o.hidden ? o.textContent : '';
  if (m && m.textContent !== v) m.textContent = v; if (c) { if (c.textContent !== w) c.textContent = w; c.classList.toggle('eu', !!o?.classList.contains('ch-eu')); }
}

/* ---------- Menu Mais ---------- */
const IC = {
  wiki: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v14C7 18.500 10 19 12 20.500c2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14"/>',
  mais: '<path d="M4 7h16M4 12h16M4 17h16"/>', dex: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><circle cx="12" cy="10" r="3.6"/><path d="M8.4 10h7.2M8 17.5h8"/>', pvp: '<path d="M4 4l11 11M20 4 9 15M13 17l4-4M7 13l4 4M15 15l4.500 4.500M9 15l-4.500 4.500"/>', ranking: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v3M8 20.500h8M9.500 17h5v3.500h-5z"/>',
  amigos: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M15.500 5.500a3.300 3.300 0 0 1 0 6.200M18 14.200c2.200.8 3.500 2.900 3.500 5.800"/>', calculadora: '<rect x="5" y="3" width="14" height="18" rx="2.500"/><path d="M8.500 7h7M8.500 12h.1M12 12h.1M15.500 12h.1M8.500 16.500h.1M12 16.500h.1M15.500 16.500h.1"/>',
  casas: '<path d="M5 10.500V20h14v-9.500M2.500 12.300 12 3.500l9.500 8.800M9.800 20v-5.500h4.400V20"/>', economia: '<rect x="2.5" y="7" width="16.500" height="10" rx="2.500"/><path d="M21.500 10.500v3M11.800 8.800l-2.600 3.500h3.200l-1.600 3"/>', nov: '<path d="M4 10v4h3l9 4.500v-13L7 10zM19 9.500c1 1.300 1 3.700 0 5M8 14l1.500 6h2.500l-1.300-5"/>',
  tour: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>', admin: '<path d="M12 3l7.500 3v5.500c0 4.500-3 7.700-7.500 9.500-4.500-1.800-7.500-5-7.500-9.500V6z"/>', outro: '<path d="m12 3 2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z"/>', cheia: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'
}, ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k] || IC.outro}</svg>`;
let jan = null;
const naBarra = '[data-j=mapa],[data-j=mochila],[data-j=market],[data-j=bosses],.cel-mais';
function menu() {
  if (!jan) { jan = document.createElement('dialog'); jan.className = 'win cel-m'; jan.setAttribute('aria-labelledby', 'cel-t'); document.body.append(jan); jan.addEventListener('click', ev => { if (ev.target === jan) jan.close(); }); }
  const hunt = [...document.querySelectorAll('.hu-top>.b')].filter(b => !b.matches(naBarra + ',[data-tour-abrir]')), nav = [...document.querySelectorAll('#nav>*')].filter(a => a.dataset.v !== 'hunt'), cheia = document.fullscreenEnabled;
  jan.innerHTML = `<header><h2 id="cel-t">Menu</h2><button type="button" class="b off sq" data-x aria-label="Fechar">✕</button></header><div class="cel-gr"></div>${lista()}`;
  const g = jan.querySelector('.cel-gr'), poe = (nome, k, f, n) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = ic(k); b.append(nome); if (n) { const e = document.createElement('em'); e.textContent = n; b.append(e); } b.onclick = () => { jan.close(); f(); }; g.append(b); };
  for (const o of [...nav, ...hunt]) { const n = o.querySelector('.am-n')?.textContent || '', c = o.cloneNode(true); c.querySelector('.am-n')?.remove(); poe(o.dataset.j === 'economia' ? 'Economia' : c.textContent.trim(), 'nov' in o.dataset ? 'nov' : 'tourAbrir' in o.dataset ? 'tour' : o.dataset.v || o.dataset.j || 'outro', () => o.click(), n); }
  if (cheia) poe(document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia', 'cheia', () => (document.fullscreenElement ? document.exitFullscreen() : H.requestFullscreen()).catch(() => { /* o navegador não deixou */ }));
  jan.querySelector('[data-x]').onclick = () => jan.close(); const s = jan.querySelector('[role=switch]'); if (s) s.onclick = () => { por(ACESA, ler(ACESA) === 'sim' ? 'nao' : 'sim'); s.setAttribute('aria-checked', ler(ACESA) === 'sim'); acender(); };
  jan.showModal();
}
const lista = () => `<div class="cel-li hu"><span id="cel-ac">Tela sempre acesa<small>${navigator.wakeLock ? 'Com a tela apagada, a hunt segue só por até 5 minutos. Ligue para caçar por mais tempo. Gasta mais bateria: baixe o brilho e use o Ultra econômico.' : 'Este navegador não deixa manter a tela acesa. Com ela apagada, a hunt segue só por até 5 minutos.'}</small></span>${navigator.wakeLock ? `<button type="button" class="hu-t" role="switch" aria-labelledby="cel-ac" aria-checked="${ler(ACESA) === 'sim'}"></button>` : ''}</div>`;

/* ---------- Tela sempre acesa ---------- */
let trava = null, pedindo = false;
async function acender() {
  const quer = ler(ACESA) === 'sim' && cel() && !document.hidden && !!$('#hunt.jg') && !document.body.classList.contains('fora');
  if (!quer) { trava?.release().catch(() => { /* já solta */ }); trava = null; return; } if (trava || pedindo || !navigator.wakeLock) return;
  pedindo = true; try { const t = trava = await navigator.wakeLock.request('screen'); t.addEventListener('release', () => { if (trava === t) trava = null; }); } catch (e) { /* bateria fraca ou sem permissão: tenta quando a página voltar */ } pedindo = false;
}
document.addEventListener('visibilitychange', acender); setInterval(acender, 20000);

/* ---------- Toque no lugar do mouse ---------- */
let dica = null, some = 0, aperto = 0, longo = false, x0 = 0, y0 = 0;
function tirar() { clearTimeout(some); dica?.remove(); dica = null; }
function dizer(e) {
  const t = e.getAttribute('title'); if (!t) return false; tirar(); dica = document.createElement('div'); dica.className = 'cel-dica'; dica.setAttribute('role', 'status'); dica.textContent = t; (e.closest('dialog[open]') || document.body).append(dica); if (dica.showPopover) { dica.popover = 'manual'; dica.showPopover(); }
  const r = e.getBoundingClientRect(), w = dica.offsetWidth, h = dica.offsetHeight; dica.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px'; dica.style.top = (r.top - h - 8 > 6 ? r.top - h - 8 : Math.min(innerHeight - h - 8, r.bottom + 8)) + 'px';
  some = setTimeout(tirar, 4000); return true;
}
const botao = 'button,a,select,input,label,summary,[role=switch]';
addEventListener('pointerdown', ev => { tirar(); clearTimeout(aperto); longo = false; if (ev.pointerType !== 'touch' || !ev.isPrimary) return; x0 = ev.clientX; y0 = ev.clientY;
  const e = ev.target.closest?.('[title]'), b = ev.target.closest?.(botao); if (e && b && !ev.target.closest('#hu-time,.hu-tm')) aperto = setTimeout(() => { longo = dizer(e); }, 480); }, {capture: true, passive: true});   // nos cards da equipe, segurar é arrastar
addEventListener('pointermove', ev => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 9) clearTimeout(aperto); }, {capture: true, passive: true});
for (const t of ['pointerup', 'pointercancel', 'scroll']) addEventListener(t, () => clearTimeout(aperto), {capture: true, passive: true});
addEventListener('click', ev => { if (longo) { longo = false; ev.preventDefault(); ev.stopPropagation(); return; } if (ev.pointerType !== 'touch') return; const e = ev.target.closest?.('[title]'), b = ev.target.closest?.(botao); if (e && !b) dizer(e); }, true);
addEventListener('contextmenu', ev => { if (ev.pointerType === 'touch' && (longo || ev.target.closest?.('#hu-time,.hu-tm'))) ev.preventDefault(); }, true);
/* dois dedos na cena aproximam e afastam, pelo mesmo caminho da roda do mouse */
const dedos = new Map(); let vao = 0; const abre = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
addEventListener('pointerdown', ev => { if (ev.pointerType === 'touch' && ev.target.matches?.('.hu-pal canvas')) { dedos.set(ev.pointerId, [ev.clientX, ev.clientY]); if (dedos.size === 2) vao = abre(); } }, {passive: true});
addEventListener('pointermove', ev => { if (!dedos.has(ev.pointerId)) return; dedos.set(ev.pointerId, [ev.clientX, ev.clientY]); if (dedos.size !== 2 || vao < 10) return; const d = abre(); if (Math.abs(d - vao) < 3) return; $('.hu-pal canvas')?.dispatchEvent(new WheelEvent('wheel', {deltaY: -Math.log(d / vao) / .0015, cancelable: true})); vao = d; }, {passive: true});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, ev => dedos.delete(ev.pointerId), {passive: true});

/* ---------- Teclado do celular ---------- */
const vv = window.visualViewport; function altura() { const f = cel() && vv && vv.scale < 1.02 && innerHeight - vv.height > 80; if (f) { H.style.setProperty('--vv', Math.round(vv.height) + 'px'); if (!document.body.classList.contains('fora')) scrollTo(0, 0); } else H.style.removeProperty('--vv'); }
vv?.addEventListener('resize', altura);
document.addEventListener('focusin', ev => { if (cel() && ev.target.matches('.hu-g .ch form input')) { H.classList.add('cel-esc'); setTimeout(() => { const l = $('.ch-l'); if (l) l.scrollTop = l.scrollHeight; }, 350); } });
document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.closest?.('.hu-g .ch form')) H.classList.remove('cel-esc'); }, 300));

/* ---------- Tour: onde está uma peça que esta tela guarda em outro lugar ---------- */
const visto = e => !!e && e.getClientRects().length > 0 && e.offsetHeight > 0 && getComputedStyle(e).visibility !== 'hidden';
function mostrar(l) {
  if (!cel() || !$('#hunt.jg')) return null;
  for (const s of [l].flat()) { const e = typeof s === 'string' ? $(s) : s; if (!e) continue;
    const a = e.closest('.ch') ? 'chat' : e.closest('.hu-log') ? 'registro' : e.closest('#hu-auto') ? 'auto' : e.closest('.hu-ct+.hu-lado') ? 'sessao' : e.closest('.hu-g>.hu-lado') ? 'equipe' : '';
    if (a) { if (a !== aba) mudar(a, false); return visto(e) ? e : null; } if (e.closest('#nav,.hu-top')) return $('.cel-mais'); }
  return null;
}
const guardada = s => { const e = typeof s === 'string' ? $(s) : s; return cel() && !!e?.closest('#nav,.hu-top>.b') && !visto(e); };

/* ---------- Ligar e desligar conforme o tamanho da tela ---------- */
function medir() { const e = pequena.matches; H.classList.toggle('cel', e); H.classList.toggle('dei', e && deitada.matches); if (!e) { H.classList.remove('cel-esc'); jan?.close(); } if (e && aba) H.dataset.aba = aba; else delete H.dataset.aba; altura(); acender(); }
for (const m of [pequena, deitada]) m.addEventListener('change', medir); medir();
const hunt = () => { const e = $('#hunt'); if (!e) return; new MutationObserver(montar).observe(e, {childList: true}); montar(); setInterval(() => { if (cel() && !document.hidden) { marcas(); if (aba === 'chat' && $('.ch.fe')) abrirChat(); } }, 1000); }; hunt();
window.Celular = {mostrar, guardada, aba: mudar, get ativo() { return cel(); }};
})();
