/* Tela do simulador de PvP. Os cálculos ficam em motor.js; aqui é só o que aparece e os toques. */
(function () {
'use strict';
const M = window.PvPMotor, FX = window.PvPEfeitos, CH = 'pv-times-1', CF = 'pv-formacoes-1';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const nf = (v, d) => Number(v).toLocaleString('pt-BR', {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0});
// cores das dez faixas de nota, tiradas da tabela do jogo
const CORN = ['#b0b5bc','#c94444','#f08830','#3a9a5c','#8ee4a8','#42ff9a','#c8b4ff','#d896ff','#ffb8dc','#ff7ec8'], CORP = ['#978087','#5fc264','#23a0f0','#b45cf5','#f5b52a'];
const ST = ['HP','ATK','DEF','SP.ATK','SP.DEF','SPD'], ALC = ['','Corpo a corpo','2 casas','3 casas','4 casas'], LADO = ['Seu time','Adversário'];
const EFX = {queima:['#ea6a2a','M8 1c1 3 5 4 5 8a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 2 2 0-3 0-4 1-6z','Burn'],veneno:['#9447a5','M8 1c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z','Poison'],semente:['#55a63f','M2 14C2 6 7 2 14 2c0 7-4 12-10 11z','Leech Seed'],gelo:['#5cc3d0','M7 1h2v5l4-3 1 2-4 3 4 3-1 2-4-3v5H7v-5l-4 3-1-2 4-3-4-3 1-2 4 3z','Freeze'],raio:['#c99a00','M9 1 3 9h4l-1 6 7-9H9z','Paralyze'],confuso:['#ee4f86','M8 2a6 6 0 1 1-6 6h2a4 4 0 1 0 4-4 2 2 0 1 0 0 4v2a4 4 0 1 1 0-8z','Confusion'],medo:['#64519b','M8 1a6 6 0 0 0-6 6v8l2-2 2 2 2-2 2 2 2-2 2 2V7a6 6 0 0 0-6-6zM5 6h2v2H5zm4 0h2v2H9z','Fear'],quebra:['#b3371f','M3 2h4l-1 4 4 1-3 7-4-5zM9 2h4l-1 9-1-5-3-1z','Rock Smash'],cava:['#a08a56','M2 13c0-5 3-8 6-8s6 3 6 8zM7 1h2v3H7z','Dig']};
let DEX, E, por, comMega, el, T = [[], []], F = [], sel = null, fita = null, ctx, C = 50, modo = 'editar', vel = 1, semente = Date.now() & 0xffffff, aba = 0, placar = null, reduz = matchMedia('(prefers-reduced-motion:reduce)');
/* Os golpes fazem parte da luta: aparecem mesmo com as animações do Windows desligadas (reduz), que só tira o tremor e a cena de tela cheia do Z-Move.
   Quem não quer efeitos desliga no botão das Automações da hunt; aí o golpe vira só um traço. */
let comEfeitos = true;
const lerEfeitos = () => { try { comEfeitos = localStorage.getItem('ps-hunt-efeitos') !== 'nao'; } catch { comEfeitos = true; } };
const $ = s => el.querySelector(s), esp = p => por[p.n], cor = t => DEX.tipos[t][1];
const corNota = n => n == null ? '#ffb53d' : CORN[M.faixa(n)];
const vazio = () => [null, null, null, null, null];

/* ---------- Times: guardar, conferir e copiar ---------- */
const num = (v, a, b, d, dec) => { v = Number(v); if (!Number.isFinite(v)) v = d; v = Math.min(b, Math.max(a, v)); return dec ? Math.round(v * 1000) / 1000 : Math.round(v); };
// Z-Move que o inicial da hunt ganha de graça: só do tipo principal e com metade do poder
const doInicial = e => { for (let i = 0; e && i < 5; i++) { if (window.HuntMotor?.INICIAIS.includes(e.n)) return true; e = por[e.pai]; } return false; };
function limpar(p) {                    // nada entra no time sem passar por aqui
  if (!p || !por[p.n]) return null; const e = por[p.n], l = (v, a, b, d) => Array.from({length: 6}, (_, i) => num(Array.isArray(v) ? v[i] : d, a, b, d));
  const r = {n: e.n, nivel: num(p.nivel, 1, 1000000, 150), iv: l(p.iv, 1, 32, 16), ref: l(p.ref, 0, 100, 0), q: num(p.q, .8, 1.8, 1, true), pot: num(p.pot, 1, 5, 1), shiny: !!p.shiny && M.temShiny(e), z: e.tipos.includes(p.z) ? p.z : '', zFis: !!p.zFis, zIni: !!p.zIni && e.tipos.includes(p.z) && doInicial(e), casa: null};
  r.ref[5] = 0; const c = p.casa; if (Array.isArray(c) && Number.isInteger(c[0]) && Number.isInteger(c[1])) { const [x, y] = M.casaXY(0, c[0], c[1]); if (y >= M.META && M.existe(x, y)) r.casa = [c[0], c[1]]; }
  return r;
}
function limparTime(t) { const r = vazio(), u = new Set(); for (let i = 0; i < 5; i++) { const p = limpar(t && t[i]); if (!p) continue; if (p.casa && u.has('' + p.casa)) p.casa = null; if (p.casa) u.add('' + p.casa); r[i] = p; } casar(r); return r; }
function casar(t) { const u = new Set(t.filter(p => p && p.casa).map(p => '' + p.casa)); for (const p of t) if (p && !p.casa) { const v = vagas(esp(p), u); if (v) { p.casa = v; u.add('' + v); } } }
function vagas(e, u) { const f0 = [0, 0, 1, 2, 3][e.alcance]; for (const f of [f0, 1, 2, 0, 3, 4]) { const w = M.SUPOSTO.FILEIRAS[f], s = (M.LARG - w) / 2; for (const c of Array.from({length: w}, (_, i) => s + i).sort((a, b) => Math.abs(a - 3.5) - Math.abs(b - 3.5) || a - b)) if (!u.has(f + ',' + c)) return [f, c]; } return null; }
const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const salvar = () => gravar(CH, T);
const codigo = t => 'PV1|' + t.filter(Boolean).map(p => [p.n, p.nivel, p.iv.join('.'), p.ref.join('.'), Math.round(p.q * 1000), p.pot, +p.shiny, p.z || '-', +p.zFis + 2 * p.zIni, p.casa.join('.')].join(',')).join('|');
function decodificar(s) { const l = String(s).trim().slice(0, 2000).split('|'); if (l[0] !== 'PV1') return null; const t = l.slice(1, 6).map(x => { const v = x.split(','), n = a => String(a || '').split('.').map(Number); return {n: +v[0], nivel: v[1], iv: n(v[2]), ref: n(v[3]), q: v[4] / 1000, pot: v[5], shiny: v[6] === '1', z: v[7], zFis: !!(v[8] & 1), zIni: !!(v[8] & 2), casa: n(v[9])}; }); const r = limparTime(t); return r.some(Boolean) ? r : null; }
const novo = e => limpar({n: e.n, nivel: 150, iv: [16,16,16,16,16,16], q: 1, pot: 1});
// time de treino: bem criado, para a luta parecer com as de quem já investiu nos pokémons
function aleatorio() { const l = E.filter(e => e.total >= 480 && !M.lendario(e) && !e.selos.includes('MEGA')), t = []; while (t.length < 5) { const e = l[Math.random() * l.length | 0]; if (!t.some(p => p.n === e.n)) t.push({n: e.n, nivel: 300, iv: Array.from({length: 6}, () => 14 + (Math.random() * 19 | 0)), q: Math.random() < .3 ? 1.7 + Math.random() * .1 : 1.3 + Math.random() * .3, pot: sorte([2, 2, 3, 4])}); } return limparTime(t); }

/* ---------- Peças da tela ---------- */
const selo = (t, k, m) => `<span class="pv-s${m ? ' m' : ''}" style="--k:${k}">${t}</span>`;
function selos(p) {                     // cores dos selos conferidas nos prints
  const s = M.soma(p.iv), n = M.nota(esp(p), p), q = p.q, nk = n == null ? '#f5b52a' : M.COR_NOTA[M.faixa(n)];
  return selo('P' + p.pot, CORP[p.pot - 1], p.pot > 2) + selo('IV ' + s, s < 100 ? '#a89ea6' : s < 140 ? '#6cc476' : s < 170 ? '#3aa8f5' : s < 188 ? '#b45cf5' : '#f5b52a', s >= 140) + selo('Q ' + nf(q, 3), q < 1.1 ? '#a89ea6' : q < 1.3 ? '#6cc476' : q < 1.5 ? '#3aa8f5' : q < 1.6 ? '#b45cf5' : '#f5b52a', q >= 1.3) + selo(n == null ? 'GLITCH' : 'N ' + nf(n, 3), nk, n == null || n >= 5);
}
const nome = p => (p.shiny ? '✨ Shiny ' : '') + esp(p).nome;
function listas() {
  for (const l of [0, 1]) $('#pv-t' + l).innerHTML = `<h3>${LADO[l]}<small>${T[l].filter(Boolean).length} de 5</small></h3>` + T[l].map((p, i) => p ? `<button class="pv-r" data-sel="${l}.${i}" aria-pressed="${!!sel && sel[0] === l && sel[1] === i}" style="--n:${corNota(M.nota(esp(p), p))}"><span class="pv-sp">${DEX.sprite(esp(p), p.shiny)}</span><span><strong>${esc(nome(p))} <i>Nv ${nf(p.nivel)}</i></strong><span class="pv-sl">${selos(p)}</span></span></button>` : `<button class="pv-r v" data-add="${l}.${i}">+ Adicionar pokémon</button>`).join('') + `<div class="pv-l"><button class="b off" data-rnd="${l}">Aleatório</button><button class="b off" data-auto="${l}">Posicionar</button><button class="b off" data-limpa="${l}">Limpar</button></div>`;
}
function chao() {                       // píer de madeira sobre a água, como a arena do jogo, desenhado aqui
  const borda = (m, k) => { const q = [[2 - m, -k], [6 + m, -k], [6 + m, 2 - m], [8 + m, 2 - m], [8 + m, 4 + m], [7 + m, 4 + m], [7 + m, 6 - m], [8 + m, 6 - m], [8 + m, 8 + m], [6 + m, 8 + m], [6 + m, 10 + k], [2 - m, 10 + k], [2 - m, 8 + m], [-m, 8 + m], [-m, 6 - m], [1 - m, 6 - m], [1 - m, 4 + m], [-m, 4 + m], [-m, 2 - m], [2 - m, 2 - m]]; return 'M' + q.map(([x, y]) => `${(x + 2) * 40} ${(y + 1) * 40}`).join('L') + 'Z'; };
  let casas = ''; for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) if (M.existe(x, y)) casas += `<rect x="${(x + 2) * 40 + 1}" y="${(y + 1) * 40 + 1}" width="38" height="38" rx="3"/>`;
  const pilar = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-19-14 19-14 62 34q14 24-4 38q-24 4-34-12L-19 22z" fill="#2f73cf"/><path d="M19-14 62 34q14 24-4 38q-2-28-39-52z" fill="#5b9ff0"/><g fill="#cfe9ff"><circle cx="34" cy="62" r="9"/><circle cx="48" cy="68" r="10"/><circle cx="60" cy="60" r="8"/><circle cx="25" cy="50" r="6"/></g><rect x="-20" y="-15" width="40" height="38" rx="5" fill="#3f86e0" stroke="#8cc4ff" stroke-width="2"/><circle cy="4" r="13" fill="#b9c4d2"/><circle cy="2" r="12" fill="#f4f8fc"/><circle cx="-3" cy="-1" r="5" fill="#fff"/></g>`;
  const arv = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="13" rx="19" ry="7" fill="#0003"/><circle cx="-9" cy="2" r="11" fill="#1f6a2c"/><circle cx="9" cy="3" r="11" fill="#1f6a2c"/><circle cy="-7" r="13" fill="#2f8a38"/><circle cx="-4" cy="-10" r="7" fill="#5fbb4a"/><circle cx="8" cy="-2" r="5" fill="#4aa541"/></g>`;
  let janelas = ''; for (let i = 0; i < 6; i++) for (const x of [16, 449]) janelas += `<ellipse cx="${x}" cy="${44 + i * 78}" rx="6" ry="13" fill="#9fb4c2"/><ellipse cx="${x}" cy="${44 + i * 78}" rx="4" ry="10" fill="#bfe6f4"/>`;
  const tre = (y, s, c) => `<g transform="translate(240 ${y})"><ellipse cy="13" rx="14" ry="5" fill="${s}66" stroke="${s}" stroke-width="2"/><path d="M-8 13-6-1Q0-6 6-1L8 13z" fill="${c}"/><circle cy="-8" r="6.5" fill="#f1c7a3"/><path d="M-7.500-8Q-7-17 0-17T7.500-8Q0-12-7.500-8z" fill="${s}"/></g>`;
  return `<div class="pv-agua"></div><svg viewBox="0 0 480 480" aria-hidden="true"><defs><pattern id="pv-mad" width="80" height="20" patternUnits="userSpaceOnUse"><rect width="80" height="20" fill="#d9a75c"/><path d="M0 0H80M0 10H80" stroke="#b27c3a" stroke-width="1.6"/><path d="M22 0V10M62 10V20" stroke="#b27c3a" stroke-width="1.6"/><path d="M6 4H18M34 6H52M8 15H40M66 14H76" stroke="#e9c07c" stroke-width="1.4"/></pattern><radialGradient id="pv-luz"><stop offset="0" stop-color="#fff4cf" stop-opacity=".5"/><stop offset="1" stop-color="#fff4cf" stop-opacity="0"/></radialGradient><clipPath id="pv-ac"><path d="${borda(.55, 1)}"/></clipPath></defs>
<rect width="30" height="480" fill="#e6eaee"/><rect x="30" width="5" height="480" fill="#aab6c0"/><rect x="435" width="28" height="480" fill="#e6eaee"/><rect x="430" width="5" height="480" fill="#aab6c0"/><rect x="463" width="17" height="480" fill="#4d9a3c"/>${janelas}${[30, 105, 190, 262, 340, 425].map((y, i) => arv(476, y, i % 2 ? .9 : 1.1)).join('')}
<path d="${borda(.55, 1)}" transform="translate(0 9)" fill="#0b2b3f" opacity=".45"/><path d="${borda(.55, 1)}" transform="translate(0 6)" fill="#8a5726"/><path d="${borda(.55, 1)}" fill="url(#pv-mad)" stroke="#9a652c" stroke-width="2"/>
<g clip-path="url(#pv-ac)"><circle cx="240" cy="240" r="100" fill="url(#pv-luz)"/></g><path d="M156 240a84 84 0 0 1 168 0z" fill="#c23a3c"/><path d="M156 240a84 84 0 0 0 168 0z" fill="#d9d3c4"/><path d="M170 212Q196 172 240 168" stroke="#f08a7e" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="240" cy="240" r="84" fill="none" stroke="#4b4640" stroke-width="9"/><path d="M156 240H212M268 240H324" stroke="#4b4640" stroke-width="9"/><circle cx="240" cy="240" r="25" fill="#e9e4d6" stroke="#4b4640" stroke-width="9"/>
<path d="${borda(-.1, .75)}" fill="none" stroke="#fbf8ee" stroke-width="6" stroke-linejoin="round"/><path d="M164 78H316M164 402H316" stroke="#fbf8ee" stroke-width="5"/><g class="pv-gr" fill="#fff" fill-opacity=".09" stroke="#fff" stroke-opacity=".34">${casas}</g>
${pilar(112, 52)}${pilar(368, 52)}${pilar(112, 368)}${pilar(368, 368)}${tre(18, '#ff6b5e', '#2b2230')}${tre(462, '#4aa8ff', '#dfe8f4')}</svg>`;
}
const unid = (id, p, x, y) => { const e = esp(p); return `<div class="pv-u${p.shiny ? ' y' : ''}" data-u="${id}" style="--x:${x};--y:${y};--s:var(--${id < 5 ? 'a' : 'b'})"><span class="pv-h"><i></i></span><span class="pv-e"></span><span class="bx">${DEX.sprite(e, p.shiny)}</span></div>`; };
function arena() {                      // tabuleiro em modo de montagem
  let h = ''; for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) if (M.existe(x, y)) { const l = y < 5 ? 1 : 0, [f, c] = l ? [4 - y, 7 - x] : [y - 5, x], p = T[l].find(p => p && p.casa[0] === f && p.casa[1] === c); h += `<button class="pv-c" data-c="${l}.${f}.${c}" style="--x:${x};--y:${y}" aria-label="${LADO[l]}, fileira ${f + 1}, coluna ${c + 1}${p ? ', ' + esc(nome(p)) : ', vazia'}"></button>`; }
  $('#pv-cs').innerHTML = h;
  $('#pv-us').innerHTML = T.flatMap((t, l) => t.map((p, i) => { if (!p) return ''; const [x, y] = M.casaXY(l, ...p.casa); return unid(l * 5 + i, p, x, y); })).join('');
  marcar();
}
function marcar() {
  el.querySelectorAll('.pv-u.sel').forEach(u => u.classList.remove('sel')); el.querySelectorAll('.pv-c.r').forEach(c => c.classList.remove('r')); if (!sel || modo !== 'editar') return;
  const p = T[sel[0]][sel[1]]; if (!p) return; $(`[data-u="${sel[0] * 5 + sel[1]}"]`)?.classList.add('sel');
  const [x, y] = M.casaXY(sel[0], ...p.casa), a = esp(p).alcance; el.querySelectorAll('.pv-c').forEach(c => { const cx = +c.style.getPropertyValue('--x'), cy = +c.style.getPropertyValue('--y'); if (Math.max(Math.abs(cx - x), Math.abs(cy - y)) <= a) c.classList.add('r'); });
}

/* ---------- Ficha para montar o pokémon ---------- */
function ficha() {
  const d = $('#pv-d'); if (modo !== 'editar') return luta();
  const p = sel && T[sel[0]][sel[1]]; if (!p) { sel = null; return analise(); }
  const e = esp(p), leg = M.lendario(e);
  d.innerHTML = `<section class="pv-cx" id="pv-fi" style="${DEX.cor(e)}"><div class="pv-id"><div class="pv-pd">${DEX.sprite(e, p.shiny)}</div><div class="pv-no"><strong>${esc(nome(p))}</strong><div class="tg" style="margin:0;justify-content:start">${e.tipos.map(DEX.etiqueta).join('')}</div><div id="pv-nn"></div></div></div>
<div class="pv-l"><button class="b off" data-troca>Trocar espécie</button><button class="b off" data-tira>Tirar</button><span class="x"></span><button class="b off" data-fecha>Ver análise</button></div>
<div class="pv-2"><label class="pv-f">Nível<input id="pv-nv" type="number" inputmode="numeric" min="1" max="1000000" value="${p.nivel}"></label><div class="pv-f">Brilho<label class="pv-sh"><input id="pv-y" type="checkbox"${p.shiny ? ' checked' : ''}${M.temShiny(e) ? '' : ' disabled'}>${M.temShiny(e) ? 'Shiny, ×3' : 'Sem forma shiny'}</label></div></div>
<div class="pv-f">Potência<div class="pv-po">${M.POT.map((v, i) => `<button data-pot="${i + 1}" aria-pressed="${p.pot === i + 1}" style="--k:${CORP[i]}">P${i + 1}<small>${i ? '+' + Math.round((v - 1) * 100) + '%' : 'base'}</small></button>`).join('')}</div></div>
<div class="pv-f"><span class="pv-l"><label for="pv-q">Qualidade</label><span class="x"></span><span id="pv-ql"></span></span><div style="display:grid;grid-template-columns:1fr 88px;gap:9px;align-items:center"><input id="pv-q" type="range" min="0.8" max="1.8" step="0.001" value="${p.q}"><input id="pv-qn" type="number" inputmode="decimal" min="0.8" max="1.8" step="0.001" value="${p.q}" aria-label="Qualidade em número"></div></div>
<div class="pv-iv"><span class="c"></span><span class="c">IV, de 1 a 32</span><span class="c"></span><span class="c">Refino +</span><span class="c">Na luta</span>${ST.map((s, i) => `<label for="pv-i${i}">${s}</label><input type="range" min="1" max="32" data-ir="${i}" value="${p.iv[i]}" aria-label="IV de ${s}"><input id="pv-i${i}" type="number" inputmode="numeric" min="1" max="32" data-iv="${i}" value="${p.iv[i]}">${i < 5 ? `<input type="number" inputmode="numeric" min="0" max="100" data-ref="${i}" value="${p.ref[i]}" aria-label="Refino de ${s}">` : '<span class="c">não tem</span>'}<b data-st="${i}"></b>`).join('')}</div>
<div class="pv-l"><button class="b off" data-ivs="1">IV 1</button><button class="b off" data-ivs="16">IV 16</button><button class="b off" data-ivs="32">IV 32</button><button class="b off" data-sorte>Sortear captura</button></div>
<div class="pv-2"><label class="pv-f">Z-Move<select id="pv-z"><option value="">Sem Z-Move</option>${e.tipos.map(t => `<option${p.z === t && !p.zIni ? ' selected' : ''}>${t}</option>`).join('')}${doInicial(e) ? e.tipos.map(t => `<option value="ini ${t}"${p.zIni && p.z === t ? ' selected' : ''}>${t} do inicial (metade)</option>`).join('') : ''}</select></label><label class="pv-f">Bate como<select id="pv-zf"${p.z ? '' : ' disabled'}><option value="">Especial</option><option value="1"${p.zFis ? ' selected' : ''}>Físico</option></select></label></div>
<div class="pv-kp" id="pv-kp"></div>
${DEX.batalha ? `<div class="pv-f">Raças em batalha${DEX.batalha(e)}</div>` : ''}
<p class="pv-nt">${e.passiva ? `<b>${esc(e.passiva[0])}</b>, ${esc(e.passiva[1])}: ${esc(e.passiva[2])}` : 'Esta espécie não tem passiva no PvP.'}${leg ? ' Lendários e míticos têm ×4 em todos os stats, por isso não têm nota.' : ''}</p>
<details><summary>Golpes</summary><div class="scroll"><table><thead><tr><th>Golpe</th><th>Raça</th><th>Poder</th><th>Recarga</th></tr></thead><tbody>${e.golpes.map(g => `<tr><td>${esc(g[0])}${g[1] > 1 ? ' (Nv ' + g[1] + ')' : ''}</td><td>${DEX.etiqueta(g[5])}</td><td>${g[2]} ${g[4] === 'F' ? 'Fís.' : 'Esp.'}</td><td>${nf(g[3], 1)} s</td></tr>`).join('')}</tbody></table></div></details></section>`;
  numeros();
}
function numeros() {                    // atualiza só os números, sem tirar o foco do campo
  const p = sel && T[sel[0]][sel[1]], f = $('#pv-fi'); if (!p || !f) return; const e = esp(p), n = M.nota(e, p), nv = M.nivelPvP(p.nivel), st = M.stats(e, p, nv), k = M.faixa(n);
  f.style.setProperty('--n', corNota(n));
  $('#pv-nn').innerHTML = n == null ? '<b class="pv-gl">INESTIMÁVEL</b><br><span class="f">GLITCH</span>' : `<b>${nf(n, 3)}</b> <span class="f">${M.FAIXAS[k]}</span>`;
  st.forEach((v, i) => $(`[data-st="${i}"]`).textContent = nf(v)); $('#pv-ql').innerHTML = `<b style="color:var(--ink)">${M.rotuloQ(p.q)}</b>${p.q > 1.6 && p.q < 1.7 ? ', nenhum pokémon nasce entre 1,6 e 1,7' : ''}`;
  $('#pv-kp').innerHTML = `<div>HP na arena<b>${nf(Math.floor(M.hpCombate(st[0]) * 1.5 + .5))}</b></div><div>Luta como<b>Nv ${nf(nv)}</b></div><div>Alcance${e.conferido ? '' : ' (calculado)'}<b>${ALC[e.alcance]}</b></div><div>Soma dos IVs<b>${M.soma(p.iv)} de 192</b></div><div>Soma dos stats, Nv ${nf(p.nivel)}<b>${nf(M.soma(M.stats(e, p, p.nivel)))}</b></div><div>Poder no ranking<b>⚔ ${nf(M.ranking(e, p, p.nivel))}</b></div><div>Recarga<b>−${nf(M.desconto(e, p.iv[5]), 2)}%</b></div>`;
}
function mudou(tudo) { salvar(); placar = null; listas(); if (tudo) { arena(); ficha(); } else { numeros(); const p = T[sel[0]][sel[1]], u = $(`[data-u="${sel[0] * 5 + sel[1]}"]`); u.classList.toggle('y', p.shiny); } taxa(); }

/* ---------- Análise do time ---------- */
function analise() {
  const t = T[aba].filter(Boolean), d = $('#pv-d'), tp = M.TIPOS;
  let h = `<section class="pv-cx"><div class="pv-l"><h3>Análise do time</h3><span class="x"></span>${LADO.map((n, i) => `<button class="b${aba === i ? '' : ' off'}" data-aba="${i}" aria-pressed="${aba === i}">${n}</button>`).join('')}</div>`;
  if (!t.length) h += '<p class="pv-nt">Adicione pokémons para ver as fraquezas, as coberturas de raça e o alcance do time.</p>';
  else {
    const fr = tp.map(a => { const m = t.map(p => M.mult(a, esp(p).tipos)); return [a, m.filter(x => x > 1).length, m.filter(x => x < 1).length]; }).sort((a, b) => (b[1] - b[2]) - (a[1] - a[2]));
    const ata = [...new Set(t.flatMap(p => [...esp(p).golpes.filter(g => g[1] <= p.nivel).map(g => g[5]), ...(p.z ? [p.z] : [])]))], cob = tp.map(d => [d, t.filter(p => [...esp(p).golpes.filter(g => g[1] <= p.nivel).map(g => g[5]), p.z].some(a => a && M.mult(a, [d]) > 1)).length]);
    const dica = [], furo = cob.filter(c => !c[1]).map(c => c[0]), risco = fr.filter(f => f[1] >= 3 && f[1] > f[2]).map(f => f[0]), alc = [1,2,3,4].map(k => t.filter(p => esp(p).alcance === k).length);
    if (risco.length) dica.push(`Três ou mais pokémons são fracos contra ${risco.join(', ')}.`); if (furo.length) dica.push(`Ninguém tem golpe forte contra ${furo.join(', ')}.`); else dica.push('O time tem golpe forte contra todas as raças.');
    if (!alc[0]) dica.push('Ninguém luta corpo a corpo, então os atiradores ficam sem proteção na frente.'); if (alc[0] === t.length && t.length > 1) dica.push('Todos lutam corpo a corpo e precisam andar até o inimigo.');
    if (t.some(p => (esp(p).passiva || [])[0] === 'Intimidate') && t.filter(p => esp(p).tipos.includes('DRAGON')).length > 1) dica.push('O Intimidate não liga: há mais de um pokémon DRAGON no time.'); if (t.filter(p => (esp(p).passiva || [])[0] === 'Rain Dance').length > 1) dica.push('Duas Rain Dance valem como uma.');
    h += `<ul>${dica.map(x => `<li>${x}</li>`).join('')}</ul><h3>Fraquezas</h3><p class="pv-nt">Quantos do time são fracos e quantos resistem a cada raça.</p><div class="pv-an">${fr.map(([a, f, r]) => `<div class="${f > r ? 'bad' : r > f ? 'ok' : ''}" title="${f} fracos, ${r} resistem">${DEX.etiqueta(a)}<b>${f} / ${r}</b></div>`).join('')}</div>
<h3>Coberturas</h3><p class="pv-nt">Quantos do time têm golpe forte (×2) contra cada raça.</p><div class="pv-an">${cob.map(([a, n]) => `<div class="${n ? '' : 'bad'}">${DEX.etiqueta(a)}<b>${n}</b></div>`).join('')}</div>
<h3>Alcance</h3><div class="pv-kp" style="grid-template-columns:repeat(4,1fr)">${alc.map((n, i) => `<div>${ALC[i + 1]}<b>${n}</b></div>`).join('')}</div>`;
    const ps = t.filter(p => esp(p).passiva); if (ps.length) h += `<h3>Passivas</h3><ul>${ps.map(p => `<li><b>${esc(esp(p).passiva[0])}</b>, de ${esc(esp(p).nome)}</li>`).join('')}</ul>`;
  }
  d.innerHTML = h + '</section>' + formacoes(); }
function formacoes() {
  return `<section class="pv-cx"><h3>Formações salvas</h3>${F.map((f, i) => `<div class="pv-l"><span class="x" style="font-weight:500;overflow-wrap:anywhere">${esc(f.nome)}</span><button class="b off" data-usa="${i}">Usar</button><button class="b off" data-apaga="${i}" aria-label="Apagar ${esc(f.nome)}">Apagar</button></div>`).join('') || '<p class="pv-nt">Guarde até 5 times. Eles ficam só neste navegador.</p>'}${F.length < 5 ? `<div class="pv-l"><input id="pv-fn" class="x" type="text" maxlength="30" placeholder="Nome da formação" aria-label="Nome da formação" style="width:0"><button class="b" data-guarda>Salvar ${aba ? 'adversário' : 'seu time'}</button></div>` : ''}
<div class="pv-l"><button class="b off" data-copia>Copiar código do time</button></div><div class="pv-l"><input id="pv-cd" class="x" type="text" maxlength="2000" placeholder="Cole aqui o código de um time" aria-label="Código de um time" style="width:0"><button class="b off" data-cola>Usar código</button></div><p class="pv-nt" id="pv-av" role="status"></p></section>`;
}
const aviso = s => { const a = $('#pv-av'); if (a) a.textContent = s; };

/* ---------- Escolher espécie ---------- */
let alvoP = null, L = [], mostrados = 0;
const sem = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function escolher(l, i, casa) { alvoP = [l, i, casa]; const d = $('.pv-dl'); d.showModal(); filtrar(); $('#pv-b').focus(); }
function filtrar() {
  const q = sem($('#pv-b').value.trim()), t = $('#pv-bt').value, a = +$('#pv-ba').value, g = $('#pv-bg').value;
  L = E.filter(e => (!q || sem(e.nome).includes(q) || String(e.n) === q) && (!t || e.tipos.includes(t)) && (!a || e.alcance === a) && (!g || (g === 'mega' ? e.selos.includes('MEGA') : g === 'lenda' ? M.lendario(e) : g === 'passiva' ? e.passiva : e.grupo === g)));
  if (!q) L.sort((x, y) => y.total - x.total || x.n - y.n); mostrados = 0; const G = $('.pv-gd'); G.innerHTML = L.length ? '' : '<p style="grid-column:1/-1">Nenhuma espécie com esses filtros. Tente tirar um deles.</p>'; G.scrollTop = 0; mais();
}
function mais() { $('.pv-gd').insertAdjacentHTML('beforeend', L.slice(mostrados, mostrados += 60).map(e => `<button class="pv-ca" data-n="${e.n}" style="${DEX.cor(e)}"><i>${DEX.sprite(e)}</i><strong>${esc(e.nome)}</strong>${e.tipos.map(DEX.etiqueta).join('')}<small>BST ${e.total}, ${ALC[e.alcance].toLowerCase()}</small></button>`).join('')); }

/* ---------- Luta na tela ---------- */
let R = null, cena = [], ci = 0, tv = 0, ultimo = 0, quadro = 0, rodando = false, marcas = {}, voo = [], hp = {}, vivo = [0, 0], linhas = [];
const lutadores = l => T[l].filter(Boolean).map(p => ({e: esp(p), nivel: p.nivel, iv: p.iv, ref: p.ref, q: p.q, pot: p.pot, shiny: p.shiny, z: p.z, zFis: p.zFis, zIni: p.zIni, casa: p.casa}));
const mapaId = () => T.flatMap((t, l) => t.map((p, i) => p && [l, i])).filter(Boolean);
function lutar(nova) {
  if (!T[0].some(Boolean) || !T[1].some(Boolean)) return; if (nova) semente = (semente * 48271 + 11) % 2147483647;
  R = fitaDe?.gira ? virar(M.lutar(lutadores(1), lutadores(0), {semente, log: true, comMega})) : M.lutar(lutadores(0), lutadores(1), {semente, log: true, comMega}); const id = {}; let k = [0, 0]; for (const [l, i] of mapaId()) id[l * 5 + k[l]++] = l * 5 + i; R.id = id;
  // o golpe leva 180 ms para chegar na tela; o resultado já está calculado
  cena = R.log.map((o, i) => ({...o, i, t: o.t + (o.k === 'dano' && o.g || o.k === 'cai' ? 180 : 0)})).sort((a, b) => a.t - b.t || a.i - b.i);
  lerEfeitos(); modo = 'luta'; sel = null; ci = 0; tv = -700; FX.limpar(); marcas = {}; voo = []; linhas = []; linhasR = []; $('.pv-fim')?.remove(); arena(); el.classList.remove('pv-ed'); el.classList.add('lut');
  hp = {}; vivo = [0, 0]; for (const u of R.ini) { hp[u.id] = u.max; vivo[u.lado]++; } listas(); botoes(); luta(); tocar(true);
}
/* Luta contra outro jogador, reassistida: os dois times e a semente vêm do servidor, e aqui não se edita nada. fitaDe guarda o simulador para voltar depois.
   gira: a pessoa era o outro lado da luta; o tabuleiro vira para ela sempre ficar embaixo, sem mudar a conta. */
let fitaDe = null;
function virar(r) {
  const id = i => i < 0 ? i : i < 5 ? i + 5 : i - 5, vira = o => ({...o, ...('a' in o && {a: id(o.a)}), ...('d' in o && {d: id(o.d)}), ...('x' in o && {x: M.LARG - 1 - o.x, y: M.ALT - 1 - o.y})}), u = o => ({...vira(o), id: id(o.id), lado: 1 - o.lado});
  return {...r, vence: r.vence < 0 ? -1 : 1 - r.vence, vivos: [r.vivos[1], r.vivos[0]], ini: r.ini.map(u), log: r.log.map(vira), res: r.res.map(u)};
}
/* times: listas de PvPMotor.daConta, a da pessoa primeiro. Devolve false se este navegador não chegou ao mesmo resultado do servidor */
function verFita({times, nomes, semente: s, gira, vence, ms, nota}) {
  if (!fitaDe) fitaDe = {T, semente, lado: [...LADO]}; fitaDe.gira = gira; fitaDe.nota = nota; T = times.map(t => { const r = vazio(); t.forEach((p, i) => { r[i] = {...p, n: p.e.n}; }); return r; }); LADO[0] = esc(nomes[0]); LADO[1] = esc(nomes[1]); semente = s; vel = Math.max(1, vel);
  el.classList.add('pv-so'); medir(); lutar(false); if (R.vence === vence && R.t === ms) return true; sairFita(); return false;
}
function sairFita() { if (!fitaDe) return; const f = fitaDe; fitaDe = null; T = f.T; semente = f.semente; [LADO[0], LADO[1]] = f.lado; el.classList.remove('pv-so'); editar(); }
function tocar(v) { rodando = v; botoes(); cancelAnimationFrame(quadro); if (v) { ultimo = performance.now(); quadro = requestAnimationFrame(passo); } }
const un = id => $(`[data-u="${R.id[id]}"]`), quem = id => { const g = R.id[id]; return T[g / 5 | 0][g % 5]; };
const centro = u => [(+u.style.getPropertyValue('--x') + 2.5) * C, (+u.style.getPropertyValue('--y') + 1.5) * C];
function passo(agora) {
  const dt = Math.min(60, agora - ultimo); ultimo = agora; tv += dt * vel; let novo = false;
  while (ci < cena.length && cena[ci].t <= tv) { evento(cena[ci++]); novo = true; }
  if (novo) placarTela(); desenhar(dt);
  if (ci >= cena.length && FX.vazio() && !voo.length && tv > R.t + 500) { rodando = false; fim(); return; }
  if (rodando) quadro = requestAnimationFrame(passo);
}
function diz(s) { linhas.push(s); if (linhas.length > 400) linhas.shift(); const g = $('.pv-lg'); if (g) { const b = g.scrollHeight - g.scrollTop - g.clientHeight < 40; g.insertAdjacentHTML('beforeend', `<div>${s}</div>`); if (g.children.length > 400) g.firstChild.remove(); if (b) g.scrollTop = g.scrollHeight; } }
const nm = id => `<span class="${id < 5 ? 'A' : 'B'}">${esc(nome(quem(id)))}</span>`;
const hpMin = id => R.ini.find(u => u.id === id).max * .05; // só cura grande ganha efeito; a da semente vem todo segundo
function evento(o) {
  const d = un(o.d), a = o.a >= 0 ? un(o.a) : null;
  if (o.k === 'move') { d.style.setProperty('--d', o.dur / vel + 'ms'); d.style.setProperty('--x', o.x); d.style.setProperty('--y', o.y); }
  else if (o.k === 'golpe') {
    const [x, y] = centro(a), [X, Y] = centro(d), n = Math.hypot(X - x, Y - y) || 1; a.style.setProperty('--dx', (X - x) / n * 12 + 'px'); a.style.setProperty('--dy', (Y - y) / n * 12 + 'px'); a.classList.remove('at'); void a.offsetWidth; a.classList.add('at');
    ataque(o, x, y, X, Y); if (o.poder >= 600) rotulo(o.a, x, y, o.g, o.z ? '#ffe27a' : '#fff', o.z);
    if (o.falha) { texto(x, y - C * .3, 'Falhou', '#ffe27a', 15, 900); diz(`${nm(o.a)} usou ${esc(o.g)}, mas falhou pelo Paralyze`); } if (o.desvia) { texto(X, Y - C * .3, 'Desviou', '#e2c98a', 15, 900); diz(`${nm(o.d)} desviou de ${esc(o.g)} com o Dig`); } if (o.conf) diz(`${nm(o.a)} está confuso e errou o alvo`);
  } else if (o.k === 'dano') {
    hp[o.d] = o.hp; const f = o.hp / R.ini.find(u => u.id === o.d).max, b = d.querySelector('.pv-h i'); b.style.transform = `scaleX(${f})`; b.style.setProperty('--hp', f > .5 ? '#5fd36b' : f > .22 ? '#f3c744' : '#f0564a'); d.classList.remove('hi'); void d.offsetWidth; d.classList.add('hi');
    const [x, y] = centro(d), forte = o.ef > 1, fraco = o.ef < 1; texto(x + (Math.random() - .5) * C * .9, y - C * (.1 + Math.random() * .35), nf(o.v), o.g ? (forte ? '#ffd23f' : fraco ? '#b9c0cf' : '#fff') : cor(o.tipo), o.g ? (forte ? 20 : 16) : 14, 800);
    if (o.g) { diz(`${nm(o.a)} usou <b>${esc(o.g)}</b> em ${nm(o.d)}: ${nf(o.v)}${forte ? ', super eficaz' : fraco ? ', pouco eficaz' : ''}`); } else if (!EFX[o.p]) { if (comEfeitos && o.p !== 'Rocky Helmet') FX.toque(o.tipo, ...centro(d)); diz(`${esc(o.p)} de ${nm(o.a)}: ${nf(o.v)} em ${nm(o.d)}`); }
  } else if (o.k === 'cura') { hp[o.d] = o.hp; const b = d.querySelector('.pv-h i'); b.style.transform = `scaleX(${o.hp / R.ini.find(u => u.id === o.d).max})`; const [x, y] = centro(d); texto(x, y - C * .4, '+' + nf(o.v), '#7dff8a', 14, 800); if (comEfeitos && o.v > hpMin(o.d)) FX.cura(x, y); }
  else if (o.k === 'cai') { d.classList.add('mo'); vivo[o.d < 5 ? 0 : 1]--; diz(`${nm(o.d)} caiu`); const [x, y] = centro(d); delete marcas[o.d]; if (comEfeitos) FX.queda(x, y); }
  else if (o.k === 'passiva') { const [x, y] = centro(a); rotulo(o.a, x, y, o.p, '#ffd98a'); if (comEfeitos) FX.aura(PTIPO[o.p], x, y); diz(`${nm(o.a)} ativou <b>${esc(o.p)}</b>${o.d !== o.a ? ' em ' + nm(o.d) : ''}`); }
  else if (o.k === 'efeito') { (marcas[o.d] ??= new Set()).add(o.ef); const c = d.querySelector('.pv-e'); c.querySelector(`[data-e="${o.ef}"]`)?.remove(); const e = EFX[o.ef]; c.insertAdjacentHTML('beforeend', `<span data-e="${o.ef}" title="${e[2]}" style="--k:${e[0]}"><svg viewBox="0 0 16 16"><path d="${e[1]}"/></svg></span>`); }
  else if (o.k === 'fim') { marcas[o.d]?.delete(o.ef); d.querySelector(`[data-e="${o.ef}"]`)?.remove(); }
}
function placarTela() {
  const p = $('.pv-pl'); if (!p) return; const s = l => { const q = R.ini.filter(u => u.lado === l); return Math.round(100 * M.soma(q.map(u => hp[u.id])) / M.soma(q.map(u => u.max))); };
  p.innerHTML = `<span style="color:var(--a)">${LADO[0]}<br><span style="color:var(--ink);font-weight:400;font-size:14px">${s(0)}% do HP</span></span><b>${vivo[0]} × ${vivo[1]}</b><span style="color:var(--b)">${LADO[1]}<br><span style="color:var(--ink);font-weight:400;font-size:14px">${s(1)}% do HP</span></span>`;
}
function fim() {
  botoes(); const v = R.vence; $('.pv-fim')?.remove(); $('.pv-ar').insertAdjacentHTML('beforeend', `<div class="pv-fim" role="status" style="--s:var(--${v < 0 ? 'gold' : v ? 'b' : 'a'})">${v < 0 ? 'Empate' : v ? fitaDe ? LADO[1] + ' venceu' : 'O adversário venceu' : fitaDe ? 'Você venceu' : 'Seu time venceu'}<small>${R.vivos[0]} × ${R.vivos[1]} em ${nf(R.t / 1000, 1)} s${R.tempo ? ', decidido no tempo' : ''}</small>${fitaDe?.nota ? `<small>${esc(fitaDe.nota)}</small>` : ''}</div>`); luta(true);
}
function luta(acabou) {
  $('#pv-d').innerHTML = `<section class="pv-cx">${acabou ? `<h3>Resumo da luta</h3><div class="scroll"><table><thead><tr><th>Pokémon</th><th>Dano</th><th>Recebido</th><th>Cura</th><th>Abates</th></tr></thead><tbody>${R.res.slice().sort((a, b) => a.lado - b.lado || b.dano - a.dano).map(u => `<tr><td>${nm(u.id).replace('class="A"', 'style="color:var(--a)"').replace('class="B"', 'style="color:var(--b)"')}</td><td>${nf(u.dano)}</td><td>${nf(u.recebido)}</td><td>${nf(u.cura)}</td><td>${u.abates}</td></tr>`).join('')}</tbody></table></div>` : ''}<h3>Golpe a golpe</h3><div class="pv-lg" tabindex="0" aria-label="Golpe a golpe">${linhas.map(s => `<div>${s}</div>`).join('')}</div></section>`;
  const g = $('.pv-lg'); g.scrollTop = g.scrollHeight;
}
function editar() { tocar(false); modo = 'editar'; FX.limpar(); voo = []; ctx.clearRect(0, 0, C * 12, C * 12); $('.pv-fim')?.remove(); el.classList.add('pv-ed'); el.classList.remove('lut'); $('.pv-ar').style.transform = ''; arena(); listas(); ficha(); botoes(); }
function botoes() {
  const pode = T[0].some(Boolean) && T[1].some(Boolean), b = $('#pv-bt0'); let h;
  if (modo === 'editar') h = `<button class="b pv-go" data-luta${pode ? '' : ' disabled'}>Lutar</button><button class="b off" data-cem${pode ? '' : ' disabled'}>Simular 100 lutas</button>`;
  else h = (rodando || ci < cena.length ? `<button class="b" data-pausa>${rodando ? 'Pausar' : 'Continuar'}</button><button class="b off" data-pula>Ir ao resultado</button>` : fitaDe ? '<button class="b" data-rever>Rever</button>' : `<button class="b pv-go" data-luta>Lutar de novo</button><button class="b off" data-rever>Rever</button>`) + (fitaDe ? '' : `<button class="b off" data-edit>Editar times</button>`);
  b.innerHTML = h + `<span class="x"></span><span class="pv-l" role="group" aria-label="Velocidade">${[.25, .5, 1, 2].map(v => `<button class="b${v === vel ? '' : ' off'}" data-vel="${v}" aria-pressed="${v === vel}" style="padding:0 9px">${nf(v, v < 1 ? (v === .25 ? 2 : 1) : 0)}×</button>`).join('')}</span>`;
  const p = $('.pv-pl'); if (modo === 'editar') p.innerHTML = '';
}
function taxa() { const e = $('#pv-tx'); if (e) e.innerHTML = placar || (T[0].some(Boolean) && T[1].some(Boolean) ? 'Arraste os pokémons para mudar de casa. As casas claras mostram o alcance de quem está selecionado.' : 'Coloque ao menos um pokémon de cada lado para lutar.'); }
function cem() {                        // em pedaços, para a página não travar
  const a = lutadores(0), b = lutadores(1), v = [0, 0, 0], t = []; let i = 0; const alvo = placar = {}; $('[data-cem]').disabled = true;
  (function parte() { if (placar !== alvo) { botoes(); return; } const f = performance.now() + 25; while (i < 100 && performance.now() < f) { const r = M.lutar(a, b, {semente: 9176 * ++i + 3, comMega}); v[r.vence < 0 ? 2 : r.vence]++; t.push(r.t); }
    if (i < 100) { $('#pv-tx').textContent = `Simulando ${i} de 100 lutas`; setTimeout(parte); } else { t.sort((x, y) => x - y); placar = `Em 100 lutas, seu time venceu <b>${v[0]}</b> e o adversário venceu <b>${v[1]}</b>${v[2] ? `, com ${v[2]} empates` : ''}. Duração mais comum: ${nf(t[50] / 1000, 1)} s.`; taxa(); botoes(); } })();
}

/* ---------- Textos da luta e quadro da animação (os efeitos ficam em efeitos.js) ---------- */
const PTIPO = {'Rocky Helmet':'ROCK','Rain Dance':'WATER','Swarm':'BUG','Intimidate':'DRAGON','Iron Defense':'STEEL','Burn':'FIRE','Poison':'POISON','Freeze':'ICE','Paralyze':'ELECTRIC','Leech Seed':'GRASS','Dig':'GROUND','Confusion':'PSYCHIC','Fear':'GHOST','Rock Smash':'FIGHTING','Whirlwind':'FLYING','Assurance':'DARK','Charm':'FAIRY','Recover':'NORMAL'};
const sorte = l => l[Math.random() * l.length | 0];
const texto = (x, y, s, c, tam, vida) => { if (voo.length > 40) voo.shift(); voo.push({x, y, s, c, tam: Math.max(12, tam * C / 52), t: 0, vida}); };
// um nome por pokémon de cada vez; o adversário mostra acima e o seu time abaixo, para não embolar
function rotulo(id, x, y, s, c, z) { voo = voo.filter(o => o.id !== id); voo.push({id, fixo: 1, x, y: y + (id < 5 ? C * .68 : -C * .56), s, c, tam: Math.max(12, (z ? 19 : 12.5) * C / 54), t: 0, vida: z ? 1300 : 800}); }
function ataque(o, x, y, X, Y) {
  if (!comEfeitos) { linhasR.push({x, y, X, Y, c: cor(o.tipo), w: o.poder >= 600 ? 6 : 3, t: 0}); return; }
  FX.golpe(o.tipo, x, y, X, Y, reduz.matches ? Math.min(o.poder, 1799) : o.z ? 1800 : o.poder, o.fis);
}
let linhasR = [];
function desenhar(dt) {
  const g = ctx, L = C * 12; g.clearRect(0, 0, L, L); const v = dt * vel;
  if (comEfeitos) for (const [k, l] of Object.entries(marcas)) for (const ef of l) { const u = un(+k); if (u && !u.classList.contains('mo')) FX.marca(ef, ...centro(u), tv); }
  const treme = FX.quadro(v, L, L); for (const o of linhasR) { o.t += v; g.strokeStyle = o.c; g.lineWidth = o.w; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.X, o.Y); g.stroke(); } linhasR = linhasR.filter(o => o.t < 220);
  g.textAlign = 'center'; g.lineJoin = 'round';
  for (const o of voo) { o.t += dt * Math.min(1, vel * 1.5); const k = o.t / o.vida; if (k >= 1) continue; g.globalAlpha = k > .7 ? (1 - k) / .3 : 1; const pulo = o.fixo ? 1 : k < .12 ? 1.5 - k * 4 : 1; g.font = `700 ${o.tam * pulo}px Rubik,system-ui,sans-serif`; const y = Math.min(L - 4, Math.max(o.tam, o.y - (o.fixo ? 0 : 22 * k))), w = g.measureText(o.s).width / 2 + 3, x = Math.min(L - w, Math.max(w, o.x)); g.lineWidth = 4; g.strokeStyle = '#170b12'; g.strokeText(o.s, x, y); g.fillStyle = o.c; g.fillText(o.s, x, y); }
  g.globalAlpha = 1; voo = voo.filter(o => o.t < o.vida); const A = $('.pv-ar'); A.style.transform = treme > .4 && !reduz.matches ? `translate(${(Math.random() - .5) * treme}px,${(Math.random() - .5) * treme}px)` : '';
}

/* ---------- Montar a tela ---------- */
function medir() { const p = $('.pv-pal').parentElement, e = getComputedStyle(p), w = p.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight) - 8, jan = el.closest('.jc'), alt = Math.max(300, jan && jan.clientHeight ? jan.clientHeight - 168 : innerHeight - 262); C = Math.max(24, Math.min(68, Math.floor(Math.min(w, alt) / 12))); const a = $('.pv-ar'); a.style.setProperty('--c', C + 'px'); a.style.setProperty('--e', C / 58); const c = $('canvas'), d = Math.min(1.5, devicePixelRatio || 1); c.width = C * 12 * d; c.height = C * 12 * d; ctx = c.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); FX.preparar(ctx, C); }
function selecionar(l, i) { sel = [l, i]; aba = l; listas(); marcar(); ficha(); if (innerWidth < 760) $('#pv-d').scrollIntoView({block: 'start', behavior: reduz.matches ? 'auto' : 'smooth'}); }
function porNaCasa(l, i, f, c) { const p = T[l][i], o = T[l].find(q => q && q !== p && q.casa[0] === f && q.casa[1] === c); if (o) o.casa = p.casa; p.casa = [f, c]; }
function tirar(l, i) { T[l][i] = null; if (sel && sel[0] === l && sel[1] === i) sel = null; mudou(true); botoes(); }
function clique(ev) {
  const b = ev.target.closest('button'); if (!b || arrastou) return; const D = b.dataset; if (fitaDe && !['pausa', 'pula', 'rever', 'vel'].some(k => k in D)) return; const par = s => s.split('.').map(Number);
  if (D.sel) { if (modo !== 'editar') editar(); selecionar(...par(D.sel)); }
  else if (D.add) { if (modo !== 'editar') editar(); escolher(...par(D.add)); }
  else if (D.c && modo === 'editar') { const [l, f, c] = par(D.c), i = T[l].findIndex(p => p && p.casa[0] === f && p.casa[1] === c);
    if (sel && sel[0] === l && T[l][sel[1]]) { if (i === sel[1]) return; porNaCasa(l, sel[1], f, c); mudou(true); $(`[data-c="${D.c}"]`).focus({preventScroll: true}); } else if (i >= 0) selecionar(l, i); else { const v = T[l].indexOf(null); if (v >= 0) escolher(l, v, [f, c]); } }
  else if (D.rnd) { const l = +D.rnd; if (modo !== 'editar') editar(); T[l] = aleatorio(); if (sel && sel[0] === l) sel = null; aba = l; mudou(true); botoes(); }
  else if (D.auto) { const l = +D.auto; if (modo !== 'editar') editar(); const pos = M.autoPosicao(T[l].map(p => p && esp(p))); T[l].forEach((p, i) => { if (p) p.casa = pos[i]; }); mudou(true); }
  else if (D.limpa) { const l = +D.limpa; if (modo !== 'editar') editar(); T[l] = vazio(); if (sel && sel[0] === l) sel = null; mudou(true); botoes(); }
  else if (D.n) { const [l, i, casa] = alvoP, v = T[l][i], e = por[+D.n]; T[l][i] = v ? limpar({...v, n: e.n}) : limpar({...novo(e), casa}); casar(T[l]); $('.pv-dl').close(); sel = [l, i]; aba = l; mudou(true); botoes(); if (innerWidth < 760) $('#pv-d').scrollIntoView(); }
  else if ('fechar' in D) $('.pv-dl').close(); else if ('luta' in D) lutar(true); else if ('rever' in D) lutar(false); else if ('edit' in D) editar(); else if ('cem' in D) cem();
  else if ('pausa' in D) tocar(!rodando); else if (D.vel) { vel = +D.vel; botoes(); } else if ('pula' in D) { tocar(false); while (ci < cena.length) evento(cena[ci++]); FX.limpar(); voo = []; ctx.clearRect(0, 0, C * 12, C * 12); $('.pv-ar').style.transform = ''; placarTela(); fim(); }
  else if (D.aba) { aba = +D.aba; analise(); } else if ('fecha' in D) { sel = null; listas(); marcar(); analise(); }
  else if ('guarda' in D) { if (!T[aba].some(Boolean)) return aviso('Este time está vazio. Adicione um pokémon antes de salvar.'); F.push({nome: ($('#pv-fn').value.trim() || 'Formação ' + (F.length + 1)).slice(0, 30), t: JSON.parse(JSON.stringify(T[aba]))}); const ok = gravar(CF, F); analise(); aviso(ok ? 'Formação salva neste navegador.' : 'Este navegador não deixa guardar dados. Use "Copiar código do time" para não perder.'); }
  else if (D.usa) { T[aba] = limparTime(F[+D.usa].t); mudou(true); botoes(); } else if (D.apaga) { F.splice(+D.apaga, 1); gravar(CF, F); analise(); }
  else if ('copia' in D) { if (!T[aba].some(Boolean)) return aviso('Este time está vazio.'); const c = codigo(T[aba]), falha = () => { $('#pv-cd').value = c; $('#pv-cd').select(); aviso('Não consegui copiar sozinho. O código está no campo: copie com Ctrl+C.'); }; try { navigator.clipboard.writeText(c).then(() => aviso('Código copiado. Quem colar aqui monta o mesmo time.'), falha); } catch { falha(); } }
  else if ('cola' in D) { const t = decodificar($('#pv-cd').value); if (!t) return aviso('Este código não é de um time. Ele precisa começar com PV1.'); T[aba] = t; mudou(true); botoes(); aviso('Time montado a partir do código.'); }
  else if (sel) { const p = T[sel[0]][sel[1]]; if (!p) return;
    if ('troca' in D) escolher(...sel); else if ('tira' in D) tirar(...sel); else if (D.pot) { p.pot = +D.pot; el.querySelectorAll('[data-pot]').forEach(x => x.setAttribute('aria-pressed', x === b)); mudou(); }
    else if (D.ivs) { p.iv = Array(6).fill(+D.ivs); mudou(); ficha(); } else if ('sorte' in D) { const s = M.sortear(esp(p)); p.iv = s.iv; p.q = s.q; p.pot = s.pot; mudou(); ficha(); } }
}
function digitou(ev) {
  const i = ev.target; if (/^pv-b/.test(i.id)) return filtrar(); if (!sel || !i.closest('#pv-fi')) return; const p = T[sel[0]][sel[1]], D = i.dataset; if (i.value === '' && i.type === 'number') return;
  if (D.iv || D.ir) { const k = +(D.iv || D.ir); p.iv[k] = num(i.value, 1, 32, 16); const o = $(D.iv ? `[data-ir="${k}"]` : `[data-iv="${k}"]`); o.value = p.iv[k]; }
  else if (D.ref) p.ref[+D.ref] = num(i.value, 0, 100, 0); else if (i.id === 'pv-nv') p.nivel = num(i.value, 1, 1000000, 150); else if (i.id === 'pv-q' || i.id === 'pv-qn') { p.q = num(i.value, .8, 1.8, 1, true); $(i.id === 'pv-q' ? '#pv-qn' : '#pv-q').value = p.q; }
  else if (i.id === 'pv-y') { p.shiny = i.checked; mudou(true); $('#pv-y').focus({preventScroll: true}); return; } else if (i.id === 'pv-z') { p.zIni = i.value.startsWith('ini '); p.z = i.value.replace('ini ', ''); $('#pv-zf').disabled = !p.z; } else if (i.id === 'pv-zf') p.zFis = !!i.value; else return;
  mudou();
}
function acerta(ev) { const i = ev.target, p = sel && T[sel[0]][sel[1]]; if (!p || i.type !== 'number' || !i.closest('#pv-fi')) return; const D = i.dataset; i.value = D.iv ? p.iv[+D.iv] : D.ref ? p.ref[+D.ref] : i.id === 'pv-nv' ? p.nivel : p.q; }
let arrastou = false, arr = null;
function pega(ev) { arrastou = false; const u = ev.target.closest('.pv-u'); if (!u || modo !== 'editar' || ev.button) return; const g = +u.dataset.u; arr = {l: g / 5 | 0, i: g % 5, x: ev.clientX, y: ev.clientY, u}; u.setPointerCapture(ev.pointerId); }
function move(ev) { if (!arr) return; if (!arr.g) { if (Math.hypot(ev.clientX - arr.x, ev.clientY - arr.y) < 6) return; const p = T[arr.l][arr.i]; arr.g = document.createElement('div'); arr.g.className = 'pv-gh'; arr.g.innerHTML = DEX.sprite(esp(p), p.shiny); el.append(arr.g); arr.u.style.opacity = .3; } arr.g.style.left = ev.clientX + 'px'; arr.g.style.top = ev.clientY + 'px'; el.querySelector('.pv-c.o')?.classList.remove('o'); casaEm(ev)?.classList.add('o'); }
const casaEm = ev => { const r = $('.pv-ar').getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / C) - 2, y = Math.floor((ev.clientY - r.top) / C) - 1; if (!M.existe(x, y) || (y < 5 ? 1 : 0) !== arr.l) return null; return $(`[data-c="${arr.l ? `1.${4 - y}.${7 - x}` : `0.${y - 5}.${x}`}"]`); };
function solta(ev) { if (!arr) return; const a = arr, c = a.g && casaEm(ev); arr = null; if (!a.g) { if (ev.type === 'pointerup') { if (sel && sel[0] === a.l && sel[1] !== a.i) { const q = T[a.l][a.i].casa; porNaCasa(a.l, sel[1], ...q); mudou(true); } else selecionar(a.l, a.i); } return; }
  a.g.remove(); arrastou = true; setTimeout(() => arrastou = false); if (ev.type === 'pointercancel') return arena(); const r = $('.pv-ar').getBoundingClientRect(), fora = ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom; if (c) { const [, f, k] = c.dataset.c.split('.').map(Number); porNaCasa(a.l, a.i, f, k); mudou(true); } else if (fora) tirar(a.l, a.i); else arena(); }

function abrir(alvo, dex) {
  DEX = dex; el = alvo; E = dex.dados.filter(e => e.golpes.length); por = dex.por; comMega = M.comMega(dex.dados); M.linhagem(dex.dados);
  el.classList.add('pv', 'pv-ed');
  el.innerHTML = `<div class="pv-g"><div class="pv-cx" style="gap:18px"><div class="pv-tm" id="pv-t0" style="--s:var(--a)"></div><div class="pv-tm" id="pv-t1" style="--s:var(--b)"></div></div>
<div class="pv-cx pv-m"><div class="pv-pl"></div><div class="pv-pal"><div class="pv-ar">${chao()}<div id="pv-cs"></div><div id="pv-us"></div><canvas aria-hidden="true"></canvas></div></div><div class="pv-l" id="pv-bt0"></div><p class="pv-nt" id="pv-tx" role="status"></p>
<details><summary>O que ainda falta confirmar no jogo</summary><ul><li><b>Duração:</b> 1× é o tempo que sai das regras da Wiki. Times fracos se derrubam em segundos; times com qualidade, potência ou shiny altos lutam bem mais.</li><li><b>Velocidade do passo:</b> usei a da hunt, ${M.SUPOSTO.PASSO} ms por casa.</li><li><b>Tempo máximo:</b> usei 5 minutos. No fim, vence quem tem mais pokémons de pé e, depois, mais HP.</li><li><b>Alcance:</b> em 192 espécies a equipe do jogo escolheu o valor, e a lista não veio nos arquivos. Onde aparece "calculado", confira na ficha do jogo.</li><li><b>Nota e poder no ranking (⚔):</b> a Wiki não traz a conta completa. A usada aqui foi descoberta pelos prints do jogo. O poder foi conferido em três pokémons comuns, mas em nenhum lendário. Quem evoluiu pode ter uma nota um pouco maior na ficha.</li></ul></details></div>
<div id="pv-d" style="display:grid;gap:14px;align-content:start"></div></div>
<dialog class="pv-dl" aria-label="Escolher pokémon"><header><div class="pv-l"><h3>Escolha um pokémon</h3><span class="x"></span><button class="b off" data-fechar>Fechar</button></div><input id="pv-b" type="search" placeholder="Nome ou número" aria-label="Buscar pokémon" autocomplete="off"><div class="fl"><select id="pv-bt" aria-label="Raça"><option value="">Todas as raças</option>${M.TIPOS.map(t => `<option>${t}</option>`).join('')}</select><select id="pv-ba" aria-label="Alcance"><option value="">Todo alcance</option>${[1,2,3,4].map(i => `<option value="${i}">${ALC[i]}</option>`).join('')}</select><select id="pv-bg" aria-label="Grupo"><option value="">Todos os grupos</option><option value="passiva">Com passiva</option><option value="mega">Megas</option><option value="lenda">Lendários e míticos</option><option value="Outland">Outland</option><option value="Formas">Formas</option>${[1,2,3,4,5,6,7,8,9].map(i => `<option value="${i}">${i}ª geração</option>`).join('')}</select></div></header><div class="pv-gd"></div></dialog>`;
  const s = ler(CH), f = ler(CF); T = Array.isArray(s) ? [limparTime(s[0]), limparTime(s[1])] : [vazio(), vazio()]; if (!Array.isArray(s)) T = [aleatorio(), aleatorio()]; F = Array.isArray(f) ? f.slice(0, 5).filter(x => x && typeof x.nome === 'string' && Array.isArray(x.t)).map(x => ({nome: x.nome.slice(0, 30), t: x.t})) : [];
  medir(); listas(); arena(); ficha(); botoes(); taxa();
  el.addEventListener('click', clique); el.addEventListener('input', digitou); el.addEventListener('change', acerta); el.addEventListener('pointerdown', pega); el.addEventListener('pointermove', move); el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
  $('.pv-gd').addEventListener('scroll', e => { const g = e.target; if (mostrados < L.length && g.scrollHeight - g.scrollTop - g.clientHeight < 500) mais(); }, {passive: true});
  let w = 0; new ResizeObserver(() => { const n = $('.pv-pal').parentElement.clientWidth; if (n && n !== w) { w = n; medir(); } }).observe($('.pv-pal').parentElement);
  addEventListener('hashchange', () => { if (location.hash !== '#pvp' && rodando) tocar(false); });
}
window.PvP = {chao, fita: verFita, sairFita, abrir, mount: alvo => abrir(alvo, window.DEX), pause: () => { if (el && rodando) tocar(false); }};
})();
