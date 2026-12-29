/* Cenários do modo hunt: chão, árvores, pedras, partículas, treinador e Centro. Tudo pintado aqui, sem imagens de fora. */
(function () {
'use strict';
const TAU = Math.PI * 2, C = 56;
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const semente = window.PvPMotor.semente;
const po = (g, f, l) => { g.fillStyle = f; g.beginPath(); l.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fill(); };
const el = (g, f, x, y, a, b, r) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); g.fill(); };
const li = (g, c, w, l) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); l.forEach(q => g.lineTo(q[0], q[1])); g.stroke(); };
const sombra = (g, x, y, a) => el(g, 'rgba(10,8,30,.28)', x, y, a, a * .34);

/* Cada figura é desenhada numa folha de 112x140, com o pé em (56,122). [escuro, meio, claro] são as cores */
const FIG = {
  arvore: ([a, b, c]) => g => { sombra(g, 56, 122, 34); po(g, '#4b3326', [[48,122],[50,84],[62,84],[65,122]]); po(g, '#6d4c37', [[51,120],[53,84],[58,84],[57,120]]); for (const [x, y, r] of [[34,74,22],[78,74,22],[56,84,24],[56,48,30]]) el(g, a, x, y + 4, r + 2, r); for (const [x, y, r] of [[33,68,19],[77,68,19],[55,76,20],[55,42,27]]) el(g, b, x, y, r, r * .92); for (const [x, y, r] of [[27,60,8],[70,60,8],[45,32,12],[60,26,6]]) el(g, c, x, y, r, r * .65, -.4); },
  pinheiro: ([a, b, c]) => g => { sombra(g, 56, 122, 28); g.fillStyle = '#4b3326'; g.fillRect(51, 104, 10, 18); for (const [y, w, h] of [[108,34,42],[82,28,38],[56,21,38]]) { po(g, a, [[56,y-h],[56+w,y],[56-w,y]]); po(g, b, [[56,y-h],[56+w*.35,y-3],[56-w+3,y-1]]); po(g, c, [[56,y-h],[56-w*.35,y-h*.35],[56-w*.55,y-h*.2],[54,y-h*.55]]); } },
  pedra: ([a, b, c]) => g => { sombra(g, 56, 118, 36); po(g, a, [[20,116],[24,86],[42,66],[68,62],[88,80],[94,116],[70,122],[36,122]]); po(g, b, [[20,116],[24,86],[42,66],[60,74],[56,104],[36,122]]); po(g, c, [[24,86],[42,66],[68,62],[60,74],[40,84]]); li(g, 'rgba(0,0,0,.25)', 2, [[60,74],[66,92],[60,106]]); },
  cristal: ([a, b, c]) => g => { sombra(g, 56, 118, 32); for (const [x, y, w, h] of [[34,116,11,46],[78,116,12,54],[56,122,15,86]]) { po(g, a, [[x,y-h],[x+w,y-h*.7],[x+w*.8,y],[x-w*.8,y],[x-w,y-h*.7]]); po(g, b, [[x,y-h],[x,y],[x-w*.8,y],[x-w,y-h*.7]]); po(g, c, [[x,y-h],[x-w*.3,y-h*.6],[x-w,y-h*.7]]); } },
  cogumelo: ([a, b, c]) => g => { sombra(g, 56, 120, 30); po(g, '#d9c9b5', [[47,120],[50,80],[63,80],[67,120]]); po(g, '#fff3e0', [[49,118],[52,80],[57,80],[55,119]]); g.fillStyle = a; g.beginPath(); g.ellipse(56, 82, 42, 40, 0, Math.PI, 0); g.quadraticCurveTo(56, 100, 14, 82); g.fill(); g.fillStyle = b; g.beginPath(); g.ellipse(52, 78, 35, 33, 0, Math.PI, 0); g.fill(); for (const [x, y, r] of [[38,64,7],[62,56,8],[78,72,5]]) el(g, c, x, y, r, r * .8); },
  cacto: ([a, b, c]) => g => { sombra(g, 56, 120, 26); for (const [w, k] of [[24, a], [18, b]]) { li(g, k, w, [[56,116],[56,48]]); li(g, k, w * .6, [[56,92],[30,88],[30,66]]); li(g, k, w * .6, [[56,80],[82,76],[82,54]]); } li(g, c, 2.5, [[51,112],[51,48]]); el(g, '#ff8fb0', 56, 37, 7, 5); },
  lapide: ([a, b, c]) => g => { sombra(g, 56, 120, 30); g.fillStyle = a; g.beginPath(); g.moveTo(30, 120); g.lineTo(30, 72); g.quadraticCurveTo(56, 38, 82, 72); g.lineTo(82, 120); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(30, 118); g.lineTo(30, 72); g.quadraticCurveTo(52, 42, 74, 72); g.lineTo(74, 118); g.fill(); li(g, c, 4, [[52,72],[52,100]]); li(g, c, 4, [[43,82],[61,82]]); },
  pilar: ([a, b, c]) => g => { sombra(g, 56, 120, 30); g.fillStyle = a; g.fillRect(34, 48, 44, 72); g.fillStyle = b; g.fillRect(34, 48, 28, 72); g.fillStyle = c; g.fillRect(39, 54, 6, 60); g.fillRect(50, 54, 6, 60); g.fillStyle = a; g.fillRect(27, 112, 58, 12); g.fillRect(27, 38, 58, 14); g.fillStyle = c; g.fillRect(27, 38, 58, 6); g.fillRect(27, 112, 58, 4); },
  poste: ([a, b, c]) => g => { sombra(g, 56, 121, 24); po(g, a, [[42,120],[52,30],[60,30],[70,120]]); po(g, b, [[42,120],[52,30],[55,30],[52,120]]); for (const y of [52, 76, 98]) li(g, a, 4, [[47,y],[65,y+8]]); el(g, 'rgba(255,226,90,.3)', 56, 26, 26, 26); el(g, c, 56, 26, 12, 12); el(g, '#fff', 52, 22, 4, 4); },
  caixa: ([a, b, c]) => g => { sombra(g, 56, 118, 38); g.fillStyle = a; g.fillRect(22, 74, 68, 46); g.fillStyle = b; g.fillRect(22, 60, 68, 22); g.fillStyle = c; g.fillRect(22, 60, 68, 4); li(g, 'rgba(0,0,0,.35)', 4, [[28,88],[84,114]]); li(g, 'rgba(0,0,0,.35)', 4, [[84,88],[28,114]]); for (const x of [28, 84]) for (const y of [67, 77]) el(g, '#e8ecf8', x, y, 2.2, 2.2); },
  // --- Kanto: um elemento marcante por raça ---
  arvoreFogo: ([a, b]) => g => { sombra(g, 56, 122, 26); for (const [k, w] of [[a, 13], [b, 7]]) { li(g, k, w, [[56,120],[55,84],[58,56]]); li(g, k, w * .6, [[56,86],[34,64],[30,44]]); li(g, k, w * .6, [[57,76],[78,58],[84,38]]); li(g, k, w * .4, [[34,64],[20,58]]); li(g, k, w * .4, [[58,58],[50,34]]); } for (const [x, y] of [[56,104],[54,90],[60,74]]) li(g, '#ff8a2a', 2.5, [[x,y],[x-3,y-8]]); },
  vulcao: () => g => { sombra(g, 56, 120, 48); po(g, '#1f0b0d', [[4,120],[36,50],[76,50],[108,120]]); po(g, '#3b1613', [[4,120],[36,50],[52,50],[44,120]]); el(g, '#ff7a22', 56, 51, 21, 8); el(g, '#ffd45a', 56, 50, 14, 5); li(g, '#ff7a22', 6, [[50,54],[44,72],[50,88],[42,108]]); li(g, '#ffd45a', 2.5, [[50,54],[44,72],[50,88],[42,108]]); li(g, '#ff7a22', 5, [[66,54],[72,74],[68,92]]); },
  coral: ([a, b]) => g => { sombra(g, 56, 120, 28); for (const [k, w, d] of [[a, 13, 2], [b, 8, 0]]) { li(g, k, w, [[56,118],[55,84],[60,54]]); li(g, k, w, [[56,98],[34,82],[30,60]]); li(g, k, w, [[56,88],[80,74],[84,50]]); li(g, k, w * .8, [[34,82],[20,72]]); li(g, k, w * .8, [[80,74],[96,68]]); } for (const [x, y] of [[60,54],[30,60],[84,50],[20,72],[96,68]]) el(g, '#fff6', x, y, 4, 4); },
  concha: () => g => { sombra(g, 56, 118, 32); el(g, '#c98aa8', 56, 96, 36, 24); for (let i = -3; i < 4; i++) po(g, i & 1 ? '#ffd9e6' : '#f4a9c6', [[56,116],[56+i*11-6,70+Math.abs(i)*5],[56+i*11+6,70+Math.abs(i)*5]]); el(g, '#fff', 56, 106, 9, 9); el(g, '#d8f0ff', 53, 103, 3, 3); },
  flor: ([a, b]) => g => { sombra(g, 56, 120, 34); for (const s of [-1, 1]) { g.fillStyle = '#2f7a38'; g.beginPath(); g.ellipse(56 + s * 24, 108, 25, 9, s * .35, 0, TAU); g.fill(); } li(g, '#3f8f40', 9, [[56,116],[56,82]]); for (let i = 0; i < 7; i++) { const q = i / 7 * TAU; el(g, i & 1 ? a : b, 56 + Math.cos(q) * 24, 66 + Math.sin(q) * 17, 17, 13, q); } el(g, '#ffd24a', 56, 66, 14, 11); el(g, '#fff0a0', 52, 62, 5, 4); },
  bobina: () => g => { sombra(g, 56, 120, 28); g.fillStyle = '#3b3f56'; g.fillRect(34, 104, 44, 16); g.fillStyle = '#5a607e'; g.fillRect(34, 104, 44, 5); for (let i = 0; i < 5; i++) { el(g, '#8a5a24', 56, 98 - i * 11, 20 - i * 2, 7); el(g, '#e8a040', 56, 96 - i * 11, 18 - i * 2, 5); } el(g, '#8f97b8', 56, 40, 20, 11); el(g, '#dfe6ff', 51, 37, 9, 4); },
  estatuaGelo: () => g => { sombra(g, 56, 121, 34); po(g, '#6cbfe0', [[24,120],[30,72],[22,50],[40,62],[56,30],[72,62],[90,50],[82,72],[88,120]]); po(g, '#b8ecfb', [[24,120],[30,72],[22,50],[40,62],[56,30],[56,120]]); po(g, '#fff', [[56,30],[48,58],[56,74],[60,54]]); li(g, '#ffffffaa', 2, [[36,82],[44,104]]); },
  torii: ([a, b]) => g => { sombra(g, 56, 121, 46); for (const x of [24, 78]) { g.fillStyle = a; g.fillRect(x, 48, 12, 74); g.fillStyle = b; g.fillRect(x, 48, 7, 74); g.fillStyle = '#2a1a20'; g.fillRect(x - 3, 112, 18, 10); } g.fillStyle = b; g.fillRect(16, 60, 82, 9); po(g, '#2a1a20', [[2,30],[56,38],[110,30],[104,48],[8,48]]); po(g, b, [[8,42],[104,42],[100,52],[12,52]]); },
  saco: () => g => { sombra(g, 56, 121, 30); for (const x of [18, 88]) { g.fillStyle = '#5a3520'; g.fillRect(x, 32, 8, 90); } g.fillStyle = '#7a4a2c'; g.fillRect(14, 28, 86, 9); li(g, '#ddd', 2, [[56,36],[56,54]]); g.fillStyle = '#a32a20'; g.beginPath(); g.roundRect(42, 54, 29, 52, 11); g.fill(); g.fillStyle = '#dc4a34'; g.beginPath(); g.roundRect(42, 54, 18, 52, 9); g.fill(); g.fillStyle = '#f2d28a'; g.fillRect(42, 74, 29, 7); },
  barril: () => g => { sombra(g, 56, 119, 34); for (const [x, y] of [[36, 114], [74, 118]]) { g.fillStyle = '#4a4a56'; g.fillRect(x - 17, y - 42, 34, 42); el(g, '#4a4a56', x, y, 17, 7); g.fillStyle = '#6f7080'; g.fillRect(x - 17, y - 42, 14, 42); el(g, '#a63fd0', x, y - 42, 17, 7); el(g, '#e79bff', x - 4, y - 43, 8, 3); g.fillStyle = '#ffd24a'; g.fillRect(x - 17, y - 28, 34, 9); } li(g, '#a63fd0', 6, [[48,76],[50,96],[46,108]]); },
  ossada: () => g => { sombra(g, 56, 116, 42); li(g, '#d9c9a8', 7, [[14,112],[98,112]]); for (let i = 0; i < 4; i++) { li(g, '#c2ae88', 7, [[30 + i * 17, 112],[24 + i * 17, 84],[38 + i * 17, 64 + i * 3]]); li(g, '#f4e9d0', 4, [[29 + i * 17, 110],[23 + i * 17, 84],[37 + i * 17, 65 + i * 3]]); } el(g, '#f4e9d0', 20, 98, 17, 14); el(g, '#4a3a28', 15, 95, 5, 6); },
  ilha: ([a, b]) => g => { el(g, 'rgba(10,8,30,.22)', 56, 124, 30, 8); po(g, '#6a4f42', [[18,74],[94,74],[70,104],[56,114],[40,102]]); po(g, '#8a6a58', [[18,74],[56,74],[52,112],[40,102]]); el(g, a, 56, 72, 41, 13); el(g, b, 54, 68, 36, 9); li(g, '#5a3c2c', 6, [[62,68],[62,46]]); el(g, a, 62, 36, 18, 15); el(g, b, 59, 32, 14, 11); },
  obelisco: () => g => { el(g, 'rgba(255,140,220,.35)', 56, 122, 26, 8); po(g, '#6f2f86', [[56,18],[74,46],[68,104],[56,114],[44,104],[38,46]]); po(g, '#b45cc8', [[56,18],[56,114],[44,104],[38,46]]); el(g, '#ffe0f6', 56, 58, 12, 8); el(g, '#e0439c', 56, 58, 6, 7); li(g, '#ffb4e8', 2, [[48,80],[64,80]]); li(g, '#ffb4e8', 2, [[50,90],[62,90]]); },
  colmeia: () => g => { sombra(g, 56, 120, 28); li(g, '#5a3c20', 10, [[82,120],[80,40],[56,30]]); for (let i = 0; i < 5; i++) { const w = [16,24,28,24,15][i]; el(g, '#a86a14', 50, 46 + i * 13, w, 9); el(g, '#efae34', 47, 44 + i * 13, w - 4, 6); } el(g, '#4a2a08', 50, 76, 8, 7); li(g, '#ffcf4a', 4, [[42,104],[42,114]]); },
  teia: () => g => { sombra(g, 56, 121, 40); li(g, '#4a3a20', 9, [[12,120],[16,34]]); li(g, '#4a3a20', 9, [[98,120],[94,34]]); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; li(g, '#ffffffb0', 1.4, [[56,76],[56 + Math.cos(q) * 40, 76 + Math.sin(q) * 36]]); } for (const k of [12, 23, 34]) { g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i <= 8; i++) { const q = i / 8 * TAU; g.lineTo(56 + Math.cos(q) * k, 76 + Math.sin(q) * k * .9); } g.stroke(); } },
  arco: ([a, b, c]) => g => { sombra(g, 56, 120, 48); po(g, a, [[6,120],[12,60],[34,34],[78,32],[100,58],[106,120],[80,120],[76,78],[58,64],[40,80],[34,120]]); po(g, b, [[6,120],[12,60],[34,34],[54,33],[36,54],[24,120]]); po(g, c, [[14,60],[34,34],[78,32],[60,42],[36,48]]); },
  fossil: ([a, b]) => g => { sombra(g, 56, 116, 38); el(g, a, 56, 94, 38, 27); el(g, b, 53, 90, 33, 22); g.strokeStyle = '#efe0b8'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 50; i++) { const q = i / 7; g.lineTo(54 + Math.cos(q) * (3 + i * .42), 90 + Math.sin(q) * (2 + i * .3)); } g.stroke(); },
  mansao: () => g => { sombra(g, 56, 121, 50); g.fillStyle = '#2a2340'; g.fillRect(14, 62, 84, 60); g.fillStyle = '#3b3158'; g.fillRect(14, 62, 46, 60); po(g, '#171228', [[4,66],[30,34],[56,66]]); po(g, '#1e1834', [[44,66],[72,18],[102,66]]); for (const [x, y] of [[24,76],[70,50],[72,78]]) { g.fillStyle = '#ffd86a'; g.fillRect(x, y, 13, 15); g.fillStyle = '#2a2340'; g.fillRect(x + 6, y, 2, 15); g.fillRect(x, y + 6, 13, 2); } g.fillStyle = '#120d20'; g.beginPath(); g.roundRect(46, 92, 18, 30, 8); g.fill(); },
  arvoreMorta: ([a, b]) => g => { sombra(g, 56, 121, 24); for (const [k, w] of [[a, 13], [b, 6]]) { li(g, k, w, [[58,120],[54,86],[60,54],[54,28]]); li(g, k, w * .6, [[55,88],[32,70],[26,44],[14,38]]); li(g, k, w * .6, [[58,68],[80,52],[84,30]]); li(g, k, w * .45, [[80,52],[98,48]]); li(g, k, w * .45, [[30,60],[38,42]]); } },
  dragao: () => g => { sombra(g, 56, 121, 42); g.fillStyle = '#4a468c'; g.fillRect(20, 102, 72, 20); g.fillStyle = '#6a66b4'; g.fillRect(20, 102, 72, 6); po(g, '#7f7ac8', [[34,102],[36,70],[28,48],[46,54],[58,28],[64,48],[88,54],[72,64],[74,102]]); po(g, '#a9a4ea', [[34,102],[36,70],[28,48],[46,54],[58,28],[56,60],[50,102]]); po(g, '#5a55a4', [[72,66],[104,44],[98,84],[74,90]]); el(g, '#7be9ff', 66, 54, 4, 3); },
  poste2: () => g => { sombra(g, 56, 121, 16); li(g, '#17121e', 7, [[56,120],[56,40],[74,34]]); el(g, 'rgba(255,200,90,.28)', 76, 44, 26, 26); po(g, '#17121e', [[66,34],[86,34],[90,44],[62,44]]); el(g, '#ffe6a0', 76, 46, 9, 5); },
  engrenagem: ([a, b, c]) => g => { sombra(g, 56, 118, 42); g.save(); g.translate(56, 78); for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.fillStyle = a; g.fillRect(-8, -44, 16, 16); } el(g, a, 0, 0, 35, 35); el(g, b, -2, -2, 31, 31); el(g, a, 0, 0, 15, 15); el(g, '#2c3044', 0, 0, 10, 10); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(-2, -2, 25, 3.3, 5); g.stroke(); g.restore(); },
  chamine: ([a, b, c]) => g => { sombra(g, 56, 121, 34); g.fillStyle = a; g.fillRect(34, 34, 40, 88); g.fillStyle = b; g.fillRect(34, 34, 22, 88); for (const y of [44, 84]) { g.fillStyle = '#d8523c'; g.fillRect(34, y, 40, 11); } el(g, c, 54, 34, 22, 8); el(g, '#20222e', 54, 34, 15, 5); },
  castelo: () => g => { sombra(g, 56, 121, 48); g.fillStyle = '#f3b6de'; g.fillRect(18, 70, 76, 52); g.fillStyle = '#ffd6ef'; g.fillRect(18, 70, 40, 52); for (const [x, y] of [[12,54],[80,54],[44,36]]) { g.fillStyle = '#ffe6f6'; g.fillRect(x, y, 22, 60); g.fillStyle = '#efb4dc'; g.fillRect(x + 14, y, 8, 60); po(g, '#c95aa8', [[x-5,y+2],[x+11,y-30],[x+27,y+2]]); po(g, '#ee8fd0', [[x-5,y+2],[x+11,y-30],[x+9,y+2]]); } g.fillStyle = '#a84a90'; g.beginPath(); g.roundRect(46, 96, 20, 26, 10); g.fill(); },
  // --- uma figura por região, para as outras não repetirem Kanto ---
  lanterna: () => g => { sombra(g, 56, 120, 22); g.fillStyle = '#7a7480'; g.fillRect(40, 110, 32, 11); g.fillRect(50, 82, 12, 30); g.fillStyle = '#958f9c'; g.fillRect(40, 60, 32, 24); el(g, '#ffd070', 56, 72, 9, 9); po(g, '#5c5664', [[28,62],[56,38],[84,62]]); },
  palmeira: () => g => { sombra(g, 56, 121, 26); for (const [k, w] of [['#6b4a2c', 11], ['#9a7044', 6]]) li(g, k, w, [[50,120],[54,88],[64,52]]); for (const [x, y] of [[24,40],[34,70],[96,42],[96,72],[64,22]]) { g.strokeStyle = '#1f6e42'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 52); g.quadraticCurveTo((64 + x) / 2, 30, x, y); g.stroke(); g.strokeStyle = '#4fae5a'; g.lineWidth = 5; g.stroke(); } el(g, '#7a4a24', 60, 57, 6, 6); el(g, '#7a4a24', 70, 58, 6, 6); },
  pinheiroNeve: () => g => { FIG.pinheiro(['#24485a','#3f6f80','#ffffff'])(g); for (const [y, w] of [[66,20],[44,16],[18,9]]) po(g, '#f4fbff', [[56,y-24],[56+w,y],[56+w*.3,y-5],[56,y+2],[56-w*.4,y-5],[56-w,y]]); },
  predio: () => g => { sombra(g, 56, 121, 36); g.fillStyle = '#2f3a58'; g.fillRect(24, 22, 64, 100); g.fillStyle = '#44527a'; g.fillRect(24, 22, 38, 100); for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x * 3 + y * 5) % 4 ? '#ffe08a' : '#26304a'; g.fillRect(30 + x * 14, 32 + y * 14, 8, 8); } g.fillStyle = '#7c8cb8'; g.fillRect(20, 18, 72, 6); },
  topiaria: () => g => { sombra(g, 56, 121, 28); g.fillStyle = '#e8e0d4'; g.fillRect(34, 102, 44, 20); g.fillStyle = '#c8bcae'; g.fillRect(34, 114, 44, 8); for (const [y, q] of [[88,24],[58,18],[34,12]]) { el(g, '#2f7044', 56, y, q, q * .9); el(g, '#5aa860', 52, y - 3, q * .75, q * .65); } for (const [x, y] of [[44,84],[66,92],[60,56],[50,34]]) el(g, '#ff9dc0', x, y, 4, 4); },
  totem: () => g => { sombra(g, 56, 121, 24); for (const [y, a, b] of [[96,'#a8432c','#e0683c'],[68,'#2f7f78','#4fb8a8'],[40,'#c08a24','#f0c04a']]) { g.fillStyle = a; g.fillRect(36, y - 6, 40, 30); g.fillStyle = b; g.fillRect(36, y - 6, 25, 30); el(g, '#20121c', 47, y + 5, 4, 5); el(g, '#20121c', 65, y + 5, 4, 5); g.fillStyle = '#fff'; g.fillRect(45, y + 14, 22, 5); } po(g, '#e0683c', [[24,36],[40,40],[40,56]]); po(g, '#a8432c', [[88,36],[72,40],[72,56]]); },
  menir: () => g => { sombra(g, 56, 121, 40); po(g, '#5a6068', [[18,120],[20,54],[34,44],[44,56],[44,120]]); po(g, '#858d96', [[18,120],[20,54],[34,44],[32,120]]); po(g, '#5a6068', [[68,120],[70,60],[84,50],[94,62],[94,120]]); po(g, '#858d96', [[68,120],[70,60],[84,50],[80,120]]); po(g, '#747c86', [[10,46],[100,42],[104,58],[12,62]]); po(g, '#a4acb4', [[10,46],[100,42],[101,48],[12,52]]); li(g, '#6fa860', 4, [[24,50],[40,49]]); },
  tera: () => g => { sombra(g, 56, 121, 36); for (const [x, y, w, h, q] of [[30,118,12,44,0],[82,119,13,54,2],[56,122,19,92,1]]) { const l = [['#ff9ad0','#8a5af0'],['#8af0e8','#5a7af0'],['#ffe28a','#f07ab8']][q]; po(g, l[1], [[x,y-h],[x+w,y-h*.7],[x+w*.7,y],[x-w*.7,y],[x-w,y-h*.7]]); po(g, l[0], [[x,y-h],[x,y],[x-w*.7,y],[x-w,y-h*.7]]); po(g, '#fffc', [[x,y-h],[x-w*.2,y-h*.6],[x-w,y-h*.7]]); } },
  espinho: () => g => { sombra(g, 56, 120, 34); for (const [k, w] of [['#2a1040', 14], ['#6a2f9a', 6]]) for (const l of [[[56,120],[40,90],[50,58],[30,34]],[[56,120],[74,92],[68,64],[90,44]]]) li(g, k, w, l); for (const [x, y] of [[40,90],[50,58],[74,92],[68,64]]) po(g, '#c07aff', [[x-4,y],[x+4,y],[x,y-15]]); },
  nuvem: ([a, b, c]) => g => { sombra(g, 56, 122, 36); for (const [x, y, r] of [[32,98,19],[80,98,19],[56,84,26],[56,104,23]]) el(g, a, x, y + 4, r, r * .85); for (const [x, y, r] of [[31,94,17],[79,94,17],[55,80,24]]) el(g, b, x, y, r, r * .85); el(g, c, 46, 70, 11, 7, -.4); }
};
/* Chão [base, claro, escuro], borda, poça [cor, brilho] ou nada, figuras altas, folhagem miúda [cor, cor da flor], luz por cima, partículas */
const B = {
  NORMAL: {c: ['#8fae62','#a9c678','#739350'], p: ['#4f9fd0','#8fd0ee'], f: [['arvore','#3d6b34','#5b9447','#93c768'],['pedra','#6e6a5e','#96907f','#bdb6a1']], g: [['flor', '#ffe9a0', '#fff6d8'], ['arco', '#6e6a5e', '#96907f', '#bdb6a1']], m: ['#5c8a3c','#fff3b0'], k: 'poeira', l: '#ffe9a81c'},
  FIRE: {c: ['#6b3a2e','#824a37','#4e2822'], p: ['#ff7a22','#ffd45a'], f: [['pedra','#2c1614','#4c2720','#8a4630'],['cristal','#8e2410','#e4551f','#ffc25a']], g: [['arvoreFogo', '#1d0d0c', '#3c1d17'], ['arvoreFogo', '#1d0d0c', '#3c1d17'], ['vulcao']], m: ['#3a1c18','#ff9a3c'], k: 'brasa', l: '#ff5a1c26'},
  WATER: {c: ['#d9c58c','#ead9a6','#bfa86e'], p: ['#2f8fd0','#8fe0f8'], f: [['pedra','#4d6a80','#7496ab','#b0cfdc'],['cristal','#b34a68','#e8788f','#ffc2c8']], g: [['coral', '#b34a68', '#f08098'], ['concha'], ['coral', '#c06a24', '#ffae5a']], m: ['#5aa06a','#ffb0c0'], k: 'bolha', l: '#4ab4ff22', n: 12},
  GRASS: {c: ['#5f9e4a','#79b85a','#48823c'], p: ['#3f98b8','#8fdce0'], f: [['arvore','#1f5430','#36803e','#74bd55'],['arvore','#2c5a2c','#4a8f3a','#98cf5e']], g: [['flor', '#e8487a', '#ff8fb0'], ['flor', '#7a5ae0', '#b49cff']], m: ['#36743a','#ff9db1'], k: 'folha', l: '#d8ff8a1a'},
  ELECTRIC: {c: ['#8c8258','#a59a69','#6e6545'], p: ['#e8c21c', '#fffbd0'], f: [['poste','#3c3a48','#6a6880','#ffe562'],['pedra','#4f4838','#7d7253','#c2ac5e']], g: [['bobina'], ['bobina'], ['poste', '#3c3a48', '#6a6880', '#ffe562']], m: ['#9b8c3a','#ffe562'], k: 'faisca', l: '#ffe04a1a'},
  ICE: {c: ['#d4ebf4','#eefaff','#b3d6e6'], p: ['#8ed0ea','#ffffff'], f: [['pinheiro','#3f7f8c','#7fbcc4','#f4fdff'],['cristal','#5fb4da','#a9e2f6','#ffffff']], g: [['estatuaGelo'], ['pinheiroNeve']], m: ['#a5cfde','#ffffff'], k: 'neve', l: '#bfeaff24'},
  FIGHTING: {c: ['#b98a58','#cda06c','#9c7146'], p: ['#e2c08a', '#fff0d0'], f: [['pilar','#7a2b1c','#b5492e','#f0b878'],['pedra','#6e4a34','#94694a','#c99a70']], g: [['torii', '#8a2418', '#d8452e'], ['saco'], ['saco']], m: ['#8b6238','#ffd9a0'], k: 'poeira', l: '#ff9a5a1a'},
  POISON: {c: ['#6d5580','#836898','#543f66'], p: ['#a63fd0','#ecabff'], f: [['cogumelo','#6b1f8c','#a843c9','#f0c8ff'],['arvore','#33234a','#533a70','#8a63ac']], g: [['barril'], ['cogumelo', '#4a7a1c', '#8fc93a', '#f4ffb8']], m: ['#4a3560','#d79bea'], k: 'bolhaR', l: '#a03cff20'},
  GROUND: {c: ['#d0a064','#e2b87c','#b3834b'], p: ['#8a5a30', '#b07a44'], f: [['pedra','#7d4f2c','#a8713f','#dba668'],['cacto','#3f6b38','#5f964c','#b5d68a']], g: [['ossada'], ['arco', '#8a5a30', '#b88048', '#e8bc80']], m: ['#a87a44','#ffe0a0'], k: 'areia', l: '#ffc46a1c'},
  FLYING: {c: ['#8cc27c','#a8d894','#70a868'], p: ['#cfe8ff','#ffffff'], f: [['nuvem','#b4cdf0','#f4f9ff','#ffffff'],['arvore','#3f7a4c','#67a865','#b5e09a']], g: [['ilha', '#4f8f54', '#8fd07c'], ['ilha', '#4f8f54', '#8fd07c']], m: ['#5e9c5c','#ffffff'], k: 'pena', l: '#bfe0ff24'},
  PSYCHIC: {c: ['#a5689a','#bd80b0','#87507f'], p: ['#e052b0', '#ffd0f4'], f: [['cristal','#a03488','#e46cc0','#ffd4f0'],['pilar','#5c2c6c','#94539f','#f0b0e4']], g: [['obelisco'], ['obelisco']], m: ['#7c3f78','#ffc4ea'], k: 'orbe', l: '#ff6ac020'},
  BUG: {c: ['#7f9a3e','#98b44e','#667f30'], p: ['#5e9a7a','#bce8b0'], f: [['arvore','#3c5a1e','#64862c','#b0cb52'],['cogumelo','#a3352a','#dd5d45','#fff0d8']], g: [['colmeia'], ['teia']], m: ['#54701f','#ffd95e'], k: 'vaga', l: '#eaff6a1a'},
  ROCK: {c: ['#85765a','#9d8d6e','#6a5d46'], p: ['#2a2018', '#4a3a28'], f: [['pedra','#473c2a','#756546','#b59e6c'],['cristal','#4f8f8c','#7fcfc8','#e0fffa']], g: [['arco', '#473c2a', '#756546', '#b59e6c'], ['fossil', '#4f4430', '#7d6d4c']], m: ['#5e5238','#e0cc90'], k: 'poeira', l: '#ffdf9a14'},
  GHOST: {c: ['#4a4568','#5a547c','#383352'], p: ['#241c48', '#8a78ff'], f: [['lapide','#5f5880','#8a82ac','#463f66'],['pinheiro','#1f1a36','#332b54','#5a4f88']], g: [['mansao'], ['arvoreMorta', '#17122a', '#3a2f5c'], ['arvoreMorta', '#17122a', '#3a2f5c']], m: ['#332d50','#a99cff'], k: 'fogo', l: '#3a1c8c38'},
  DRAGON: {c: ['#54509a','#6862b0','#403c7c'], p: ['#3f7cf0','#b0e4ff'], f: [['cristal','#4a34c0','#8a78ff','#d4ecff'],['pilar','#3a357c','#6d66b8','#c8c0ff']], g: [['dragao'], ['arco', '#3a357c', '#6058b0', '#a8a0f0']], m: ['#3f3a80','#c0a8ff'], k: 'orbe', l: '#6a4aff24'},
  DARK: {c: ['#4a4150','#5a5062','#37303e'], p: ['#120e18', '#4a3a60'], f: [['pinheiro','#17131c','#2c2534','#544862'],['pedra','#26202c','#453b4e','#7a6a86']], g: [['poste2'], ['poste2'], ['arvoreMorta', '#0f0c14', '#2c2534']], m: ['#332b3a','#f0b84a'], k: 'vaga', l: '#1c104038'},
  STEEL: {c: ['#8a90a8','#a2a8be','#70768e'], p: ['#e0702c', '#ffd08a'], f: [['caixa','#4a5068','#7a829e','#c4cbe0'],['pilar','#50566e','#868ea8','#d4daec']], g: [['engrenagem', '#4a5068', '#868ea8', '#e4eaff'], ['chamine', '#4a5068', '#7a829e', '#c4cbe0']], m: ['#646a82','#e8f0ff'], k: 'faisca', l: '#c0d0ff18'},
  FAIRY: {c: ['#d49ac6','#e6b2d8','#b87eac'], p: ['#ff9ed8','#ffffff'], f: [['cogumelo','#d0458c','#ff7fbc','#ffffff'],['arvore','#b85a98','#ee93ca','#ffe0f4']], g: [['castelo'], ['flor', '#ff7fc4', '#ffd0ee']], m: ['#a86a9c','#ffffff'], k: 'brilho', l: '#ffc0ee24'}
};
const cache = {};
const figura = f => cache[f.join()] ??= tela(112, 140, FIG[f[0]](f.slice(1)));

/* Cada região muda o clima, a trilha e ganha uma figura só dela. Kanto é o tema puro da raça */
const REG = {
  Kanto: {t: '#ffffff', q: 0, trilha: ['#0000001c', '#fff6d824'], est: 'terra'},
  Outland: {t: '#5a1f7a', q: .3, trilha: ['#1a062a66', '#a04aff2e'], est: 'terra', f: 'espinho', luz: '#7a1fff1c'},
  Johto: {t: '#e08a34', q: .2, trilha: ['#5a3a2488', '#c99a68'], est: 'tabuas', f: 'lanterna', luz: '#ffa04a1e'},
  Hoenn: {t: '#38d0a8', q: .16, trilha: ['#b8965a66', '#f4dfa8aa'], est: 'terra', f: 'palmeira', luz: '#5affe014'},
  Sinnoh: {t: '#cfe6ff', q: .3, trilha: ['#8fb0cc88', '#eef8ffb0'], est: 'terra', f: 'pinheiroNeve', luz: '#a8d4ff1e'},
  Unova: {t: '#56607e', q: .24, trilha: ['#2c3248', '#6a7390'], est: 'asfalto', f: 'predio', luz: '#6a8aff16'},
  Kalos: {t: '#ffc2d8', q: .18, trilha: ['#b8a890', '#efe4d0'], est: 'mosaico', f: 'topiaria', luz: '#ffd0e41a'},
  Alola: {t: '#ff9a5a', q: .16, trilha: ['#c08a4a66', '#ffe2a0aa'], est: 'terra', f: 'totem', luz: '#ff7a5a20'},
  Galar: {t: '#5f8a72', q: .28, trilha: ['#4a5248', '#8f9a8a'], est: 'mosaico', f: 'menir', luz: '#7ab0a01e'},
  Paldea: {t: '#ffd27a', q: .22, trilha: ['#b87a4a88', '#ffdca4b0'], est: 'mosaico', f: 'tera', luz: '#ff9af01a'}
};
const mix = (a, b, q) => { const f = (x, i) => parseInt(x.slice(i, i + 2), 16); return '#' + [1, 3, 5].map(i => Math.round(f(a, i) * (1 - q) + f(b, i) * q).toString(16).padStart(2, '0')).join(''); };
const ANIMA = {arvoreFogo: 'chama', vulcao: 'fumaca', bobina: 'raio', obelisco: 'flutua', ilha: 'flutua', chamine: 'fumaca', cristal: 'brilha', tera: 'brilha', poste2: 'luz', lanterna: 'luz', mansao: 'luz', castelo: 'brilha'};

function montar(e, regiao, ter, L, A) {
  const b = B[e.tipos[0]], b2 = B[e.tipos[1]], R = REG[regiao], r = semente(e.n * 31 + 7), W = L * C, H = A * C, V = L * A / 1232, objs = [], cor = c => R.q ? mix(c, R.t, R.q) : c;
  const chaoC = b.c.map(cor), pinta = f => f.map((x, i) => i && x[0] === '#' && x.length === 7 ? mix(x, R.t, R.q * .6) : x), comum = b.f.map(pinta), marca = b.g.concat(b2 ? b2.g.slice(0, 1) : []);
  const liga = l => { const q = []; for (let i = 0; i < l.length; i++) { q.push(l[i]); if (i) q.push([(l[i][0] + l[i - 1][0]) / 2, (l[i][1] + l[i - 1][1]) / 2, Math.min(l[i][2], l[i - 1][2])]); } return q; }, bolhas = [];
  const chao = tela(W, H, g => {
    g.fillStyle = chaoC[0]; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260 * V; i++) { g.globalAlpha = .1 + r() * .14; el(g, chaoC[1 + (i & 1)], r() * W, r() * H, 40 + r() * 130, 24 + r() * 60, r() * 3); }
    // manchas de outro solo, de contorno irregular: queimado, areia, musgo...
    for (let i = 0; i < 9 * V; i++) { const x = r() * W, y = r() * H, l = Array.from({length: 9}, () => [x + (r() - .5) * C * 5, y + (r() - .5) * C * 3, C * (.7 + r() * .9)]); g.globalAlpha = 1; for (const [d, c] of [[7, mix(chaoC[2], '#000000', .12)], [0, mix(chaoC[2], b2 ? cor(b2.c[0]) : chaoC[0], b2 ? .5 : .25)]]) for (const [a, o, q] of l) el(g, c, a, o + d * .4, q + d, q * .72 + d); }
    // trilha da região
    const curva = [0, 1, 2, 3, 4].map(i => [W * i / 4, H * (.5 + (r() - .5) * .62)]); curva[2] = [W / 2, H / 2]; const traco = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...curva[0]); for (let i = 1; i < 5; i++) { const [x0, y0] = curva[i - 1], [x1, y1] = curva[i], m = (x0 + x1) / 2; g.bezierCurveTo(m, y0, m, y1, x1, y1); } g.stroke(); };
    g.globalAlpha = 1; traco(R.trilha[0], C * 2.3); traco(R.trilha[1], C * 2); if (R.est === 'asfalto') { g.setLineDash([26, 22]); traco('#ffe08acc', 4); g.setLineDash([]); } else if (R.est === 'tabuas') { g.setLineDash([3, 15]); g.lineCap = 'butt'; g.globalAlpha = .4; traco('#5a3a24', C * 1.9); g.setLineDash([]); } else if (R.est === 'mosaico') { g.globalAlpha = .28; g.setLineDash([2, 24]); traco(R.trilha[0], C * 1.9); g.setLineDash([]); traco(R.trilha[0], C * .7); traco(R.trilha[1], C * .6); }
    g.globalAlpha = .75; for (let i = 0; i < 1800 * V; i++) el(g, chaoC[1 + (i & 1)], r() * W, r() * H, 1.5 + r() * 3, 1 + r() * 1.6, r() * 3); g.globalAlpha = 1;
    if (e.tipos[0] === 'FIRE' || e.tipos[0] === 'ROCK' || e.tipos[0] === 'GROUND') for (let i = 0; i < 34 * V; i++) { let x = r() * W, y = r() * H, a = r() * 6; const l = [[x, y]]; for (let j = 0; j < 5; j++) { a += (r() - .5) * 1.6; l.push([x += Math.cos(a) * 24, y += Math.sin(a) * 15]); } li(g, mix(chaoC[2], '#000000', .35), 5, l); if (e.tipos[0] === 'FIRE') li(g, '#ff7a22', 2, l); }
    // lagos do tema: água, lava, veneno, energia, abismo...
    const [p0, p1] = b.p; for (const [d, c] of [[15, mix(chaoC[2], '#000000', .32)], [8, chaoC[1]], [0, mix(p0, '#000000', .34)], [-7, p0]]) for (const l of ter.lagos) for (const [x, y, q] of liga(l)) el(g, c, x * C, y * C + (d === 0 ? -2 : d < 0 ? 5 : 3), q * C * .96 + d, q * C * .82 + d);
    for (const l of ter.lagos) for (const [x, y, q] of l) { bolhas.push({x: x * C, y: y * C, w: q * C * .7, h: q * C * .5}); g.globalAlpha = .4; for (let i = 0; i < 4; i++) el(g, p1, (x + (r() - .5) * q) * C, (y + (r() - .5) * q * .8) * C, 7 + r() * 13, 2.5 + r() * 4, r() - .5); g.globalAlpha = 1; }
    for (let i = 0; i < 480 * V; i++) { const x = r() * W, y = r() * H, k = .7 + r() * .7; if (ter.lagos.some(l => l.some(c => Math.hypot(c[0] * C - x, c[1] * C - y) < c[2] * C * 1.3))) continue; const m = cor(b.m[0]); for (const [dx, dy] of [[-6,-8],[0,-12],[6,-8]]) li(g, m, 2.4 * k, [[x + dx * k, y + dy * k], [x, y]]); if (i % 4 === 0) { for (const [a, c] of [[-3,0],[3,0],[0,-3],[0,3]]) el(g, b.m[1], x + a * k, y - 13 * k + c * k, 2.3 * k, 2.3 * k); el(g, '#ffcf4a', x, y - 13 * k, 1.6 * k, 1.6 * k); } }
    const v = g.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, W * .62); v.addColorStop(0, '#0000'); v.addColorStop(1, 'rgba(8,6,28,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  });
  const por = (f, x, y, s) => objs.push({x, y, f: figura(f), s, an: ANIMA[f[0]], c: f[3] || '#fff'});
  ter.obst.forEach(([x, y, k], i) => { const m = i % 3 === 0 ? marca[(i / 3 | 0) % marca.length] : R.f && i % 3 === 1 ? [R.f] : comum[k < .6 ? 0 : 1]; por(m, x + .5, y + .9, (i % 3 === 0 ? 1.2 : 1.05) + k * .35); });
  for (let x = -.3; x < L; x += 1.05) for (const [y, j] of [[.9, 0], [1.9, 1], [A - .6, 0], [A + .3, 1]]) por(comum[r() < .7 ? 0 : 1], x + j * .5 + r() * .4, y + r() * .3, 1.2 + r() * .4);
  for (let y = 2.4; y < A - 1; y += .95) for (const x of [.3, 1.3, L - 1.3, L - .3]) por(comum[r() < .7 ? 0 : 1], x + r() * .3, y + r() * .3, 1.15 + r() * .4);
  return {chao, objs, poças: bolhas, b, W, H, luz: R.luz};
}
/* Vida das figuras: fogo, fumaça, raios, brilho e flutuação. Devolve o quanto a figura sobe */
const lingua = (g, x, y, w, h, t) => { const d = Math.sin(t) * w * .35; for (const [k, c] of [[1, '#e8431f'], [.68, '#ff9a2e'], [.38, '#ffeb90']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k, y); g.quadraticCurveTo(x - w * k * 1.1, y - h * k * .5, x + d * k, y - h * k); g.quadraticCurveTo(x + w * k * 1.1, y - h * k * .5, x + w * k, y); g.quadraticCurveTo(x, y + w * k * .7, x - w * k, y); g.fill(); } };
function animar(g, o, x, y, w, h, t) {
  const u = w / 112, f = o.x * 7, X = a => x + (a - 56) * u, Y = b => y + (b - 122) * u;
  if (o.an === 'chama') { g.globalAlpha = .16 + .05 * Math.sin(t / 130 + f); el(g, '#ff8a2a', x, Y(64), 62 * u, 56 * u); g.globalAlpha = 1; for (const [a, b, s] of [[30,46,1],[84,40,1.05],[50,38,1.15],[58,66,1.2],[20,60,.7],[70,62,.8]]) lingua(g, X(a), Y(b), 9 * s * u, (30 + 7 * Math.sin(t / 90 + a + f)) * s * u, t / 140 + a); }
  else if (o.an === 'fumaca') { for (let i = 0; i < 4; i++) { const k = (t / 2600 + i / 4 + f) % 1; g.globalAlpha = .34 * (1 - k); el(g, '#5a4a52', x + Math.sin(k * 5 + i) * 9 * u, Y(46 - k * 70), (8 + k * 20) * u, (7 + k * 15) * u); } g.globalAlpha = 1; }
  else if (o.an === 'raio') { const k = (t / 170 | 0) + (f | 0); if (k % 5 < 3) { const l = [[X(56), Y(36)]]; const a = k * 2.4; for (let i = 1; i < 5; i++) l.push([X(56 + Math.cos(a) * i * 12 + Math.sin(k * i * 7) * 7), Y(36 + Math.sin(a) * i * 8 + Math.cos(k * i * 5) * 7)]); li(g, '#ffd21c', 5 * u, l); li(g, '#ffffff', 2 * u, l); } g.globalAlpha = .22; el(g, '#ffe562', x, Y(38), 32 * u, 26 * u); g.globalAlpha = 1; }
  else if (o.an === 'brilha') { const k = (t / 1500 + f) % 1, a = Math.sin(k * Math.PI), s = 9 * a * u, px = X(48), py = Y(62); g.globalAlpha = a; po(g, '#fff', [[px,py-s*1.7],[px+s*.35,py-s*.35],[px+s*1.7,py],[px+s*.35,py+s*.35],[px,py+s*1.7],[px-s*.35,py+s*.35],[px-s*1.7,py],[px-s*.35,py-s*.35]]); g.globalAlpha = 1; }
  else if (o.an === 'luz') { g.globalAlpha = .13 + .03 * Math.sin(t / 400 + f); el(g, '#ffcf6a', X(o.f === cache.poste2 ? 76 : 56), Y(72), 58 * u, 50 * u); g.globalAlpha = 1; }
}

function centro() {                     // o Centro Pokémon não cresce com os mapas da hunt
  const L = 44, A = 28;
  const W = L * C, H = A * C, X = W / 2, Y = H / 2 - C * 1.4, r = semente(9), objs = [], a1 = ['arvore','#2c5f38','#4a8f4c','#8fcb68'];
  const chao = tela(W, H, g => {
    g.fillStyle = '#7fb35c'; g.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) el(g, i & 1 ? '#97c870' : '#6a9d4c', r() * W, r() * H, 2 + r() * 4, 1 + r() * 2);
    g.fillStyle = '#a99578'; g.beginPath(); g.roundRect(X - C * 6.1, Y - C * .5, C * 12.2, C * 7.2, 30); g.fill();
    g.save(); g.beginPath(); g.roundRect(X - C * 6, Y - C * .5, C * 12, C * 7, 26); g.clip(); g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, W, H); for (let x = 0; x < L * 2; x++) for (let y = 0; y < A * 2; y++) { g.fillStyle = (x + y) & 1 ? '#e6d9bd' : '#d2c09c'; g.fillRect(x * C / 2 + 1, y * C / 2 + 1, C / 2 - 2, C / 2 - 2); } g.restore();
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = X + s * C * (3.6 + i * .4), y = Y + C * .3; el(g, '#3f7f3f', x, y, 13, 9); el(g, ['#ff7d9c','#ffe06a','#fff'][i % 3], x, y - 4, 5, 5); }
  });
  const casa = tela(420, 330, g => {
    el(g, 'rgba(10,8,30,.3)', 210, 306, 200, 20); g.fillStyle = '#efe6e2'; g.beginPath(); g.roundRect(30, 120, 360, 186, 10); g.fill(); g.fillStyle = '#cfc0bf'; g.fillRect(30, 268, 360, 38);
    g.fillStyle = '#9c2432'; g.beginPath(); g.roundRect(12, 30, 396, 112, 26); g.fill(); g.fillStyle = '#d8404c'; g.beginPath(); g.roundRect(12, 24, 396, 92, 26); g.fill(); g.fillStyle = '#ee6a6e'; g.beginPath(); g.roundRect(34, 32, 352, 18, 9); g.fill();
    for (const x of [62, 288]) { g.fillStyle = '#4b5a80'; g.beginPath(); g.roundRect(x, 164, 72, 64, 8); g.fill(); g.fillStyle = '#a9dcf4'; g.beginPath(); g.roundRect(x + 6, 170, 60, 52, 5); g.fill(); po(g, '#fff9', [[x+14,220],[x+34,172],[x+46,172],[x+26,220]]); }
    g.fillStyle = '#4b5a80'; g.beginPath(); g.roundRect(162, 172, 96, 134, 10); g.fill(); g.fillStyle = '#c8eefc'; g.fillRect(170, 182, 38, 124); g.fillRect(212, 182, 38, 124); po(g, '#fff9', [[176,300],[196,184],[204,184],[184,300]]);
    el(g, '#2a1520', 210, 92, 44, 44); g.fillStyle = '#ee4b50'; g.beginPath(); g.arc(210, 92, 38, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(210, 92, 38, 0, Math.PI); g.fill(); g.fillStyle = '#2a1520'; g.fillRect(170, 87, 80, 10); el(g, '#2a1520', 210, 92, 14, 14); el(g, '#fff', 210, 92, 8, 8);
  });
  objs.push({x: X / C, y: Y / C, f: casa, w: 6.6, h: 5.2, pe: .93});
  for (let i = 0; i < 70; i++) { const x = r() * L, y = 1 + r() * (A - .5); if (Math.abs(x - L / 2) > 6.8 || y > A / 2 + 6.2) objs.push({x, y, f: figura(a1), s: 1.2 + r() * .5}); }
  return {chao, objs, poças: [], b: {k: 'folha', l: '#fff0c01a'}, W, H};
}

/* ---------- Hora do dia, no horário de Brasília ----------
   Só pintura: nada daqui entra nas regras da caçada, que o servidor repete sem relógio.
   Cada linha: hora, cor que escurece a cena, cor e força da luz do céu, força dos raios, quanto é noite (0 a 1). */
const DIA = [[0,'#6476c2','#7f9cff',.10,0,1],[4.9,'#6476c2','#7f9cff',.10,0,1],[5.6,'#c9a4d6','#ff86b4',.24,.4,.4],[6.3,'#f0cdea','#ff9fc0',.27,1.3,0],[7.6,'#fffaf0','#fff0c0',.10,1.1,0],[11,'#ffffff','#fff6d8',.03,.9,0],[14,'#fff8e4','#ffe39a',.08,.9,0],[16.4,'#ffeac6','#ffcb78',.15,1.1,0],[17.5,'#ffb890','#ff6a34',.30,1.4,.05],[18.3,'#d4809a','#ff5a58',.26,.5,.45],[19.2,'#7a80c2','#8a86f0',.12,0,.92],[20,'#6476c2','#7f9cff',.10,0,1],[24,'#6476c2','#7f9cff',.10,0,1]];
const FASES = [[19,'Noite','noite'],[17,'Pôr do sol','por'],[12,'Tarde','tarde'],[7,'Manhã','manha'],[5,'Nascer do sol','nascer'],[0,'Noite','noite']];
let relogio = null, horaLida = 0, horaEm = -1e9;
function hora() {                       // 0 a 24, com fração
  const a = performance.now(); if (a - horaEm < 5000) return horaLida; horaEm = a;
  relogio ??= new Intl.DateTimeFormat('en-GB', {timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
  const [h, m] = relogio.format(new Date()).split(':').map(Number); return horaLida = h + m / 60;
}
const fase = h => { const f = FASES.find(x => h >= x[0]); return {nome: f[1], k: f[2]}; };
let ceuDe = -1, ceuJa = null;
function ceu(h) {
  if (h === ceuDe) return ceuJa; ceuDe = h; const i = Math.max(1, DIA.findIndex(x => x[0] > h)), a = DIA[i - 1], b = DIA[i], q = (h - a[0]) / (b[0] - a[0]), n = k => a[k] + (b[k] - a[k]) * q;
  return ceuJa = {tom: mix(a[1], b[1], q), luz: mix(a[2], b[2], q), forca: n(3), raios: n(4), noite: n(5), tarde: h >= 12};
}
const clarao = {}, brilho = c => clarao[c] ??= tela(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, c); q.addColorStop(.35, c + '88'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
const ACESO = {luz: '#ffc85e', chama: '#ff8a34', raio: '#ffe04a', brilha: '#8fd0ff'};
/* w e h: a tela. focos: o que acende de noite, [x, y, raio, cor, força], já no espaço da tela */
function iluminar(g, c, w, h, focos) {
  g.save(); if (c.tom !== '#ffffff') { g.globalCompositeOperation = 'multiply'; g.fillStyle = c.tom; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = 'lighter'; const q = c.noite > .5 ? g.createRadialGradient(w * .78, -h * .1, 0, w * .78, -h * .1, w * .8) : g.createRadialGradient(c.tarde ? w : 0, 0, 0, c.tarde ? w : 0, 0, w * .95); q.addColorStop(0, c.luz); q.addColorStop(1, c.luz + '00'); g.globalAlpha = c.forca; g.fillStyle = q; g.fillRect(0, 0, w, h);
  if (c.noite > .1) for (const [x, y, r, cor, f] of focos) { g.globalAlpha = c.noite * f; g.drawImage(brilho(cor), x - r, y - r, r * 2, r * 2); }
  g.restore();
}
function vagalumes(g, w, h, t, noite) {
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const x = w * ((i * .377 + .07 * Math.sin(t / 3100 + i * 2.1)) % 1), y = h * ((i * .619 + .08 * Math.sin(t / 2300 + i * 1.3)) % 1), a = Math.max(0, Math.sin(t / 900 + i * 1.7)); if (a < .05) continue; g.globalAlpha = noite * a * .9; g.drawImage(brilho('#dcff7a'), x - 11, y - 11, 22, 22); el(g, '#fbffd0', x, y, 1.6, 1.6); } g.restore();
}

/* Partículas do ambiente, no espaço da tela */
const PA = {poeira: ['#fff3c8', 1.6, 8, -4], brasa: ['#ffa43c', 2.2, 6, -42], bolha: ['#dff6ff', 3, 5, -22], folha: ['#c8ec78', 4, 24, 26], faisca: ['#fff08a', 1.8, 14, -12], neve: ['#ffffff', 2.6, 14, 34], bolhaR: ['#e0a0ff', 3, 5, -18], areia: ['#ffe4b0', 1.8, 80, 4], pena: ['#ffffff', 3.4, 34, 14], orbe: ['#ffc8f4', 2.6, 6, -16], vaga: ['#f6ff9a', 2.6, 9, -5], fogo: ['#b0c0ff', 3, 6, -20], brilho: ['#ffffff', 2.4, 6, -10]};
let grao = null;
function ambiente(g, k, w, h, t, sol) {   // sol: o céu da hora; sem ele, luz de dia
  const [c, s, vx, vy] = PA[k], n = Math.min(34, w * h / 15000 | 0); grao ??= Array.from({length: 34}, () => [Math.random(), Math.random(), .5 + Math.random()]); g.fillStyle = c;
  const m = (a, b) => ((a % b) + b) % b;
  for (let i = 0; i < n; i++) { const [a, b, q] = grao[i], x = m(a * w + t * vx * q / 1000 + Math.sin(t / 900 + i) * 12, w), y = m(b * h + t * vy * q / 1000, h); g.globalAlpha = .25 + .5 * Math.abs(Math.sin(t / 700 * q + i)); g.beginPath(); if (k === 'folha' || k === 'pena') g.ellipse(x, y, s * q, s * q * .45, t / 600 * q + i, 0, TAU); else g.arc(x, y, s * q * .8, 0, TAU); g.fill(); }
  const raio = sol ? sol.raios : 1, corR = sol ? mix(sol.luz, '#fff0b8', .5) : '#fff0b8'; if (sol && sol.noite > .3) vagalumes(g, w, h, t, sol.noite); if (raio < .02) { g.globalAlpha = 1; return; }
  g.globalAlpha = (.1 + .04 * Math.sin(t / 2600)) * raio; g.save(); if (sol && sol.tarde) { g.translate(w, 0); g.scale(-1, 1); } g.globalCompositeOperation = 'lighter'; for (const [a, l] of [[.16, .07], [.34, .11], [.58, .06], [.8, .13]]) { const q = g.createLinearGradient(0, 0, w * .75, h); q.addColorStop(0, corR); q.addColorStop(1, corR + '00'); g.fillStyle = q; g.beginPath(); g.moveTo(-w * .1, -h * .2); g.lineTo(w * (a + l) * 1.3, h * 1.1); g.lineTo(w * a * 1.3, h * 1.1); g.fill(); } g.restore();
  g.globalAlpha = 1;
}

/* Treinador: boneco próprio do PokeShow. dir: 0 frente, 1 costas, 2 direita, 3 esquerda */
const bonecos = {};
function treinador(dir, q) {
  return bonecos[dir + ',' + q] ??= tela(96, 112, g => {
    if (dir === 3) { g.translate(96, 0); g.scale(-1, 1); } const lado = dir > 1, O = '#20121c', p = q ? 5 : 0; g.lineWidth = 3; g.strokeStyle = O; g.lineJoin = 'round';
    const f = (c, d) => { g.fillStyle = c; g.beginPath(); d(); g.fill(); g.stroke(); };
    f('#2f3a63', () => g.roundRect(33, 78 - p, 13, 24, 5)); f('#2f3a63', () => g.roundRect(50, 78 - (q ? 0 : 5), 13, 24, 5)); f('#fff', () => g.roundRect(32, 97 - p, 15, 8, 4)); f('#fff', () => g.roundRect(49, 97 - (q ? 0 : 5), 15, 8, 4));
    if (dir === 1) f('#c98a3c', () => g.roundRect(32, 54, 32, 28, 9)); f('#8a4bb0', () => g.roundRect(30, 54, 36, 30, 10)); if (dir === 1) f('#ffc85c', () => g.roundRect(34, 57, 28, 22, 8)); else { g.fillStyle = '#ffc85c'; g.fillRect(45, 56, 6, 26); }
    f('#6b3390', () => g.roundRect(23, 57 + p / 2, 11, 21, 6)); f('#6b3390', () => g.roundRect(62, 57 + (q ? 0 : 2.5), 11, 21, 6)); f('#f4c39c', () => g.ellipse(28, 79 + p / 2, 5, 5, 0, 0, TAU)); f('#f4c39c', () => g.ellipse(68, 79 + (q ? 0 : 2), 5, 5, 0, 0, TAU));
    f('#4a2a22', () => g.ellipse(48, 38, 25, 23, 0, 0, TAU)); if (dir !== 1) { f('#f9d0ab', () => g.ellipse(lado ? 53 : 48, 43, 19, 16, 0, 0, TAU)); g.fillStyle = O; for (const x of lado ? [62] : [40, 56]) { g.beginPath(); g.ellipse(x, 43, 2.8, 5, 0, 0, TAU); g.fill(); } g.fillStyle = '#ff9a8a99'; for (const x of lado ? [56] : [34, 62]) { g.beginPath(); g.ellipse(x, 50, 4, 2.4, 0, 0, TAU); g.fill(); } }
    f('#e0454c', () => { g.arc(48, 31, 25, Math.PI, 0); g.quadraticCurveTo(48, 38, 23, 31); }); if (dir === 0) f('#fff', () => g.ellipse(48, 31, 21, 6, 0, 0, TAU)); if (lado) f('#fff', () => g.ellipse(70, 32, 14, 5, .1, 0, TAU)); if (dir !== 1) f('#fff', () => g.ellipse(lado ? 56 : 48, 19, 7, 6, 0, 0, TAU));
  });
}
/* o mesmo treinador, pedalando; cor é a da raridade da bicicleta */
function ciclista(dir, q, cor) {
  return bonecos['b' + dir + ',' + q + cor] ??= tela(96, 112, g => {
    const O = '#20121c', lado = dir > 1, risco = (l, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); l.forEach((p, i) => i && p ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }, tubo = l => { risco(l, 8, O); risco(l, 4.5, cor); };
    g.lineCap = g.lineJoin = 'round'; g.drawImage(treinador(dir, q), 6, 0, 84, 98); if (dir === 3) { g.translate(96, 0); g.scale(-1, 1); }
    if (lado) {
      for (const x of [20, 76]) { g.lineWidth = 7; g.strokeStyle = O; g.beginPath(); g.arc(x, 94, 13, 0, TAU); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#d9dce6'; g.stroke(); for (let i = 0; i < 3; i++) { const a = i * 1.047 + (q ? .5 : 0); g.lineWidth = 1.2; g.strokeStyle = '#d9dce6aa'; g.beginPath(); g.moveTo(x - 11 * Math.cos(a), 94 - 11 * Math.sin(a)); g.lineTo(x + 11 * Math.cos(a), 94 + 11 * Math.sin(a)); g.stroke(); } }
      tubo([[20, 94], [38, 76], [66, 76], [46, 95], [20, 94]]); tubo([[38, 76], [46, 95]]); tubo([[76, 94], [66, 66]]); risco([[62, 66], [73, 63]], 6, O); risco([[31, 74], [43, 74]], 7, O);
      const a = q ? 2.4 : -.7, px = 7 * Math.cos(a), py = 7 * Math.sin(a); risco([[46 - px, 95 - py], [46 + px, 95 + py]], 4, O); g.fillStyle = '#fff'; g.beginPath(); g.arc(46, 95, 3, 0, TAU); g.fill();
    } else {
      g.fillStyle = '#d9dce6'; g.strokeStyle = O; g.lineWidth = 4; g.beginPath(); g.roundRect(43, 78, 10, 32, 5); g.fill(); g.stroke(); tubo([[48, 92], [48, 70]]); tubo([[26, 69], [70, 69]]); risco([[23, 69], [30, 69]], 8, O); risco([[66, 69], [73, 69]], 8, O);
      if (!dir) { g.fillStyle = '#ffe9a0'; g.strokeStyle = O; g.lineWidth = 3; g.beginPath(); g.arc(48, 76, 6, 0, TAU); g.fill(); g.stroke(); }
    }
  });
}
const bola = {poke: ['#ee4b50', '#ee4b50'], great: ['#3f7ff0', '#ee4b50'], super: ['#3fae5c', '#ffd24a'], ultra: ['#2c2a34', '#ffd24a']};
function pokebola(g, x, y, r, tipo, giro, brilha) {
  g.save(); g.translate(x, y); g.rotate(giro || 0); el(g, '#1a0e14', 0, 0, r, r); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * .86, 0, Math.PI); g.fill(); g.fillStyle = bola[tipo][0]; g.beginPath(); g.arc(0, 0, r * .86, Math.PI, 0); g.fill(); if (tipo !== 'poke') { g.fillStyle = bola[tipo][1]; g.fillRect(-r * .62, -r * .6, r * .24, r * .45); g.fillRect(r * .38, -r * .6, r * .24, r * .45); } g.fillStyle = '#1a0e14'; g.fillRect(-r * .9, -r * .1, r * 1.8, r * .2); el(g, '#1a0e14', 0, 0, r * .32, r * .32); el(g, brilha ? '#ffe45a' : '#fff', 0, 0, r * .19, r * .19); g.restore();
}
window.HuntCenario = {C, montar, animar, centro, ambiente, hora, fase, ceu, iluminar, ACESO, treinador, ciclista, pokebola, cor: t => B[t].c};
})();
