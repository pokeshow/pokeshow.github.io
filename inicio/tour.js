/* Tour guiado. As paradas ficam em etapas.js: para acrescentar uma, mexa só lá.
   Abre sozinho uma vez por conta, nova ou antiga, e é a primeira coisa que aparece: a caixa de novidades espera (Tour.vez()).
   Quem já viu só recebe um convite pequeno quando houver parada nova.
   Qualquer elemento com data-tour-abrir abre o tour do começo.
   O que a pessoa já viu fica em ps-tour:<nick>, neste navegador. Nada aqui mexe no jogo: o tour só aponta e espera. */
(function () {
'use strict';
const TODAS = window.ETAPAS_TOUR || [], $ = s => document.querySelector(s), agora = () => performance.now();
let raiz, anel, cartao, lista = null, n = 0, desde = 0, mostrado = '', convite = null, relogio = 0, avisou = null;

/* ---------- O que já foi visto ---------- */
const chave = () => 'ps-tour:' + (window.Conta?.nick || '').toLowerCase();
let mem = {};                             // cópia para navegador sem armazenamento: o convite não volta a cada segundo
function ler() { const k = chave(); try { const g = JSON.parse(localStorage.getItem(k)); if (g && Array.isArray(g.v)) return g; } catch { /* vazio ou ilegível */ } return mem[k] || null; }
function gravar(g) { mem[chave()] = g; try { localStorage.setItem(chave(), JSON.stringify(g)); } catch { /* sem armazenamento */ } }
const vi = id => { const g = ler() || {v: [], a: 1}; if (!g.v.includes(id)) g.v.push(id); gravar(g); };
const faltam = g => TODAS.filter(e => !e.moldura && !g?.v.includes(e.id));

/* ---------- Tela ---------- */
function montar() {
  if (raiz) return; raiz = document.createElement('div'); raiz.className = 'to'; raiz.popover = 'manual';
  raiz.innerHTML = '<div class="to-a"></div><section class="to-c win" role="dialog" aria-labelledby="to-t"><img class="to-g" alt=""><div class="to-l" role="progressbar" aria-label="Andamento do tour" aria-valuemin="0"><i></i></div><div aria-live="polite"><h2 id="to-t"></h2><p class="to-p"></p><p class="to-f"></p></div><footer><button class="b off" data-to="sair">Sair do tour</button><span></span><button class="b off" data-to="volta">Voltar</button><button class="b ouro" data-to="vai"></button></footer></section>';
  anel = raiz.firstChild; cartao = raiz.lastChild;
  // o cartão pode morar dentro de uma janela do jogo: o clique e as teclas dele não são da janela
  for (const t of ['click', 'keydown', 'pointerdown']) raiz.addEventListener(t, e => { e.stopPropagation(); if (t === 'click') tocar(e.target.closest('[data-to]')?.dataset.to); });
}
/* janela modal deixa o resto da página parado, então o tour entra nela */
function morar(casa) { if (raiz.parentNode !== casa) casa.append(raiz); if (!raiz.matches(':popover-open')) raiz.showPopover(); }
const esconder = () => { if (raiz?.matches(':popover-open')) raiz.hidePopover(); };
const achar = a => { a = typeof a === 'function' ? a() : a; for (const s of [a].flat()) { const e = typeof s === 'string' ? $(s) : s; if (visivel(e)) return e; } return window.Celular?.mostrar(a) || null; };
const valor = v => typeof v === 'function' ? v() : v || '';
const jogo = () => window.Hunt?._j || null;

function texto(e) {
  const f = valor(e.faca), fora = e.tela === 'hunt' && !visivel('#hunt'), k = [e.id, f, fora, n].join('|'); if (k === mostrado) return; const trocou = !mostrado.startsWith(e.id + '|'); mostrado = k;
  cartao.classList.toggle('faixa', !!e.faixa && !fora);
  const c = s => cartao.querySelector(s), noMais = !fora && [typeof e.alvo === 'function' ? e.alvo() : e.alvo].flat().some(a => window.Celular?.guardada(a)), nick = window.Conta?.nick;
  c('#to-t').textContent = nick ? e.titulo.replace('{nick}', nick) : e.titulo.replace(/,? ?\{nick\}/, ''); c('.to-p').textContent = (window.Celular?.ativo && e.celular || e.texto) + (noMais ? ' No celular, fica no botão Mais.' : '');
  c('.to-f').textContent = fora ? 'Volte para a Hunt para continuar.' : f; c('.to-f').hidden = !fora && !f;
  const vai = c('[data-to=vai]'); vai.textContent = fora ? 'Voltar para a Hunt' : f ? 'Pular este passo' : e.botao || 'Próximo'; vai.classList.toggle('off', !fora && !!f); vai.classList.toggle('ouro', fora || !f);
  c('[data-to=volta]').hidden = anterior() < 0; c('[data-to=sair]').hidden = e.id === 'fim';
  const b = c('.to-l'); b.setAttribute('aria-valuemax', lista.length); b.setAttribute('aria-valuenow', n + 1); b.firstChild.style.transform = `scaleX(${(n + 1) / lista.length})`;
  const g = c('.to-g'); if (!g.src && window.HuntCenario) g.src = window.HuntCenario.treinador(0, 0).toDataURL();
  if (trocou) { cartao.classList.remove('entra'); void cartao.offsetWidth; cartao.classList.add('entra'); if (!f && (document.activeElement === document.body || raiz.contains(document.activeElement))) vai.focus({preventScroll: true}); }
}
function lugar(alvo) {
  const W = innerWidth, A = innerHeight, w = cartao.offsetWidth, h = cartao.offsetHeight, G = 18, B = 10, prende = (v, m) => Math.max(B, Math.min(m - B, v)); let x = (W - w) / 2, y = (A - h) / 2;
  anel.classList.toggle('sem', !alvo);
  if (alvo) {
    const r = alvo.getBoundingClientRect(), p = 6, l = Math.max(3, r.left - p), t = Math.max(3, r.top - p), d = Math.min(W - 3, r.right + p), b = Math.min(A - 3, r.bottom + p);
    Object.assign(anel.style, {left: l + 'px', top: t + 'px', width: Math.max(0, d - l) + 'px', height: Math.max(0, b - t) + 'px'});
    const cx = prende((l + d - w) / 2, W - w), cy = prende((t + b - h) / 2, A - h), topo = 46;       // topo: espaço da figura em cima do cartão
    [x, y] = d + G + w + B < W ? [d + G, Math.max(topo, cy)] : l - G - w > B ? [l - G - w, Math.max(topo, cy)] : b + G + topo + h < A ? [cx, b + G + topo - 10] : t - G - h > topo ? [cx, t - G - h] : [prende(d - w - G, W - w), prende(b - h - G, A - h)];
  }
  if (cartao.classList.contains('faixa')) y = B;
  cartao.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}

/* ---------- Andamento ---------- */
function comecar(l) { if (!l.length) return; tirarConvite(); montar(); lista = l; n = 0; desde = agora(); mostrado = ''; ligar(); passo(); }
function ir(i) { vi(lista[n].id); if (i >= lista.length) return acabar(); n = i; desde = agora(); mostrado = ''; avisou = null; passo(); }
function acabar() { const g = ler() || {v: []}; g.a = 0; gravar(g); lista = null; esconder(); raiz.remove(); }
/* sair vale como visto: o tour não insiste, só volta quando houver parada nova */
function sair() { gravar({v: TODAS.map(e => e.id), a: 0}); lista = null; esconder(); raiz.remove(); }
const anterior = () => { let i = n - 1; while (i >= 0 && lista[i].feito) i--; return i; };
function tocar(q) {
  if (!lista || !q) return; const e = lista[n];
  if (q === 'sair') sair(); else if (q === 'volta') { const i = anterior(); if (i >= 0) { n = i; desde = agora(); mostrado = ''; avisou = null; passo(); } }
  else if (e.tela === 'hunt' && !visivel('#hunt')) location.hash = 'hunt'; else ir(n + 1);
}
const janelas = () => [...document.querySelectorAll('dialog[open]')].filter(visivel);
function passo() {
  if (!lista) return; if (fora()) { lista = null; esconder(); return; }
  for (let v = 0; v < TODAS.length; v++) {
    const e = lista[n]; if (e.feito?.(jogo())) { ir(n + 1); return; }
    const longe = e.tela === 'hunt' && !visivel('#hunt'), alvo = longe ? $('#nav [data-v=hunt]') : e.alvo ? achar(e.alvo) : null, jan = janelas().at(-1);
    // a pessoa abriu outra janela: o tour sai da frente e volta quando ela fechar
    if (jan && !(alvo && jan.contains(alvo)) || !jan && document.body.classList.contains('com-janela') && !longe) { desde = agora(); esconder(); return; }
    if (e.alvo && !alvo) { if (agora() - desde < 2500) { esconder(); return; } ir(n + 1); return; }
    morar(jan || document.body); texto(e); if (alvo && avisou !== alvo) { avisou = alvo; alvo.scrollIntoView({block: 'nearest', inline: 'nearest'}); } lugar(alvo); return;
  }
}

/* ---------- Convite pequeno, para quem já fez o tour ---------- */
function tirarConvite() { convite?.remove(); convite = null; }
function convidar(l) {
  convite = document.createElement('aside'); convite.className = 'to-v win'; convite.setAttribute('aria-label', 'Tour guiado');
  convite.innerHTML = '<strong></strong><p></p><div><button class="b off">Agora não</button><button class="b ouro">Ver o tour</button></div>';
  convite.querySelector('strong').textContent = 'Tem novidade no tour';
  convite.querySelector('p').textContent = l.length > 1 ? `São ${l.length} paradas que você ainda não viu.` : `Uma parada nova: ${l[0].titulo.toLowerCase()}.`;
  const [nao, sim] = convite.querySelectorAll('button'); nao.onclick = () => { gravar({v: TODAS.map(e => e.id), a: 0}); tirarConvite(); }; sim.onclick = () => comecar(l); document.body.append(convite);
}

/* ---------- Quando começar ---------- */
const fora = () => window.Conta && window.Conta.estado !== 'dentro';
function olhar() {
  if (!window.Conta || fora()) { if (lista) passo(); tirarConvite(); if (!lista) desligar(); return; }
  if (lista) return passo();
  if (convite || !window.DEX?.dados.length || janelas().length) return;
  const g = ler();
  if (!g) { gravar({v: [], a: 1}); return comecar(TODAS); }                           // primeiro acesso, de conta nova ou antiga
  if (g.a) return comecar(TODAS.filter(e => !g.v.includes(e.id)));                     // parou no meio, por exemplo ao recarregar
  if (window.Inicio?.pendente?.()) return;                                             // o convite espera a caixa de novidades
  const l = faltam(g); if (l.length) convidar(l); else desligar();
}
function ligar() { relogio ||= setInterval(olhar, 200); }
function desligar() { clearInterval(relogio); relogio = 0; }
addEventListener('conta', () => { ligar(); });
addEventListener('resize', () => lista && passo());
document.addEventListener('click', e => { if (!e.target.closest?.('[data-tour-abrir]')) return; const j = e.target.closest('dialog'); if (j?.open) j.close(); comecar(TODAS); });
if (window.Conta) ligar();
window.Tour = {abrir: () => comecar(TODAS), get aberto() { return !!lista; }, vez: () => !!lista || !!window.Conta && !fora() && ler()?.a !== 0};
})();
