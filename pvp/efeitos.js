/* Efeitos visuais dos golpes do PvP. Só desenho: não muda dano, tempo nem resultado da luta.
   As figuras (chama, gota, cristal, folha...) são pintadas aqui mesmo, uma vez, e depois reaproveitadas. */
/* Cada tela que lê window.PvPEfeitos recebe um desenhista só dela: a hunt e o PvP desenham ao mesmo tempo. Leia uma vez e guarde. */
(function () {
function criar() {
'use strict';
const TAU = Math.PI * 2, R = Math.random, ri = (a, b) => a + R() * (b - a), pega = l => l[R() * l.length | 0];
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sai = k => 1 - (1 - k) ** 3, onda = k => Math.sin(lim(k, 0, 1) * Math.PI);
let g, C = 50, P = [], S = [], TX = null, escuro = 0, escuroAlvo = 0, treme = 0;

/* ---------- Figuras ---------- */
function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
const rad = (x, r, l, cx, cy) => { const q = x.createRadialGradient(cx, cy, 0, cx, cy, r); l.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
const lin = (x, a, b, c, d, l) => { const q = x.createLinearGradient(a, b, c, d); l.forEach(([p, k]) => q.addColorStop(p, k)); return q; };
const brilho = (r, gg, b) => tela(64, 64, x => { x.fillStyle = rad(x, 32, [[0, `rgba(255,255,255,1)`], [.16, `rgba(${r},${gg},${b},.95)`], [.45, `rgba(${r},${gg},${b},.35)`], [1, `rgba(${r},${gg},${b},0)`]], 32, 32); x.fillRect(0, 0, 64, 64); });
const nuvem = (r, gg, b) => tela(96, 96, x => { for (let i = 0; i < 16; i++) { const a = R() * TAU, d = R() * 24, s = 14 + R() * 16, cx = 48 + Math.cos(a) * d, cy = 48 + Math.sin(a) * d; x.fillStyle = rad(x, s, [[0, `rgba(${r},${gg},${b},.34)`], [1, `rgba(${r},${gg},${b},0)`]], cx, cy); x.fillRect(0, 0, 96, 96); } });
const chama = (a, b, c) => tela(64, 96, x => { const f = (s, cor, bl) => { x.save(); x.translate(32, 92); x.scale(s, s); x.shadowColor = cor; x.shadowBlur = bl; x.fillStyle = cor; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-30, -4, -26, -36, -9, -50); x.bezierCurveTo(-11, -38, -3, -36, -2, -46); x.bezierCurveTo(-2, -62, 4, -70, 2, -84); x.bezierCurveTo(18, -66, 30, -40, 23, -18); x.bezierCurveTo(19, -4, 10, 0, 0, 0); x.fill(); x.restore(); }; f(1, a, 8); f(.7, b, 5); f(.4, c, 4); });
function figuras() {
  const o = {b: {}, n: {}};
  const cores = {branco: [255,255,255], fogo: [255,120,30], ouro: [255,205,70], agua: [70,160,255], ciano: [130,235,255], verde: [110,220,80], lima: [205,235,70], roxo: [170,80,220], rosa: [255,95,175], lilas: [190,150,255], terra: [205,150,75], sangue: [230,50,60], indigo: [95,75,235], prata: [190,205,235]};
  for (const k in cores) o.b[k] = brilho(...cores[k]);
  for (const [k, c] of Object.entries({poeira: [196,164,112], fumaca: [70,55,70], nevoa: [225,245,255], veneno: [150,60,185], sombra: [45,22,80], espuma: [220,245,255], fada: [255,190,235]})) o.n[k] = nuvem(...c);
  o.chama = chama('#e8431f', '#ff9a2e', '#fff0a0'); o.drag = chama('#3a22c8', '#7d62ff', '#a8f4ff'); o.fatuo = chama('#3b2183', '#8d5cff', '#f0d8ff');
  o.gota = tela(40, 56, x => { x.fillStyle = lin(x, 0, 0, 40, 56, [[0, '#e8fbff'], [.4, '#5cb8ff'], [1, '#1d58c9']]); x.beginPath(); x.moveTo(20, 2); x.bezierCurveTo(26, 18, 37, 26, 37, 37); x.arc(20, 37, 17, 0, Math.PI); x.bezierCurveTo(3, 26, 14, 18, 20, 2); x.fill(); x.fillStyle = '#fffc'; x.beginPath(); x.ellipse(13, 36, 3.5, 8, .3, 0, TAU); x.fill(); });
  o.cristal = tela(48, 112, x => { const t = (p, c) => { x.fillStyle = c; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.fill(); }; t([[24,0],[44,34],[36,112],[12,112],[4,34]], '#7fd6f2'); t([[24,0],[24,112],[12,112],[4,34]], '#e9fcff'); t([[24,0],[44,34],[33,40],[24,30]], '#c4f3ff'); t([[24,30],[33,40],[30,112],[24,112]], '#4aa7d6'); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(4, 34); x.lineTo(24, 30); x.lineTo(44, 34); x.stroke(); });
  o.folha = tela(56, 28, x => { x.fillStyle = lin(x, 0, 0, 56, 28, [[0, '#d4f58a'], [.5, '#62bd3c'], [1, '#246b2a']]); x.beginPath(); x.moveTo(2, 14); x.quadraticCurveTo(24, -8, 54, 14); x.quadraticCurveTo(24, 36, 2, 14); x.fill(); x.strokeStyle = '#eaffbe'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(3, 14); x.lineTo(50, 14); for (const k of [14, 24, 34]) { x.moveTo(k, 14); x.lineTo(k + 7, 7); x.moveTo(k, 14); x.lineTo(k + 7, 21); } x.stroke(); });
  // pedra: contorno irregular, lados sombreados e uma face de cima mais clara, com rachadura
  const pedra = (a, b, c) => tela(72, 72, x => {
    const n = 8, raios = [31, 27, 33, 29, 32, 26, 31, 28], fora = raios.map((r, i) => [36 + Math.cos(i / n * TAU) * r, 37 + Math.sin(i / n * TAU) * r]);
    const topo = fora.map(([p, q], i) => [31 + (p - 36) * (i % 2 ? .5 : .62), 28 + (q - 37) * (i % 2 ? .5 : .58)]);
    const forma = l => { x.beginPath(); l.forEach(q => x.lineTo(...q)); x.closePath(); };
    forma(fora); x.fillStyle = b; x.fill();
    fora.forEach((q, i) => { const k = (i + 1) % n, luz = -Math.cos((i + .5) / n * TAU - .9); forma([q, fora[k], topo[k], topo[i]]); x.fillStyle = b; x.fill(); x.globalAlpha = Math.abs(luz) * .85; x.fillStyle = luz > 0 ? a : c; x.fill(); x.globalAlpha = 1; });
    forma(topo); x.fillStyle = lin(x, 14, 10, 50, 48, [[0, '#fff3d2'], [.35, a], [1, b]]); x.fill();
    x.strokeStyle = c; x.globalAlpha = .6; x.lineWidth = 1.5; x.beginPath(); x.moveTo(26, 18); x.lineTo(32, 27); x.lineTo(29, 34); x.lineTo(37, 41); x.stroke(); x.globalAlpha = 1;
    forma(fora); x.strokeStyle = '#2e2012'; x.lineWidth = 2.5; x.lineJoin = 'round'; x.stroke();
  });
  o.pedra = pedra('#d9c48c', '#9c824e', '#5a4727'); o.torrao = pedra('#e2b374', '#a9713a', '#633c1c');
  o.estrela = tela(96, 96, x => { x.translate(48, 48); x.fillStyle = rad(x, 46, [[0, '#fff'], [.3, '#fffd'], [1, '#fff0']], 0, 0); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, -46); x.quadraticCurveTo(4, -5, 24, 0); x.quadraticCurveTo(4, 5, 0, 46); x.quadraticCurveTo(-4, 5, -24, 0); x.quadraticCurveTo(-4, -5, 0, -46); x.fill(); } });
  o.impacto = tela(128, 128, x => { x.translate(64, 64); x.beginPath(); for (let i = 0; i < 22; i++) { const r = i % 2 ? 24 : 42 + (i * 7 % 20); x.lineTo(Math.cos(i / 22 * TAU) * r, Math.sin(i / 22 * TAU) * r); } x.fillStyle = rad(x, 62, [[0, '#fff'], [.4, '#ffe38a'], [.7, '#ff8a3a'], [1, '#e23b1c']], 0, 0); x.fill(); });
  o.bolha = tela(56, 56, x => { x.fillStyle = rad(x, 27, [[0, 'rgba(230,150,255,.12)'], [.7, 'rgba(180,70,215,.5)'], [.93, 'rgba(236,170,255,.95)'], [1, 'rgba(236,170,255,0)']], 28, 28); x.beginPath(); x.arc(28, 28, 27, 0, TAU); x.fill(); x.fillStyle = '#fffd'; x.beginPath(); x.ellipse(19, 17, 6, 3.6, -.7, 0, TAU); x.fill(); });
  const corte = (a, b) => tela(144, 144, x => { x.shadowColor = b; x.shadowBlur = 12; x.fillStyle = lin(x, 20, 20, 120, 124, [[0, a], [.5, '#fff'], [1, b]]); x.beginPath(); x.moveTo(20, 16); x.quadraticCurveTo(132, 26, 124, 132); x.quadraticCurveTo(108, 52, 20, 16); x.fill(); });
  o.garra = corte('#7b1fa8', '#ff2f5e'); o.vento = corte('#cfe2ff', '#8fb4ff'); o.lamina = corte('#dfe6f7', '#8c98ba'); o.inseto = corte('#eaff7a', '#8fae12');
  o.coracao = tela(56, 52, x => { x.fillStyle = lin(x, 0, 0, 0, 52, [[0, '#ffe3f5'], [.5, '#ff8ed4'], [1, '#e64fae']]); x.beginPath(); x.moveTo(28, 50); x.bezierCurveTo(-14, 22, 8, -8, 28, 12); x.bezierCurveTo(48, -8, 70, 22, 28, 50); x.fill(); x.fillStyle = '#fffb'; x.beginPath(); x.ellipse(16, 16, 6, 4, -.6, 0, TAU); x.fill(); });
  o.punho = tela(80, 72, x => { x.fillStyle = '#7a1f10'; x.beginPath(); x.roundRect(6, 8, 68, 58, 16); x.fill(); for (let i = 0; i < 4; i++) { x.fillStyle = lin(x, 0, 8, 0, 60, [[0, '#fff0c8'], [.45, '#ffa04a'], [1, '#d94a1e']]); x.beginPath(); x.roundRect(10 + i * 15.5, 11, 13.5, 34, 6); x.fill(); } x.fillStyle = lin(x, 0, 40, 0, 66, [[0, '#ffc27a'], [1, '#c43f18']]); x.beginPath(); x.roundRect(10, 40, 46, 22, 9); x.fill(); });
  o.fantasma = tela(88, 96, x => { x.shadowColor = '#a87bff'; x.shadowBlur = 10; x.fillStyle = lin(x, 0, 6, 0, 94, [[0, '#6a45c9'], [.6, '#3a2180'], [1, '#3a218000']]); x.beginPath(); x.moveTo(10, 92); x.bezierCurveTo(4, 20, 24, 8, 44, 8); x.bezierCurveTo(64, 8, 84, 20, 78, 92); x.quadraticCurveTo(66, 74, 56, 90); x.quadraticCurveTo(44, 72, 32, 90); x.quadraticCurveTo(22, 74, 10, 92); x.fill(); x.shadowBlur = 6; x.fillStyle = '#ffd6ff'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(44 + s * 6, 42); x.lineTo(44 + s * 24, 30); x.lineTo(44 + s * 20, 46); x.fill(); } x.beginPath(); x.arc(44, 54, 12, .15, Math.PI - .15); x.fill(); });
  o.dragao = tela(120, 96, x => { x.shadowColor = '#7be9ff'; x.shadowBlur = 8; x.fillStyle = lin(x, 0, 0, 120, 96, [[0, '#4326d6'], [.6, '#7a5cff'], [1, '#8ff2ff']]); x.beginPath(); x.moveTo(4, 50); x.lineTo(30, 28); x.lineTo(16, 4); x.lineTo(54, 20); x.lineTo(46, 2); x.lineTo(80, 24); x.quadraticCurveTo(104, 30, 118, 46); x.lineTo(82, 52); x.lineTo(110, 66); x.quadraticCurveTo(84, 84, 56, 72); x.lineTo(26, 88); x.lineTo(32, 66); x.fill(); x.shadowBlur = 0; x.fillStyle = '#fff6a8'; x.beginPath(); x.moveTo(64, 34); x.lineTo(80, 40); x.lineTo(66, 43); x.fill(); x.fillStyle = '#fff'; for (const a of [88, 96, 104]) { x.beginPath(); x.moveTo(a, 49); x.lineTo(a + 5, 48); x.lineTo(a + 1, 57); x.fill(); } });
  o.espada = tela(32, 128, x => { x.fillStyle = '#eef3ff'; x.beginPath(); x.moveTo(16, 126); x.lineTo(6, 104); x.lineTo(7, 24); x.lineTo(16, 24); x.fill(); x.fillStyle = '#8b98bd'; x.beginPath(); x.moveTo(16, 126); x.lineTo(26, 104); x.lineTo(25, 24); x.lineTo(16, 24); x.fill(); x.fillStyle = '#d6a848'; x.fillRect(1, 18, 30, 8); x.fillStyle = '#6d4a2a'; x.fillRect(12, 0, 8, 18); });
  o.lua = tela(120, 120, x => { x.shadowColor = '#ffc6f2'; x.shadowBlur = 14; x.fillStyle = rad(x, 50, [[0, '#fff'], [.75, '#ffe2f8'], [1, '#ff9fdf']], 60, 60); x.beginPath(); x.arc(60, 60, 44, 0, TAU); x.fill(); x.shadowBlur = 0; x.fillStyle = '#f3a6dc66'; for (const [a, b, r] of [[46,46,9],[74,58,12],[52,78,7],[80,82,5]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } });
  return o;
}

/* ---------- Partículas e cenas ---------- */
// pt(figura, x, y, {vx,vy: por segundo; g: gravidade; t: vida ms; s: tamanho em casas; s2: tamanho final; r,vr: giro; add: luz; seg: aponta para onde vai})
const pt = (f, x, y, o) => { if (P.length < 620) P.push({f, x, y, vx: 0, vy: 0, g: 0, t: 500, s: .4, s2: null, r: 0, vr: 0, a: 1, i: 0, esp: 0, fr: 0, ...o}); };
const leque = (n, f) => { for (let i = 0; i < n; i++) f(R() * TAU, i); };
const cena = (vida, f, o) => S.push({vida, f, t: 0, ...o});
const img = (f, x, y, s, r, a, add, sy) => { if (a <= 0 || s <= 0) return; a = Math.min(1, a); g.save(); g.translate(x, y); if (r) g.rotate(r); const w = s * C, h = w * f.height / f.width * (sy || 1); g.globalAlpha = add ? a * .8 : a; g.drawImage(f, -w / 2, -h / 2, w, h); if (add) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .35; g.drawImage(f, -w / 2, -h / 2, w, h); } g.restore(); };
const anel = (x, y, r, w, cor, a, ac) => { if (a <= 0 || r <= 0) return; g.save(); a = Math.min(1, a); g.beginPath(); g.ellipse(x, y, r * C, r * C * (ac || 1), 0, 0, TAU); g.strokeStyle = cor; g.globalAlpha = a * .4; g.lineWidth = Math.max(1, w * 2); g.stroke(); g.globalAlpha = a; g.lineWidth = Math.max(.8, w); g.stroke(); g.strokeStyle = '#fff'; g.globalAlpha = a * .7; g.lineWidth = Math.max(.4, w * .3); g.stroke(); g.restore(); };
const choque = (x, y, cor, r, t) => cena(t || 420, k => anel(x, y + C * .22, r * sai(k), 9 * (1 - k), cor, 1 - k, .5));
const clarao = (x, y, b, s, t) => cena(t || 260, k => img(TX.b[b], x, y, s * (.5 + k * .7), 0, 1 - k, true));
function raio(x, y, X, Y, w, cor) { const n = 9, dx = X - x, dy = Y - y, D = Math.hypot(dx, dy) || 1, q = [[x, y]]; for (let i = 1; i < n; i++) { const d = (R() - .5) * D * .22; q.push([x + dx * i / n - dy / D * d, y + dy * i / n + dx / D * d]); } q.push([X, Y]); g.save(); g.lineJoin = g.lineCap = 'round'; for (const [l, c] of [[w * 3.6, '#ff8a00'], [w * 1.9, cor], [w * .8, '#ffffff']]) { g.globalAlpha = l > w * 3 ? .55 : 1; g.lineWidth = l; g.strokeStyle = c; g.beginPath(); q.forEach(p => g.lineTo(...p)); g.stroke(); } g.restore(); if (R() < .5) { const [a, b] = q[3 + (R() * 4 | 0)], r = R() * TAU; g.save(); g.strokeStyle = cor; g.lineWidth = w * .6; g.beginPath(); g.moveTo(a, b); g.lineTo(a + Math.cos(r) * C * .4, b + Math.sin(r) * C * .4); g.stroke(); g.restore(); } }
// tornado de figuras girando em volta do alvo
const espiral = (fig, n, cor, o) => (X, Y, m) => { const q = Array.from({length: n}, (_, i) => ({a: R() * TAU, h: i / n, v: ri(8, 13), s: ri(.7, 1.2)})); cena(o.t || 800, k => { for (const p of q) { const h = (p.h + k * 1.1) % 1, r = (o.cone ? .15 + h * .75 : .8 * (1 - k * .5)) * m, a = p.a + k * p.v; img(fig(), X + Math.cos(a) * r * C, Y + C * .35 - h * 1.35 * m * C + Math.sin(a) * r * C * .3, o.s * p.s * m, o.giro ? a + 1.57 : 0, onda(k) * 1.4 * (Math.sin(a) > -.3 ? 1 : .55), o.add); } if (cor) img(TX.b[cor], X, Y, 1.6 * m, 0, onda(k) * .5, true); }); };

/* Viagem do golpe até o alvo (180 ms). Cada raça tem a sua */
const TIRO = {
  NORMAL: (x, y) => pt(TX.estrela, x, y, {s: .5, s2: .1, t: 240, add: 1, r: R() * 3}),
  FIRE: (x, y, a, m) => { pt(TX.chama, x, y, {s: .55 * m, s2: .15, t: 300, add: 1, r: a + 1.57, vx: ri(-30, 30), vy: ri(-50, 10)}); pt(TX.b.fogo, x, y, {s: .8 * m, s2: .2, t: 240, add: 1}); },
  WATER: (x, y, a, m) => { for (let i = 0; i < 2; i++) pt(TX.gota, x + ri(-8, 8), y + ri(-8, 8), {s: .3 * m, s2: .1, t: 320, r: a - 1.57, vx: ri(-40, 40), vy: ri(-40, 40), g: 160}); pt(TX.b.agua, x, y, {s: .7 * m, s2: .2, t: 220, add: 1}); },
  GRASS: (x, y, a, m) => pt(TX.folha, x + ri(-10, 10), y + ri(-10, 10), {s: .5 * m, s2: .2, t: 420, r: R() * 6, vr: ri(-10, 10), vx: Math.cos(a) * 60, vy: Math.sin(a) * 60}),
  ICE: (x, y, a, m) => { pt(TX.cristal, x + ri(-6, 6), y + ri(-6, 6), {s: .26 * m, s2: .08, t: 300, r: a + 1.57}); pt(TX.n.nevoa, x, y, {s: .8 * m, s2: 1.1, t: 340, a: .5}); },
  FIGHTING: (x, y, a, m) => { pt(TX.punho, x, y, {s: .62 * m, t: 90, a: .75, r: a}); pt(TX.b.fogo, x, y, {s: .6 * m, s2: .1, t: 200, add: 1}); },
  POISON: (x, y, a, m) => { pt(TX.bolha, x + ri(-8, 8), y + ri(-8, 8), {s: .35 * m, s2: .12, t: 420, vy: -30, vx: ri(-30, 30)}); pt(TX.n.veneno, x, y, {s: .7 * m, s2: 1, t: 360, a: .5}); },
  GROUND: (x, y, a, m) => { pt(TX.torrao, x + ri(-8, 8), y + 10, {s: .3 * m, t: 380, vy: ri(-190, -80), vx: ri(-40, 40), g: 620, vr: 6}); pt(TX.n.poeira, x, y + 10, {s: .7 * m, s2: 1.2, t: 420, a: .6}); },
  FLYING: (x, y, a, m) => pt(TX.vento, x, y, {s: .95 * m, s2: .5, t: 260, add: 1, r: a + .8, a: .8}),
  PSYCHIC: (x, y, a, m) => { pt(TX.b.rosa, x, y, {s: .9 * m, s2: .2, t: 280, add: 1}); choque(x, y - C * .22, '#ff7ac0', .4 * m, 240); },
  BUG: (x, y, a, m) => { for (let i = 0; i < 2; i++) pt(TX.b.lima, x + ri(-16, 16), y + ri(-16, 16), {s: .28 * m, s2: .08, t: 360, add: 1, vx: ri(-70, 70), vy: ri(-70, 70)}); },
  GHOST: (x, y, a, m) => { pt(TX.fatuo, x, y, {s: .5 * m, s2: .15, t: 340, add: 1, vy: -40, vx: ri(-20, 20)}); pt(TX.n.sombra, x, y, {s: .9 * m, s2: .5, t: 320, a: .8}); },
  DRAGON: (x, y, a, m) => { pt(TX.dragao, x, y, {s: .85 * m, t: 80, r: a, a: .8, esp: Math.cos(a) < 0}); pt(TX.drag, x, y, {s: .5 * m, s2: .1, t: 320, add: 1, r: a + 1.57}); },
  DARK: (x, y, a, m) => { pt(TX.n.sombra, x, y, {s: .9 * m, s2: 1.1, t: 340, a: .9}); pt(TX.b.sangue, x, y, {s: .4 * m, s2: .1, t: 220, add: 1}); },
  STEEL: (x, y, a, m) => { pt(TX.espada, x, y, {s: .2 * m, t: 110, r: a - 1.57}); pt(TX.b.prata, x, y, {s: .5 * m, s2: .1, t: 220, add: 1}); },
  FAIRY: (x, y, a, m) => { pt(pega([TX.coracao, TX.estrela]), x + ri(-8, 8), y + ri(-8, 8), {s: .32 * m, s2: .1, t: 460, add: 1, vy: ri(-40, 10), vx: ri(-30, 30), vr: 3}); pt(TX.b.rosa, x, y, {s: .6 * m, s2: .1, t: 240, add: 1}); }
};
/* Chegada comum: a figura da raça estoura no alvo */
const estouro = (figs, cor, o) => (X, Y, m) => { clarao(X, Y, cor, 1.5 * m); leque(Math.round((o.n || 9) * m), a => { const v = ri(70, 190) * m; pt(pega(figs()), X, Y, {vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.sobe || 0), g: o.g || 0, s: (o.s || .35) * ri(.7, 1.2), s2: .06, t: ri(320, 560), r: o.solto ? R() * 6 : a + 1.57, vr: o.solto ? ri(-8, 8) : 0, add: o.add}); }); };
const BATE = {
  NORMAL: (X, Y, m) => { cena(220, k => img(TX.impacto, X, Y, (.7 + k * .7) * m, k, 1 - k)); estouro(() => [TX.estrela], 'branco', {add: 1})(X, Y, m); },
  FIRE: (X, Y, m) => { estouro(() => [TX.chama, TX.b.fogo], 'fogo', {add: 1, g: -260, s: .45, n: 11})(X, Y, m); pt(TX.n.fumaca, X, Y, {s: .8, s2: 1.6, vy: -50, t: 640, a: .5}); },
  WATER: (X, Y, m) => { estouro(() => [TX.gota], 'agua', {g: 520, sobe: 90, s: .3, n: 12})(X, Y, m); choque(X, Y, '#2f8df0', .9 * m); },
  GRASS: estouro(() => [TX.folha], 'verde', {solto: 1, g: 90, s: .45, n: 10}),
  ELECTRIC: (X, Y, m) => { cena(300, k => { for (let i = 0; i < 3; i++) { const a = R() * TAU; raio(X, Y, X + Math.cos(a) * C * .75 * m, Y + Math.sin(a) * C * .75 * m, 1.6 * m, '#ffe23d'); } }); estouro(() => [TX.b.ouro, TX.estrela], 'ouro', {add: 1, s: .25})(X, Y, m); },
  ICE: (X, Y, m) => { estouro(() => [TX.cristal], 'ciano', {s: .2, g: 160, n: 10})(X, Y, m); pt(TX.n.nevoa, X, Y, {s: .9, s2: 1.8 * m, t: 560, a: .7}); },
  FIGHTING: (X, Y, m) => { cena(260, k => { img(TX.impacto, X, Y, (.8 + k * .8) * m, k * .7, 1 - k); img(TX.punho, X, Y, .75 * m * (1.2 - k * .3), 0, 1.4 - k * 1.5); }); choque(X, Y, '#ff7a2c', m); },
  POISON: (X, Y, m) => { estouro(() => [TX.bolha], 'roxo', {g: -120, solto: 1, s: .35, n: 10})(X, Y, m); pt(TX.n.veneno, X, Y, {s: .9, s2: 1.9 * m, t: 640, a: .8}); },
  GROUND: (X, Y, m) => { estouro(() => [TX.torrao], 'terra', {g: 760, sobe: 190, solto: 1, s: .34, n: 9})(X, Y + 10, m); for (const s of [-1, 1]) pt(TX.n.poeira, X, Y + 14, {vx: s * 80, s: .8, s2: 1.6 * m, t: 560, a: .7}); },
  FLYING: (X, Y, m) => { for (let i = 0; i < 3; i++) { const r = R() * TAU; cena(260 + i * 60, k => img(TX.vento, X, Y, (.8 + k * .6) * m, r + k * 2, onda(k), true)); } clarao(X, Y, 'branco', m); },
  PSYCHIC: (X, Y, m) => { for (let i = 0; i < 3; i++) cena(380 + i * 90, k => anel(X, Y, (1 - k) * m, 4, ['#ff5fa2', '#d25cff', '#ffc4e6'][i], onda(k))); clarao(X, Y, 'rosa', 1.7 * m, 380); },
  BUG: (X, Y, m) => { for (let i = 0; i < 2; i++) cena(260, k => img(TX.inseto, X, Y, (.8 + k * .3) * m, i * 1.57 + .4, onda(k), true)); estouro(() => [TX.b.lima], 'lima', {add: 1, s: .22, n: 12})(X, Y, m); },
  ROCK: (X, Y, m) => { cena(170, k => img(TX.pedra, X, Y - C * 1.7 * (1 - k * k), .8 * m, k * 3, 1), {fim: () => { estouro(() => [TX.pedra], 'terra', {g: 760, sobe: 150, solto: 1, s: .3, n: 8})(X, Y, m); pt(TX.n.poeira, X, Y + 12, {s: .9, s2: 1.8 * m, t: 520, a: .7}); }}); },
  GHOST: (X, Y, m) => { cena(460, k => img(TX.fantasma, X, Y - k * C * .4, (.6 + k * .7) * m, 0, onda(k))); estouro(() => [TX.fatuo], 'lilas', {add: 1, g: -120, s: .35, n: 8})(X, Y, m); },
  DRAGON: (X, Y, m) => { estouro(() => [TX.drag, TX.b.indigo], 'indigo', {add: 1, s: .42, n: 11})(X, Y, m); choque(X, Y, '#8f7bff', 1.1 * m); },
  DARK: (X, Y, m) => { for (let i = 0; i < 3; i++) cena(220 + i * 60, k => img(TX.garra, X + (i - 1) * C * .17, Y, (.9 + k * .2) * m, -.2, onda(k))); pt(TX.n.sombra, X, Y, {s: 1, s2: 1.7 * m, t: 480}); },
  STEEL: (X, Y, m) => { for (let i = 0; i < 2; i++) cena(260, k => img(TX.lamina, X, Y, (.9 + k * .3) * m, i * 1.6 + .3, onda(k), true)); estouro(() => [TX.estrela, TX.b.prata], 'prata', {add: 1, s: .26, g: 260})(X, Y, m); },
  FAIRY: (X, Y, m) => { estouro(() => [TX.coracao, TX.estrela], 'rosa', {solto: 1, s: .3, g: -40, n: 11})(X, Y, m); pt(TX.n.fada, X, Y, {s: .9, s2: 1.8 * m, t: 560, a: .7}); }
};
/* Golpes de 600 e Z-Move: uma cena própria por raça. m = 1 no golpe de 600 e 1,5 no Z-Move */
const chove = (n, passo, f) => { for (let i = 0; i < n; i++) cena(i * passo + 1, () => {}, {fim: () => f(i)}); };
const GRANDE = {
  NORMAL: (X, Y, m) => { cena(700, k => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + k; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = onda(k) * .5; g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * 2 * m * C, Y + Math.sin(a) * 2 * m * C); g.lineTo(X + Math.cos(a + .16) * 2 * m * C, Y + Math.sin(a + .16) * 2 * m * C); g.fill(); g.restore(); } img(TX.impacto, X, Y, (.8 + sai(k)) * m, k, 1.2 - k * 1.2); }); for (let i = 0; i < 3; i++) cena(500 + i * 120, k => anel(X, Y, 1.7 * m * sai(k), 8 * (1 - k), '#ffb52e', 1 - k)); BATE.NORMAL(X, Y, 1.4 * m); },
  FIRE: (X, Y, m) => { cena(850, k => { img(TX.b.fogo, X, Y + C * .2, 2.8 * m, 0, onda(k) * .9, true); for (let i = 0; i < 13; i++) { const f = (i * .37 + k * 2.6) % 1, a = i * 2.4; img(TX.chama, X + Math.cos(a) * .5 * m * C * (1 - f * .5), Y + C * .3 - f * 1.6 * m * C, (1 - f * .55) * .9 * m, Math.sin(k * 20 + i) * .15, onda(k) * 1.5 * (1 - f), i % 2); } }); chove(10, 55, () => pt(TX.b.fogo, X + ri(-1, 1) * C * m, Y, {s: .16, t: 700, vy: ri(-220, -110), vx: ri(-50, 50), add: 1})); choque(X, Y, '#ff9040', 1.6 * m, 600); pt(TX.n.fumaca, X, Y - C, {s: 1.4 * m, s2: 2.4 * m, vy: -50, t: 1000, a: .6}); },
  WATER: (X, Y, m) => { espiral(() => pega([TX.gota, TX.b.agua]), 30, 'agua', {s: .38, cone: 1, t: 850})(X, Y, m); cena(850, k => { for (let i = 0; i < 5; i++) anel(X, Y + C * (.38 - i * .27) * m, (.35 + i * .13) * m * (1 + .1 * Math.sin(k * 30 + i)), 7, i % 2 ? '#2b7fe0' : '#6cc6ff', onda(k) * .85, .34); }); choque(X, Y, '#2f8df0', 1.8 * m, 700); chove(3, 160, () => pt(TX.n.espuma, X + ri(-.6, .6) * C, Y + C * .3, {s: .8 * m, s2: 1.6 * m, t: 600, a: .6})); },
  GRASS: (X, Y, m) => { espiral(() => TX.folha, 34, 'verde', {s: .42, giro: 1, t: 900})(X, Y, m); cena(850, k => { g.save(); g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, h = Math.min(1, k * 2.2) * (k > .75 ? (1 - k) * 4 : 1), x = X + Math.cos(a) * .7 * m * C, y = Y + C * .35 + Math.sin(a) * .2 * m * C; for (const [w, c] of [[8 * m, '#2f6b2a'], [3.5 * m, '#8fdc5a']]) { g.strokeStyle = c; g.lineWidth = w * C / 52; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * C * .5, y - C * .7 * h * m, X + Math.cos(a) * C * .18, y - C * 1.1 * h * m); g.stroke(); } } g.restore(); }); },
  ELECTRIC: (X, Y, m) => { cena(700, k => { img(TX.b.ouro, X, Y, 2.6 * m * ri(.8, 1.1), 0, onda(k), true); if (R() < .8) for (let i = 0; i < 2; i++) raio(X + ri(-1.2, 1.2) * C * m, Y - 4.2 * C, X + ri(-.2, .2) * C, Y, 3.2 * m, pega(['#ffe23d', '#fff08a'])); for (let i = 0; i < 3; i++) { const a = R() * TAU; raio(X, Y, X + Math.cos(a) * 1.3 * m * C, Y + Math.sin(a) * 1.1 * m * C, 1.5 * m, '#8fd8ff'); } }); choque(X, Y, '#ffc400', 1.7 * m, 520); estouro(() => [TX.estrela, TX.b.ouro], 'ouro', {add: 1, s: .3, n: 14})(X, Y, 1.3 * m); },
  ICE: (X, Y, m) => { const q = Array.from({length: 11}, (_, i) => ({a: i / 11 * TAU, d: i % 3 ? .75 : .32, s: ri(.42, .66), r: ri(-.1, .1), e: i * .025})).sort((a, b) => Math.sin(a.a) * a.d - Math.sin(b.a) * b.d); cena(820, k => { img(TX.b.ciano, X, Y, 2.5 * m, 0, onda(k) * .8, true); for (const p of q) { const h = sai(lim((k - p.e) * 4.5, 0, 1)) * (k > .82 ? 1 - (k - .82) * 5.5 : 1), x = X + Math.cos(p.a) * p.d * m * C, y = Y + C * .4 + Math.sin(p.a) * p.d * .4 * m * C, w = p.s * m, H = w * 112 / 48 * h; g.save(); g.translate(x, y); g.rotate(Math.cos(p.a) * .42 + p.r); g.drawImage(TX.cristal, -w * C / 2, -H * C, w * C, H * C); g.restore(); } }, {fim: () => estouro(() => [TX.cristal, TX.b.ciano], 'ciano', {s: .24, g: 420, sobe: 90, n: 16})(X, Y - C * .3, 1.2 * m)}); chove(12, 55, () => pt(TX.b.branco, X + ri(-1.3, 1.3) * C, Y - C * 1.4, {s: .13, t: 700, vy: 130, vx: ri(-40, 40), add: 1})); pt(TX.n.nevoa, X, Y + C * .3, {s: 1.4 * m, s2: 3 * m, t: 950, a: .7}); },
  FIGHTING: (X, Y, m) => { chove(7, 85, i => { const x = X + ri(-.5, .5) * C * m, y = Y + ri(-.55, .4) * C * m; BATE.FIGHTING(x, y, (i === 6 ? 1.7 : .85) * m); treme = Math.max(treme, i === 6 ? 9 : 3); }); choque(X, Y, '#ff7a3c', 1.4 * m, 800); },
  POISON: (X, Y, m) => { cena(900, k => { g.save(); g.globalAlpha = onda(k) * .85; const q = g.createRadialGradient(X, Y + C * .35, 0, X, Y + C * .35, 1.2 * m * C); q.addColorStop(0, '#d65cff'); q.addColorStop(.6, '#6f2496'); q.addColorStop(1, '#4a116000'); g.fillStyle = q; g.beginPath(); g.ellipse(X, Y + C * .35, 1.2 * m * C * sai(k), .5 * m * C * sai(k), 0, 0, TAU); g.fill(); g.restore(); }); chove(24, 32, () => pt(TX.bolha, X + ri(-.9, .9) * C * m, Y + ri(.1, .5) * C, {s: ri(.18, .5) * m, s2: .06, t: ri(420, 760), vy: ri(-170, -70), vx: ri(-20, 20)})); for (let i = 0; i < 4; i++) pt(TX.n.veneno, X + ri(-.6, .6) * C, Y, {s: 1.1 * m, s2: 2 * m, t: 1000, vy: -45, a: .75}); },
  GROUND: (X, Y, m) => { treme = Math.max(treme, 10 * m); const q = Array.from({length: 7}, (_, i) => { const a = i / 7 * TAU + R() * .5, l = [[X, Y + C * .3]]; for (let j = 1; j < 5; j++) l.push([X + Math.cos(a + ri(-.25, .25)) * j * .38 * m * C, Y + C * .3 + Math.sin(a + ri(-.25, .25)) * j * .2 * m * C]); return l; }); cena(900, k => { g.save(); g.lineJoin = 'round'; for (const [w, c] of [[9, '#3b2211'], [4, '#ffb04a']]) { g.globalAlpha = Math.min(1, (1 - k) * 2); g.strokeStyle = c; for (const l of q) { g.lineWidth = w * m * C / 52; g.beginPath(); l.slice(0, 1 + Math.ceil(k * 10)).forEach(p => g.lineTo(...p)); g.stroke(); } } g.restore(); }); chove(16, 36, () => pt(TX.torrao, X + ri(-1, 1) * C * m, Y + C * .35, {s: ri(.2, .55) * m, t: 720, vy: ri(-420, -210), vx: ri(-70, 70), g: 1000, vr: ri(-7, 7)})); for (let i = 0; i < 6; i++) pt(TX.n.poeira, X + ri(-1, 1) * C, Y + C * .35, {s: m, s2: 2.1 * m, t: 900, vx: ri(-80, 80), vy: -24, a: .7}); },
  FLYING: (X, Y, m) => { cena(900, k => { for (let i = 0; i < 9; i++) { const h = i / 9, r = (.18 + h * .85) * m, a = k * 22 + i * .8; g.save(); g.globalAlpha = onda(k) * .8; g.lineCap = 'round'; g.beginPath(); g.ellipse(X + Math.sin(k * 9 + h * 3) * C * .12, Y + C * .4 - h * 1.8 * m * C, r * C, r * C * .3, 0, a, a + 4.3); for (const [w, c] of [[(6 + h * 8), '#5f86dd'], [(2.5 + h * 4), i % 2 ? '#c3d6ff' : '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w * C / 52; g.stroke(); } g.restore(); } }); espiral(() => TX.vento, 8, 0, {s: .7, cone: 1, giro: 1, add: 1, t: 900})(X, Y, m); chove(4, 120, () => pt(TX.n.poeira, X, Y + C * .35, {s: .8, s2: 1.7 * m, vx: ri(-90, 90), t: 600, a: .5})); },
  PSYCHIC: (X, Y, m) => { cena(900, k => { img(TX.b.rosa, X, Y, (1.4 + k) * m, 0, onda(k), true); for (let i = 0; i < 5; i++) { const q = (k * 1.6 + i / 5) % 1; anel(X, Y, (1 - q) * 1.6 * m, 5 * q + 1, ['#ff5fa2', '#c25cff', '#ffd0ea'][i % 3], onda(k) * q * 1.3); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + k * 7, r = 1.25 * m * (1 - k * k); img(TX.b[i % 2 ? 'rosa' : 'lilas'], X + Math.cos(a) * r * C, Y + Math.sin(a) * r * C * .7, .6 * m, 0, 1, true); } }, {fim: () => { clarao(X, Y, 'rosa', 3 * m, 340); estouro(() => [TX.b.rosa, TX.estrela], 'rosa', {add: 1, s: .28, n: 14})(X, Y, 1.2 * m); }}); },
  BUG: (X, Y, m) => { espiral(() => TX.b.lima, 44, 'lima', {s: .24, add: 1, t: 850})(X, Y, 1.2 * m); chove(6, 95, i => cena(240, k => img(TX.inseto, X, Y, (1.1 + k * .3) * m, i * 1.1, onda(k), true))); cena(850, k => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + k * 9, r = .9 * m; img(TX.b.verde, X + Math.cos(a) * r * C, Y + Math.sin(a * 1.7) * r * .7 * C, .4, 0, onda(k), true); } }); },
  ROCK: (X, Y, m) => { chove(9, 75, i => { const x = X + (i === 8 ? 0 : ri(-.9, .9)) * C * m, y = Y + (i === 8 ? 0 : ri(-.4, .5)) * C * m, s = (i === 8 ? 1.5 : ri(.5, .9)) * m, r = R() * 6; cena(230, k => { img(TX.n.fumaca, x, y + C * .3, s * k * 1.4, 0, k * .6, false, .4); img(TX.pedra, x, y - C * 3 * (1 - k * k), s, r + k * 2, 1); }, {fim: () => { treme = Math.max(treme, i === 8 ? 11 : 4); pt(TX.n.poeira, x, y + 10, {s, s2: s * 2.2, t: 620, a: .7}); leque(i === 8 ? 10 : 3, a => pt(TX.pedra, x, y, {vx: Math.cos(a) * 170, vy: Math.sin(a) * 90 - 160, g: 760, s: .2, t: 520, vr: 8})); }}); }); },
  GHOST: (X, Y, m) => { cena(950, k => { img(TX.n.sombra, X, Y, 2.9 * m, k, onda(k) * 1.3); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + k * 4, r = 1.35 * m * (1 - k * .85); img(TX.fantasma, X + Math.cos(a) * r * C, Y + Math.sin(a) * r * .75 * C, .6 * m, 0, onda(k) * 1.3); } if (k > .45) img(TX.fantasma, X, Y - C * .25, (1 + (k - .45) * 2) * m, 0, onda((k - .45) / .55)); }); chove(12, 60, () => pt(TX.fatuo, X + ri(-1, 1) * C * m, Y + C * .4, {s: .38 * m, s2: .1, t: 700, vy: ri(-160, -70), add: 1})); },
  DRAGON: (X, Y, m) => { cena(950, k => { img(TX.b.indigo, X, Y, 2.8 * m, 0, onda(k) * .9, true); for (let j = 0; j < 2; j++) for (let i = 22; i >= 0; i--) { const q = k * 1.35 - i * .017; if (q < 0 || q > 1) continue; const a = q * 12 + j * Math.PI, r = 1.3 * m * (1 - q * .55), x = X + Math.cos(a) * r * C, y = Y + C * .8 - q * 2.2 * C * m + Math.sin(a) * r * .32 * C; if (i) img(j ? TX.b.ciano : TX.b.indigo, x, y, (.62 - i * .018) * m, 0, .95, true); else { const vira = -Math.sin(a) < 0; g.save(); g.translate(x, y); if (vira) g.scale(-1, 1); g.drawImage(TX.dragao, -.6 * m * C, -.48 * m * C, 1.2 * m * C, .96 * m * C); g.restore(); } } }); chove(12, 55, () => pt(TX.drag, X + ri(-.8, .8) * C * m, Y + C * .3, {s: .4 * m, s2: .1, t: 560, vy: ri(-200, -90), add: 1})); choque(X, Y, '#8f7bff', 1.8 * m, 700); },
  DARK: (X, Y, m) => { cena(900, k => { const r = 1.05 * m * onda(k) * C; img(TX.n.sombra, X, Y, 3 * m, k * 3, onda(k) * 1.4); g.save(); g.fillStyle = '#0a0410'; g.beginPath(); g.arc(X, Y, r * .62, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { g.strokeStyle = ['#ff2f5e', '#a03cff', '#ff9ab4'][i]; g.lineWidth = 4 - i; g.beginPath(); g.ellipse(X, Y, r * (.7 + i * .14), r * (.3 + i * .08), k * 4 + i, 0, 4.6); g.stroke(); } g.restore(); }); chove(4, 130, i => { for (let j = 0; j < 3; j++) cena(260, k => img(TX.garra, X + (j - 1) * C * .26 * m, Y, 1.35 * m, i % 2 ? 1.5 : -.2, onda(k))); treme = Math.max(treme, 5); }); },
  STEEL: (X, Y, m) => { chove(8, 70, i => { const a = i / 8 * TAU, x = X + Math.cos(a) * .55 * m * C, y = Y + Math.sin(a) * .3 * m * C; cena(520, k => { const q = Math.min(1, k * 3.2); img(TX.espada, x, y - C * 2.6 * (1 - q * q) - C * .3, .3 * m, 0, k > .7 ? (1 - k) * 3.3 : 1); }); cena(165, () => {}, {fim: () => { pt(TX.estrela, x, y, {s: .7, s2: .1, t: 260, add: 1}); leque(4, b => pt(TX.b.ouro, x, y, {s: .13, t: 380, vx: Math.cos(b) * 170, vy: -Math.abs(Math.sin(b)) * 170, g: 520, add: 1})); }}); }); cena(850, k => anel(X, Y + C * .25, 1.35 * m * sai(k), 8 * (1 - k), '#7f93c4', 1 - k, .45)); },
  FAIRY: (X, Y, m) => { cena(950, k => { const q = sai(Math.min(1, k * 2)); img(TX.b.rosa, X, Y - C * 1.2 * m, 3 * m, 0, onda(k) * .7, true); img(TX.lua, X, Y - C * (1.1 + .3 * q) * m, 1.15 * m * q, k * .3, onda(k) * 1.6); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = onda(k) * .55; g.fillStyle = lin(g, 0, Y - C * 1.4 * m, 0, Y + C * .5, [[0, '#ffe8fa'], [1, '#ff9fdc00']]); g.beginPath(); g.moveTo(X - C * .4 * m, Y - C * 1.3 * m); g.lineTo(X + C * .4 * m, Y - C * 1.3 * m); g.lineTo(X + C * .95 * m, Y + C * .5); g.lineTo(X - C * .95 * m, Y + C * .5); g.fill(); g.restore(); }); chove(20, 38, () => pt(pega([TX.coracao, TX.estrela, TX.estrela]), X + ri(-1, 1) * C * m, Y - C * 1.5 * m, {s: ri(.16, .36) * m, s2: .08, t: 760, vy: ri(90, 210), vx: ri(-30, 30), vr: ri(-3, 3)})); }
};
const COR = {NORMAL:'branco',FIRE:'fogo',WATER:'agua',GRASS:'verde',ELECTRIC:'ouro',ICE:'ciano',FIGHTING:'fogo',POISON:'roxo',GROUND:'terra',FLYING:'branco',PSYCHIC:'rosa',BUG:'lima',ROCK:'terra',GHOST:'lilas',DRAGON:'indigo',DARK:'sangue',STEEL:'prata',FAIRY:'rosa'};

const DEMORA = 180;
// cor forte de cada raça, usada nos raios e nos anéis do Z-Move
const VIVA = {NORMAL: '#e8a93a', FIRE: '#ff5a1f', WATER: '#2b86f0', GRASS: '#3fa83a', ELECTRIC: '#ffc400', ICE: '#38c4e8', FIGHTING: '#d9431e', POISON: '#a13bd0', GROUND: '#a8672c', FLYING: '#5f86dd', PSYCHIC: '#ff4f9a', BUG: '#9dbb12', ROCK: '#8a7442', GHOST: '#6a45c9', DRAGON: '#5a3cf0', DARK: '#d1244f', STEEL: '#7f93c4', FAIRY: '#f06ac0'};
/* ---------- Golpes em área (hunt) ---------- */
const PRISMA = (i, k) => `hsl(${(i * 47 + (k || 0) * 260) % 360 | 0} 100% 68%)`, RAIO = 4.5;   // 4,5 casas = o quadrado de 9 x 9 com o pokémon no meio (AOE.raio + 0,5, em motor-hunt.js). Nenhum desenho deve passar disso
/* figura que corre na frente da onda: [figura, tamanho, de pé?, quantas] */
const FRENTE = {
  NORMAL: () => [TX.estrela, .7, 0, 16], FIRE: () => [TX.chama, .8, 1, 20], WATER: () => [TX.gota, .42, 0, 22], GRASS: () => [TX.folha, .75, 0, 22], ELECTRIC: () => [TX.estrela, .5, 0, 14], ICE: () => [TX.cristal, .42, 1, 20],
  FIGHTING: () => [TX.punho, .7, 0, 12], POISON: () => [TX.bolha, .5, 0, 20], GROUND: () => [TX.torrao, .5, 1, 20], FLYING: () => [TX.vento, 1, 0, 14], PSYCHIC: () => [TX.b.rosa, .7, 0, 18], BUG: () => [TX.b.lima, .55, 0, 26],
  ROCK: () => [TX.pedra, .55, 1, 18], GHOST: () => [TX.fatuo, .7, 1, 16], DRAGON: () => [TX.drag, .8, 1, 20], DARK: () => [TX.garra, .9, 0, 12], STEEL: () => [TX.lamina, .8, 0, 14], FAIRY: () => [TX.coracao, .5, 0, 18]
};
/* o que a onda deixa no chão, por família de raça */
const CHAO = {
  anel: (x, y, t, cor) => cena(t, k => { for (let i = 0; i < 3; i++) { const q = (k * 1.5 + i / 3) % 1; anel(x, y, RAIO * q, 5 * (1 - q) + 1, i % 2 ? '#ffffff' : cor, onda(k) * (1 - q) * .8, .86); } }),
  fogo: (x, y, t, cor, f) => { const q = Array.from({length: 16}, (_, i) => [i * 2.4, Math.sqrt((i + 1) / 16) * RAIO * .9, R()]).sort((a, b) => Math.sin(a[0]) * a[1] - Math.sin(b[0]) * b[1]); cena(t, k => { for (const [a, r, e] of q) { const p = lim((k - r / RAIO * .35) * 3, 0, 1) * lim((1 - k) * 3, 0, 1); img(f, x + Math.cos(a) * r * C, y + Math.sin(a) * r * .86 * C - p * C * .3, .62 * (.8 + .25 * Math.sin(k * 26 + e * 9)), Math.sin(k * 18 + e * 7) * .14, p, e > .5); } }); },
  racha: (x, y, t, cor) => { const l = Array.from({length: 9}, (_, i) => { let a = i / 9 * TAU + ri(-.2, .2), p = [[x, y]]; for (let j = 1; j < 7; j++) { a += ri(-.22, .22); p.push([x + Math.cos(a) * j / 6 * RAIO * .95 * C, y + Math.sin(a) * j / 6 * RAIO * .82 * C]); } return p; }); cena(t, k => { g.save(); g.lineJoin = g.lineCap = 'round'; g.globalAlpha = Math.min(1, (1 - k) * 2.2); for (const [w, c] of [[9, '#2b180c'], [3.5, cor]]) { g.strokeStyle = c; g.lineWidth = w * C / 52; g.beginPath(); for (const p of l) { const n = Math.min(6, k * 22), i = n | 0; g.moveTo(...p[0]); for (let j = 1; j <= i; j++) g.lineTo(...p[j]); if (i < 6) g.lineTo(p[i][0] + (p[i + 1][0] - p[i][0]) * (n - i), p[i][1] + (p[i + 1][1] - p[i][1]) * (n - i)); } g.stroke(); } g.restore(); }); },
  selo: (x, y, t, cor) => cena(t, k => { const a = onda(k), r = RAIO * .8 * sai(Math.min(1, k * 2.2)) * C; g.save(); g.translate(x, y); g.scale(1, .86); g.strokeStyle = cor; g.lineWidth = 3; g.globalAlpha = a * .9; for (const [q, v, d] of [[1, 1.4, [26, 12]], [.8, -1.8, [8, 10]], [.42, 2.4, [20, 8]]]) { g.save(); g.rotate(k * v); g.setLineDash(d); g.beginPath(); g.arc(0, 0, r * q, 0, TAU); g.stroke(); g.restore(); } g.rotate(k * .9); g.globalAlpha = a * .7; for (const s of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i < 3; i++) g.lineTo(Math.cos(s + i / 3 * TAU) * r * .8, Math.sin(s + i / 3 * TAU) * r * .8); g.closePath(); g.stroke(); } g.restore(); }),
  gira: (x, y, t, cor, f) => cena(t, k => { for (let i = 0; i < 26; i++) { const r = RAIO * (.2 + i / 26 * .78) * sai(Math.min(1, k * 2)), a = i * 2.4 + k * (7 - i * .12); img(f, x + Math.cos(a) * r * C, y + Math.sin(a) * r * .86 * C, .62, a + 1.9, onda(k) * .9); } g.save(); g.strokeStyle = cor; g.lineCap = 'round'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.globalAlpha = onda(k) * .55; g.beginPath(); g.ellipse(x, y, RAIO * (.35 + i * .2) * C, RAIO * (.35 + i * .2) * .86 * C, 0, k * 8 + i * 1.6, k * 8 + i * 1.6 + 1.7); g.stroke(); } g.restore(); })
};
const PISO = {NORMAL: 'anel', FIRE: 'fogo', WATER: 'anel', GRASS: 'gira', ELECTRIC: 'anel', ICE: 'anel', FIGHTING: 'racha', POISON: 'fogo', GROUND: 'racha', FLYING: 'gira', PSYCHIC: 'selo', BUG: 'gira', ROCK: 'racha', GHOST: 'selo', DRAGON: 'fogo', DARK: 'selo', STEEL: 'gira', FAIRY: 'selo'};
/* luz que sobe de quem foi atingido */
const coluna = (x, y, cor, m, t) => cena(t || 420, k => { const w = .42 * m * C * (1 - k * .75), h = 2.3 * m * C * sai(Math.min(1, k * 2.5)), a = 1 - k; g.save(); g.globalCompositeOperation = 'lighter'; for (const [q, c, o] of [[1, cor, .5], [.45, '#ffffff', .6]]) { g.globalAlpha = a * o; g.fillStyle = lin(g, 0, y + C * .4, 0, y + C * .4 - h, [[0, c], [1, 'rgba(255,255,255,0)']]); g.beginPath(); g.moveTo(x - w * q, y + C * .4); g.quadraticCurveTo(x - w * q * .5, y - h * .4, x - w * q * .7, y + C * .4 - h); g.lineTo(x + w * q * .7, y + C * .4 - h); g.quadraticCurveTo(x + w * q * .5, y - h * .4, x + w * q, y + C * .4); g.fill(); } g.restore(); });
/* explosão dos shinys: estrelas douradas, anéis de arco-íris e um estouro por cima do golpe da raça */
function explode(X, Y, m, calmo) {
  if (!calmo) clarao(X, Y, 'ouro', 3 * m, 300);
  cena(460, k => { const r = (.5 + sai(k) * 1.15) * m * C; g.save(); g.globalAlpha = (1 - k * k) * .95; g.fillStyle = rad(g, r, [[0, '#ffffff'], [.3, '#fff3a0'], [.6, '#ffb21f'], [.85, '#ff5a1fcc'], [1, '#ff3d7a00']], X, Y); g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + k * .6, d = r * (i % 2 ? .66 : 1); g.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } g.fill(); g.restore(); });
  for (let i = 0; i < 3; i++) cena(420 + i * 130, k => anel(X, Y, (1.1 + i * .45) * m * sai(k), 8 * (1 - k), PRISMA(i * 2, k), 1 - k, .8));
  leque(calmo ? 5 : 11, (a, i) => { const v = ri(130, 290) * m; pt(i % 3 ? TX.estrela : TX.b.ouro, X, Y, {vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 380, s: ri(.24, .5) * m, s2: .05, t: ri(520, 860), vr: ri(-7, 7), add: 1}); });
}
function ondaDeArea(tipo, x, y, alvos, o) {
  const cor = VIVA[tipo], luz = COR[tipo], forte = o.poder >= 600, m = forte ? 1.2 : o.poder > 60 ? 1 : .8, T = 380, [fig, tam, pe, n] = FRENTE[tipo](), y0 = y + C * .3, giro0 = R() * TAU;
  const chega = (X, Y) => 90 + Math.min(1, Math.hypot(X - x, Y - y0) / (RAIO * C)) * T * .8;
  // 1. junta energia
  cena(110, k => { anel(x, y0, 1.7 * (1 - k), 5, o.shiny ? PRISMA(0, k) : cor, k, .86); img(TX.b[luz], x, y, 2.4 * k, 0, k, true); });
  // 2. a onda varre o chão com as figuras da raça na frente
  cena(90, () => {}, {fim: () => {
    if (forte || o.shiny) { treme = Math.max(treme, o.shiny ? 10 : 6); if (o.shiny && forte) escuroAlvo = Math.max(escuroAlvo, .34); }
    cena(T + 160, k => {
      const q = sai(Math.min(1, k * 1.25)), r = RAIO * q, a = 1 - k * k; g.save(); g.translate(x, y0); g.scale(1, .86); g.globalAlpha = a * .8; g.fillStyle = rad(g, r * C + 1, [[0, 'rgba(255,255,255,0)'], [.4, 'rgba(255,255,255,0)'], [.92, cor], [1, 'rgba(255,255,255,0)']], 0, 0); g.beginPath(); g.arc(0, 0, r * C + 1, 0, TAU); g.fill(); g.restore();
      anel(x, y0, r, 13 * (1 - k) + 2, cor, a, .86); if (forte || o.shiny) anel(x, y0, r * .78, 7 * (1 - k) + 1, o.shiny ? PRISMA(3, k) : '#ffffff', a * .8, .86);
      if (o.shiny) for (let i = 0; i < 5; i++) anel(x, y0, r * (.86 + i * .035), 5 * (1 - k) + 1, PRISMA(i, k), a, .86);
      for (let i = 0; i < n * 1.6; i++) { const b = giro0 + i / n * TAU + (pe ? 0 : k * .5), h = i < n ? r * (.93 + (i % 3) * .05) : r * .66; img(fig, x + Math.cos(b) * h * C, y0 + Math.sin(b) * h * .86 * C - (pe ? C * .25 : 0), tam * m * (i < n ? .7 + q * .75 : .4 + q * .5), pe ? 0 : Math.atan2(Math.sin(b) * .86, Math.cos(b)) + (fig === TX.gota || fig === TX.estrela || fig === TX.coracao ? 1.57 : 0), a * 1.2, i % 2); }
    });
    CHAO[PISO[tipo]](x, y0, forte ? 900 : 640, cor, tipo === 'POISON' ? TX.bolha : tipo === 'DRAGON' ? TX.drag : tipo === 'FIRE' ? TX.chama : tipo === 'GRASS' ? TX.folha : tipo === 'BUG' ? TX.b.lima : tipo === 'STEEL' ? TX.lamina : TX.vento);
    if (tipo === 'ELECTRIC') cena(300, () => { let a = [x, y]; for (const v of alvos) { raio(a[0], a[1], v[0], v[1], (forte ? 2.6 : 1.8), '#ffe23d'); a = R() < .5 ? [x, y] : v; } if (!alvos.length) return; });
  }});
  // 3. cada selvagem recebe o golpe quando a onda chega nele
  const mm = m * (alvos.length > 7 ? .8 : 1);
  for (const [X, Y] of alvos) cena(chega(X, Y), () => {}, {fim: () => { BATE[tipo](X, Y, mm); coluna(X, Y, cor, m); choque(X, Y, cor, 1.1 * m); if (o.shiny) cena(120, () => {}, {fim: () => explode(X, Y, .95 * m, o.calmo)}); }});
  // 4. shiny: uma supernova dourada fecha o golpe
  if (o.shiny) cena(T + 120, () => {}, {fim: () => {
    treme = Math.max(treme, forte ? 13 : 8);
    explode(x, y, 1.9 * m, true); if (!o.calmo) { cena(760, k => { g.save(); for (let i = 0; i < 18; i++) { const b = i / 18 * TAU + k * .8, l = (2.7 + (i % 3) * .9) * sai(k) * C; g.globalAlpha = (1 - k) * .75; g.fillStyle = rad(g, l + 1, [[0, '#ffffff'], [.35, i % 2 ? '#ffd84a' : PRISMA(i, 0)], [1, 'rgba(255,220,120,0)']], x, y); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.lineTo(x + Math.cos(b + .13) * l, y + Math.sin(b + .13) * l); g.fill(); } g.restore(); }); }
    for (let i = 0; i < 3; i++) cena(480 + i * 150, k => anel(x, y0, RAIO * (.6 + i * .2) * sai(k), 12 * (1 - k) + 1, i % 2 ? '#fff3b0' : PRISMA(i * 2, k), 1 - k, .86));
    leque(o.calmo ? 10 : 30, a => { const v = ri(150, 420); pt(TX.estrela, x, y, {vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 - 130, g: 300, s: ri(.3, .7), s2: .06, t: ri(700, 1150), vr: ri(-6, 6), add: 1}); });
    if (!o.calmo) chove(14, 45, () => { const a = R() * TAU, r = Math.sqrt(R()) * RAIO * .9; pt(TX.estrela, x + Math.cos(a) * r * C, y0 + Math.sin(a) * r * .86 * C, {s: ri(.25, .55), s2: .05, t: 560, vy: -50, vr: 3, add: 1}); });
  }});
}
/* AoE2: o golpe salta do alvo para um vizinho */
function salto(tipo, x, y, X, Y, o) {
  const cor = VIVA[tipo], f = FRENTE[tipo]()[0];
  cena(DEMORA, () => {}, {fim: () => {
    choque(x, y, cor, .9); cena(190, k => { g.save(); g.lineCap = 'round'; const mx = (x + X) / 2, my = (y + Y) / 2 - C * .7; for (const [w, c, a] of [[11, cor, .5], [4, '#ffffff', .9]]) { g.globalAlpha = a * (1 - k * .5); g.strokeStyle = c; g.lineWidth = w * (1 - k * .5); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (mx - x) * k * 2 * (k < .5 ? 1 : .5 / k), y + (my - y) * Math.min(1, k * 2), x + (X - x) * k, y + (Y - y) * k - Math.sin(k * Math.PI) * C * .35); g.stroke(); } g.restore(); img(f, x + (X - x) * k, y + (Y - y) * k - Math.sin(k * Math.PI) * C * .35, .55, k * 8, 1); },
      {fim: () => { BATE[tipo](X, Y, .8); choque(X, Y, cor, .9); if (o.shiny) explode(X, Y, .7, o.calmo); }});
  }});
}

/* ---------- O que as telas chamam ---------- */
return {
  preparar(ctx, casa) { g = ctx; C = casa; TX = TX || figuras(); },
  limpar() { P = []; S = []; escuro = escuroAlvo = treme = 0; },
  vazio: () => !P.length && !S.length,
  golpe(tipo, x, y, X, Y, poder, fisico) {
    const z = poder >= 1800, forte = poder >= 600, m = z ? 1.55 : forte ? 1.05 : poder > 60 ? 1 : .75, a = Math.atan2(Y - y, X - x);
    if (forte) { cena(200, k => { img(TX.b[COR[tipo]], x, y, (2 - k) * m, 0, onda(k), true); anel(x, y, (1 - k) * m, 3, VIVA[tipo], k); }); escuroAlvo = z ? .62 : Math.max(escuroAlvo, .26); }
    if (tipo === 'ELECTRIC') cena(DEMORA, () => raio(x, y, X, Y, 2 * m, '#ffe23d')); else if (tipo === 'ROCK') { /* a pedra cai de cima, na chegada */ }
    else if (fisico && !forte) cena(DEMORA, k => { if (k > .3) TIRO[tipo](x + (X - x) * k, y + (Y - y) * k, a, m * .7); });
    else cena(DEMORA, k => { const n = z ? 2 : 1; for (let i = 0; i < n; i++) TIRO[tipo](x + (X - x) * k, y + (Y - y) * k, a, m * .9); });
    cena(tipo === 'ROCK' ? 20 : DEMORA, () => {}, {fim: () => { if (forte) { GRANDE[tipo](X, Y, m); clarao(X, Y, COR[tipo], 2.6 * m); treme = Math.max(treme, z ? 12 : 5); } else BATE[tipo](X, Y, m); }});
    if (z) { cena(1100, k => { for (let i = 0; i < 14; i++) { const r = i / 14 * TAU + k * .5; g.save(); g.globalAlpha = onda(k) * .3; g.fillStyle = i % 2 ? VIVA[tipo] : '#fff2c4'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(r) * 9 * C, Y + Math.sin(r) * 9 * C); g.lineTo(X + Math.cos(r + .12) * 9 * C, Y + Math.sin(r + .12) * 9 * C); g.fill(); g.restore(); } }); chove(3, 260, () => GRANDE[tipo] && choque(X, Y, VIVA[tipo], 2.4, 520)); }
  },
  /* só visual: alvos são os pontos atingidos. o = {poder, shiny, calmo}; calmo tira clarões e raios de luz */
  area(tipo, x, y, alvos, o) { ondaDeArea(tipo, x, y, alvos, o); },
  /* Z-move na hunt: o quadrado de 3 x 3 em volta do alvo acende e cada vizinho leva o seu estouro. O golpe grande, no meio, é o golpe() de sempre */
  zona(tipo, X, Y, alvos, o) {
    const cor = VIVA[tipo]; cena(DEMORA, () => {}, {fim: () => {
      cena(900, k => { const r = 1.5 * C * Math.min(1, sai(Math.min(1, k * 3))); g.save(); g.translate(X, Y + C * .2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = onda(Math.min(1, k * .9 + .1)) * .5; g.fillStyle = rad(g, r * 1.5, [[0, '#ffffff'], [.4, cor], [1, 'rgba(0,0,0,0)']], 0, 0); g.beginPath(); g.roundRect(-r, -r * .86, 2 * r, 1.72 * r, C * .7); g.fill(); g.globalAlpha = 1 - k; g.lineWidth = 5 * (1 - k) + 1; g.strokeStyle = '#fff2c4'; g.stroke(); g.restore(); });
      for (let i = 0; i < 4; i++) coluna(X + (i % 2 ? 1.4 : -1.4) * C, Y + (i < 2 ? -1.1 : 1.3) * C, cor, .8, 700); if (o.shiny) explode(X, Y, 1.8, o.calmo);
    }});
    alvos.forEach(([a, b], i) => cena(DEMORA + 130 + i * 45, () => {}, {fim: () => { BATE[tipo](a, b, 1.15); coluna(a, b, cor, 1); choque(a, b, cor, 1); if (o.shiny) explode(a, b, .8, o.calmo); }}));
  },
  salto(tipo, x, y, X, Y, o) { salto(tipo, x, y, X, Y, o); },
  explode(X, Y, m, calmo) { cena(DEMORA + 40, () => {}, {fim: () => explode(X, Y, m, calmo)}); },
  aura(tipo, x, y) { cena(620, k => { anel(x, y + C * .3, .75 * sai(k), 5 * (1 - k), VIVA[tipo], 1 - k, .4); img(TX.b[COR[tipo]], x, y, 1.7, 0, onda(k) * .8, true); }); leque(7, () => pt(TX.b[COR[tipo]], x + ri(-.4, .4) * C, y + C * .3, {s: .2, s2: .05, t: 600, vy: ri(-130, -60), add: 1})); },
  toque(tipo, X, Y) { BATE[tipo](X, Y, .8); },
  cura(x, y) { leque(12, () => pt(TX.b.verde, x + ri(-.4, .4) * C, y + ri(0, .4) * C, {s: .24, s2: .06, t: 700, vy: ri(-110, -50), add: 1})); cena(500, k => anel(x, y + C * .3, .7 * sai(k), 4, '#8dff9a', 1 - k, .4)); },
  queda(x, y) { clarao(x, y, 'branco', 1.6, 300); for (let i = 0; i < 4; i++) pt(TX.n.fumaca, x + ri(-.2, .2) * C, y + C * .2, {s: .6, s2: 1.3, t: 620, vx: ri(-50, 50), vy: ri(-50, -10), a: .7}); leque(10, a => pt(TX.b.branco, x, y, {s: .15, t: 620, vx: Math.cos(a) * 100, vy: Math.sin(a) * 100 - 50, add: 1})); },
  // marcas que ficam enquanto o efeito dura
  marca(ef, x, y, t) {
    if (ef === 'gelo') { img(TX.b.ciano, x, y, 1.3, 0, .5, true); for (const [d, s, r] of [[-.3, .3, -.25], [.3, .3, .25], [0, .36, 0]]) { g.save(); g.globalAlpha = .82; g.translate(x + d * C, y + C * .45); g.rotate(r); g.drawImage(TX.cristal, -s * C / 2, -s * C * 2.2, s * C, s * C * 2.2); g.restore(); } }
    else if (ef === 'queima') { if (R() < .3) pt(TX.chama, x + ri(-.3, .3) * C, y + ri(0, .35) * C, {s: .26, s2: .08, t: 420, vy: -70, add: 1}); }
    else if (ef === 'veneno') { if (R() < .13) pt(TX.bolha, x + ri(-.3, .3) * C, y + ri(-.1, .3) * C, {s: .2, s2: .06, t: 560, vy: -60}); }
    else if (ef === 'semente') { if (R() < .1) pt(TX.folha, x + ri(-.35, .35) * C, y + .3 * C, {s: .24, t: 640, vy: -50, vr: 5, r: R() * 6}); }
    else if (ef === 'raio') { if (R() < .16) { const a = R() * TAU; raio(x + Math.cos(a) * C * .15, y, x + Math.cos(a) * C * .5, y + Math.sin(a) * C * .45, 1, '#ffe23d'); } }
    else if (ef === 'medo') { img(TX.fantasma, x, y - C * .62 + Math.sin(t / 160) * 3, .42, 0, .85); }
    else if (ef === 'confuso') for (let i = 0; i < 3; i++) { const a = t / 230 + i * 2.1; img(TX.estrela, x + Math.cos(a) * C * .36, y - C * .5 + Math.sin(a) * C * .11, .24, 0, .95); }
    else if (ef === 'quebra') { if (R() < .06) pt(TX.b.fogo, x + ri(-.3, .3) * C, y, {s: .2, s2: .05, t: 420, vy: 60, add: 1}); }
    else if (ef === 'cava') { if (R() < .1) pt(TX.n.poeira, x + ri(-.3, .3) * C, y + C * .4, {s: .3, s2: .6, t: 480, vy: -14, a: .7}); }
  },
  quadro(dt, w, h) {                    // dt em ms, já com a velocidade da luta
    const s = dt / 1000, e = C / 52; escuro += (escuroAlvo - escuro) * Math.min(1, dt / 110); escuroAlvo *= Math.pow(.997, dt); if (escuro > .01) { g.globalAlpha = 1; g.fillStyle = `rgba(12,6,24,${escuro})`; g.fillRect(0, 0, w, h); }
    const T = S; S = []; for (const c of T) { c.t += dt; if (c.t < c.vida) { c.f(c.t / c.vida); S.push(c); } else if (c.fim) c.fim(); }
    for (const p of P) { p.i += dt; if (p.i >= p.t) continue; p.vy += p.g * s; p.x += p.vx * s * e; p.y += p.vy * s * e; p.r += p.vr * s; const k = p.i / p.t; if (p.esp) { g.save(); g.globalAlpha = p.a * (1 - k); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, -1); const w2 = p.s * C; g.drawImage(p.f, -w2 / 2, -w2 * .4, w2, w2 * .8); g.restore(); } else img(p.f, p.x, p.y, p.s2 == null ? p.s : p.s + (p.s2 - p.s) * k, p.r, p.a * (k < .12 ? k / .12 : k > .6 ? (1 - k) / .4 : 1), p.add); }
    P = P.filter(p => p.i < p.t); g.globalAlpha = 1; const v = treme; treme = treme > .4 ? treme * Math.pow(.993, dt) : 0; return v;
  }
};
}
Object.defineProperty(window, 'PvPEfeitos', {get: criar, configurable: true});
})();
