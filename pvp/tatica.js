/* Arena Tática: a tela da partida. As regras e as contas são de tatica-motor.js; fila, relógio, resultado e treino são da base (vivo.js).
   Cada toque é uma ação: andar OU atacar. As ações ficam em um rascunho e, quando acabam, a vez é mandada sozinha. Enquanto sobra ação, dá para desfazer. Nada nesta tela decide o resultado. */
(function () {
'use strict';
if (!window.PvPVivo || !window.TaticaMotor) return;
const T = window.TaticaMotor, M = window.PvPMotor, R = T.REGRAS, nf = v => Number(v).toLocaleString('pt-BR'), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), dorme = ms => new Promise(f => setTimeout(f, ms));
const reduz = matchMedia('(prefers-reduced-motion:reduce)'), DEX = () => window.DEX, cor = t => DEX().tipos[t][1];
const EF = {queima: ['#ea6a2a', 'Queimado: perde vida no começo da vez'], veneno: ['#9447a5', 'Envenenado: perde vida no começo da vez'], semente: ['#55a63f', 'Com semente: a vida dele passa para o outro'], gelo: ['#5cc3d0', 'Congelado: não anda'], raio: ['#e8c022', 'Paralisado: anda 2 casas a menos'], confuso: ['#ee4f86', 'Confuso: causa metade do dano'], medo: ['#7d68b8', 'Com medo: causa 25% menos dano'], quebra: ['#b3371f', 'Defesa quebrada: recebe 25% mais dano']};
const MOT = {caiu: 'Todos os pokémons de um lado caíram', centro: `${R.META} pontos no centro`, limite: 'Decidido pelos pontos e pela vida que sobrou', ausente: 'Duas vezes seguidas sem jogar', ilegal: 'Jogada inválida', desistiu: 'Desistência'};
let el = null, P = null, D = null, O = [], usados = new Set(), visto = 0, sel = null, golpe = null, z = false, olha = null, FX = null, ctx = null, C = 40, voo = [], quadro = 0, antes = 0, fila = Promise.resolve(), ocupada = 0, enviado = -1, geracao = 0, corte = 0, passos = [], mostra = 0, passar = false;
const $ = q => el.querySelector(q), un = id => el.querySelector(`[data-u="${id}"]`), eu = () => P.lado, nome = u => DEX().por[u.n].nome, U = id => D.U.find(u => u.id === id);
const vx = x => P.lado ? 7 - x : x, vy = y => P.lado ? 9 - y : y;             // cada um vê o próprio time embaixo
const minha = () => P.devo && !P.estado.fim && T.vez(P.estado) === eu() && enviado !== P.n && !ocupada, restam = () => T.acoes(P.estado) - O.length;
const bate = u => T.pode(u, 'a', usados), anda = u => T.pode(u, 'm', usados) && T.destinos(D, u).length > 0, age = u => bate(u) || anda(u);   // o que este pokémon ainda pode fazer nesta vez

/* ---------- Montar ---------- */
function abrir(alvo, p) {
  geracao++; el = alvo; el.classList.add('ta'); O = []; usados = new Set(); visto = 0; sel = golpe = olha = null; z = false; voo = []; passos = []; passar = false; enviado = -1; ocupada = 0; fila = Promise.resolve(); P = {...p}; D = T.copia(p.estado); mostra = T.vez(D);
  el.innerHTML = `<div class="ta-g"><div class="ta-t"><div class="ta-pl"></div><div class="ta-vz" role="status"></div><div class="ta-pal"><div class="ta-jan"><div class="pv-ar">${window.PvP.chao()}<div class="ta-ch"></div><div class="ta-cs"></div><div class="ta-us"></div><canvas aria-hidden="true"></canvas></div><div class="ta-fl" aria-hidden="true"></div></div></div><p class="ta-av" role="status"></p></div>
    <div class="ta-p"><div class="ta-ac"></div><div class="ta-in"></div><div class="ta-eq" aria-label="Seu time"></div><details class="ta-lg"><summary>O que aconteceu</summary><ol></ol></details></div></div>`;
  FX = window.PvPEfeitos; ctx = null; medir(); el.addEventListener('click', clique); for (const t of ['pointerdown', 'input', 'change']) el.addEventListener(t, para); addEventListener('resize', medir); chao(); unidades(); pinta(); antes = performance.now(); cancelAnimationFrame(quadro); quadro = requestAnimationFrame(desenha); if (!D.fim) anuncia(); if (p.novo) recebe(p);
}
/* o aviso grande no meio do tabuleiro quando a vez muda */
function anuncia() { const f = $('.ta-fl'), m = mostra === eu(), n = T.acoes(P.estado); f.innerHTML = `<b class="${m ? 'ta-a' : 'ta-b'}">${m ? 'Sua vez' : vezDe(mostra)}<small>${m ? n === 1 ? '1 ação' : n + ' ações' : 'Aguarde'}</small></b>`; clearTimeout(anuncia.t); anuncia.t = setTimeout(() => { f.innerHTML = ''; }, m ? 1500 : 1100); }
const para = ev => ev.stopPropagation();   // o simulador ouve o mesmo elemento de fora
function fechar() { geracao++; cancelAnimationFrame(quadro); clearTimeout(corte); removeEventListener('resize', medir); if (el) { el.removeEventListener('click', clique); for (const t of ['pointerdown', 'input', 'change']) el.removeEventListener(t, para); el.innerHTML = ''; el.classList.remove('ta'); } el = P = D = null; }
function medir() {
  if (!el) return; const t = $('.ta-t'), jan = el.closest('.jc'), alt = innerWidth < 760 ? 1e4 : Math.max(330, (jan?.clientHeight || innerHeight) - 238); C = Math.max(26, Math.min(62, Math.floor(Math.min((t.clientWidth - 8) / 9.2, alt / 10.8))));
  const a = $('.ta-pal'); a.style.setProperty('--c', C + 'px'); a.style.setProperty('--e', C / 58); const c = $('canvas'), d = Math.min(1.5, devicePixelRatio || 1); c.width = C * 12 * d; c.height = C * 12 * d; ctx = c.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); FX.preparar(ctx, C);
}
const lugar = (x, y) => `--x:${vx(x)};--y:${vy(y)}`, meio = u => [(vx(u.x) + 2.5) * C, (vy(u.y) + 1.5) * C];
function chao() {
  let h = ''; for (const x of [3, 4]) for (const y of [4, 5]) h += `<i class="ta-ce" style="${lugar(x, y)}"></i>`;
  for (const [x, y, t] of D.energia) h += `<i class="ta-en" style="${lugar(x, y)};--k:${cor(t)}" title="Casa de energia: golpes desta raça causam 25% mais"><b>${esc(t.slice(0, 3))}</b></i>`;
  for (const [x, y] of D.pedras) h += `<i class="ta-pe" style="${lugar(x, y)}"><svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="34" rx="16" ry="5" fill="#0005"/><path d="M5 31 8 16 17 7l12 3 7 13-3 9z" fill="#7d8794" stroke="#39404b" stroke-width="2" stroke-linejoin="round"/><path d="m8 16 9-9 12 3-6 9-11 1z" fill="#b9c3cf"/><path d="m23 19 6-9 7 13-6 1z" fill="#97a2b0"/></svg></i>`;
  $('.ta-ch').innerHTML = h;
}
function unidades() {
  $('.ta-us').innerHTML = D.U.map(u => `<div class="pv-u${u.shiny ? ' y' : ''}${u.hp > 0 ? '' : ' mo'}" data-u="${u.id}" style="${lugar(u.x, u.y)};--s:var(--${u.lado === eu() ? 'a' : 'b'})"><span class="pv-h"><i></i></span><span class="ta-ef"></span><span class="bx">${DEX().sprite(DEX().por[u.n], u.shiny)}</span><b class="ta-pv"></b></div>`).join('');
  for (const u of D.U) { vida(u.id, u.hp); marcas(u); }
}
function vida(id, hp) { const u = U(id), f = hp / u.max, b = un(id).querySelector('.pv-h i'); b.style.transform = `scaleX(${f})`; b.style.setProperty('--hp', f > .5 ? '#5fd36b' : f > .22 ? '#f3c744' : '#f0564a'); }
function marcas(u) { un(u.id).querySelector('.ta-ef').innerHTML = Object.keys(u.ef).map(k => `<i style="--k:${EF[k][0]}" title="${EF[k][1]}"></i>`).join(''); un(u.id).classList.toggle('gu', !!u.guarda); }
/* põe a tela igual ao rascunho, sem animar */
function acerta() { for (const u of D.U) { const d = un(u.id); d.style.setProperty('--x', vx(u.x)); d.style.setProperty('--y', vy(u.y)); d.classList.toggle('mo', u.hp <= 0); vida(u.id, u.hp); marcas(u); } }

/* ---------- Desenhar a situação ---------- */
const bolas = (n, t) => `<span class="ta-bo" role="img" aria-label="${n} de ${t}">${Array.from({length: t}, (_, i) => `<i${i < n ? ' class="c"' : ''}></i>`).join('')}</span>`;
const barra = u => `<span class="ta-vi"><i style="width:${100 * u.hp / u.max}%"></i></span>`;
const feito = u => { const a = usados.has(u.id + 'a'), m = usados.has(u.id + 'm'); return a && m ? ', já andou e agiu' : a ? ', já agiu' : m ? ', já andou' : ''; };
function pinta() {
  if (!el) return; const E = P.estado, m = minha(), l = eu(), s = sel != null ? U(sel) : null, vivosN = k => T.vivos(D, k).length;
  $('.ta-pl').innerHTML = [l, 1 - l].map((k, i) => `<div class="${i ? 'ta-b' : 'ta-a'}${!E.fim && mostra === k ? ' vez' : ''}"><b>${esc(P.nicks[k])}</b><span>Centro ${bolas(D.pontos[k], R.META)}</span><small>${vivosN(k)} de pé${D.z[k] ? '<em title="Ainda pode usar a Força Z">Z</em>' : ''}</small></div>`).join('<i>×</i>');
  el.classList.toggle('minha', m); const vou = !E.fim && mostra === l, resta = T.vez(E) === l && enviado !== P.n ? Math.max(0, restam()) : 0; el.classList.toggle('v-eu', vou); el.classList.toggle('v-ele', !E.fim && !vou);
  $('.ta-vz').innerHTML = E.fim ? '<b>Fim da partida</b>' : vou ? `<b>Sua vez</b><span>${resta ? `${resta === 1 ? 'Falta 1 ação' : `${resta} ações`} ` : 'Encerrando a vez '}${Array.from({length: T.acoes(E)}, (_, i) => `<i${i < resta ? ' class="c"' : ''}></i>`).join('')}</span>` : `<b>${vezDe(1 - l)}</b><span>Aguarde a sua vez</span>`;
  // casas: onde anda, onde alcança o golpe, zona de perigo de quem foi tocado
  const vai = new Map(), perigo = new Set(), at = m && s && restam() > 0 ? s : null, mira = at && golpe != null && bate(at) ? at : null; if (at && anda(at)) for (const c of T.destinos(D, at)) vai.set(c.x + ',' + c.y, c);
  if (olha != null && U(olha)?.hp > 0) { const v = U(olha), al = Math.max(...v.golpes.map((_, g) => T.alcance(v, g))); for (const c of T.alcanca(D, v)) for (let a = -al; a <= al; a++) for (let b = -al; b <= al; b++) if (M.existe(c.x + a, c.y + b)) perigo.add((c.x + a) + ',' + (c.y + b)); }
  let h = ''; for (let vyy = 0; vyy < 10; vyy++) for (let vxx = 0; vxx < 8; vxx++) if (M.existe(vxx, vyy)) { const x = vx(vxx), y = vy(vyy), k = x + ',' + y, q = T.em(D, x, y), al = mira && T.casas(mira, {x, y}) <= T.alcance(mira, golpe);
    h += `<button class="pv-c${vai.has(k) ? ' an' : ''}${al ? ' al' : ''}${perigo.has(k) ? ' pe' : ''}" data-c="${k}" style="--x:${vxx};--y:${vyy}" aria-label="Coluna ${vxx + 1}, linha ${vyy + 1}${q ? `, ${esc(nome(q))} ${q.lado === l ? 'seu' : 'do adversário'}, ${q.hp} de vida` : ''}${vai.has(k) ? ', pode andar aqui' : ''}"></button>`; }
  $('.ta-cs').innerHTML = h;
  for (const u of D.U) { const d = un(u.id), pv = d.querySelector('.ta-pv'); d.classList.toggle('sel', u.id === sel); d.classList.toggle('ol', u.id === olha); d.classList.toggle('pode', m && u.lado === l && u.hp > 0 && restam() > 0 && age(u)); d.classList.toggle('ja', u.lado === l && usados.has(u.id + 'a') && usados.has(u.id + 'm')); d.classList.toggle('alvo', !!mira && u.lado !== l && u.hp > 0 && T.casas(mira, u) <= T.alcance(mira, golpe));
    let t = '', cl = ''; if (mira && u.lado !== l && u.hp > 0 && T.casas(mira, u) <= T.alcance(mira, golpe)) { const p = T.previsto(D, mira, golpe, u, mira, z); t = p.nada ? 'Imune' : p.desvia ? 'Desvia' : p.v >= u.hp ? 'Derruba' : '−' + nf(p.v); cl = p.v >= u.hp ? 'k' : p.ef > 1 ? 'f' : p.ef < 1 ? 'r' : ''; } pv.textContent = t; pv.className = 'ta-pv ' + cl; }
  $('.ta-eq').innerHTML = D.U.filter(u => u.lado === l).map(u => `<button data-s="${u.id}" ${u.hp > 0 ? '' : 'disabled'} aria-pressed="${u.id === sel}" class="${feito(u) ? 'ja' : ''}"><span class="mini">${DEX().sprite(DEX().por[u.n], u.shiny)}</span><span><b>${esc(nome(u))}</b>${barra(u)}<small>${u.hp > 0 ? `${nf(u.hp)} de vida` : 'Caiu'}${feito(u)}</small></span><span class="ta-e2">${bolas(u.en, R.ENERGIA_MAX)}</span></button>`).join('');
  acoesTela(m, s); info();
  $('.ta-av').textContent = E.fim ? MOT[E.fim.motivo] || '' : ocupada ? '' : m ? (!restam() ? 'A jogada não chegou. Toque em Enviar de novo.' : at && olha != null && mira ? `${nome(U(olha))} está longe demais para este golpe. Ande para mais perto primeiro.` : at && usados.has(at.id + 'm') && bate(at) && !perto(at) ? `${nome(at)} não alcança ninguém daqui. Ele pode defender, ou use a ação com outro pokémon.` : at && age(at) ? `${nome(at)}: ${[anda(at) && 'toque em uma casa azul para andar', bate(at) && 'em um adversário marcado para atacar'].filter(Boolean).join(', ou ').replace(/^em um/, 'toque em um')}.` : 'Escolha um dos seus pokémons.') : enviado === P.n ? 'Enviando a sua jogada…' : 'Toque em um pokémon do adversário para ver até onde ele alcança.';
}
function acoesTela(m, s) {
  const a = $('.ta-ac'); if (!m) { a.innerHTML = ''; return; }
  const u = s && restam() > 0 && bate(s) ? s : null;
  a.innerHTML = `${u ? `<div class="ta-go">${u.golpes.map((g, i) => { const c = R.CLASSES[g.c], falta = u.en < c.custo; return `<button data-g="${i}" aria-pressed="${golpe === i}" ${falta ? 'disabled' : ''} style="--k:${cor(g.tipo)}"><b>${esc(g.nome)}</b><span>${DEX().etiqueta(g.tipo)}<small>${c.nome}, alcance ${T.alcance(u, i)}</small></span><small>${c.custo ? `${falta ? 'Falta energia: ' : 'Gasta '}${c.custo}` : 'De graça'}</small></button>`; }).join('')}</div>
    <div class="ta-bs"><button class="b off" data-def title="Gasta 1 ação. Recebe metade do dano até a sua próxima vez e ganha 1 de energia a mais">Defender</button>${D.z[eu()] ? `<button class="b off ta-z" data-z aria-pressed="${z}" title="Uma vez por partida: o próximo golpe causa 50% mais e não pode ser desviado">Força Z</button>` : ''}</div>` : ''}
    <div class="ta-bs">${restam() > 0 ? `${passos.length ? '<button class="b off" data-desf>Desfazer</button>' : ''}<button class="b off ta-fi" data-fim>${passar ? 'Tocar de novo para passar' : 'Passar a vez'}</button>` : '<button class="b ouro ta-fi" data-fim>Enviar de novo</button>'}</div>`;
}
function info() {
  const u = olha != null ? U(olha) : sel != null ? U(sel) : null; if (!u) { $('.ta-in').innerHTML = ''; return; } const e = DEX().por[u.n];
  $('.ta-in').innerHTML = `<h4 style="color:var(--${u.lado === eu() ? 'a' : 'b'})">${esc(nome(u))}</h4><p>${e.tipos.map(DEX().etiqueta).join('')} <small>Anda ${T.passos(u)} ${T.passos(u) === 1 ? 'casa' : 'casas'}, ${nf(u.hp)} de ${nf(u.max)} de vida, energia ${u.en}</small></p>${u.passiva ? `<p><b>${esc(u.passiva)}</b> ${T.PASSIVAS[u.passiva][0] === 'golpe' ? '(ao acertar um Forte)' : ''}: ${T.PASSIVAS[u.passiva][1]}.</p>` : ''}${Object.keys(u.ef).map(k => `<p class="ta-x">${EF[k][1]}.</p>`).join('')}${u.guarda ? '<p class="ta-x">Defendendo: recebe metade do dano.</p>' : ''}${u.lado !== eu() ? `<p><small>Golpes: ${u.golpes.map(g => `${esc(g.nome)} (${R.CLASSES[g.c].nome})`).join(', ')}. As casas vermelhas são as que ele alcança.</small></p>` : ''}`;
}

/* ---------- A minha vez ---------- */
const perto = u => T.vivos(D, 1 - u.lado).some(a => u.golpes.some((_, g) => u.en >= T.custo(u, g) && T.casas(u, a) <= T.alcance(u, g))), vezDe = l => P.nicks[l] === 'Computador' ? 'Vez do computador' : 'Vez de ' + esc(P.nicks[l]);
const larga = () => { sel = golpe = null; z = false; };
function mirar() { const u = sel != null ? U(sel) : null; golpe = null; if (!u || !minha() || restam() <= 0 || !bate(u)) return; let m = -1; u.golpes.forEach((g, i) => { if (u.en >= T.custo(u, i) && (m < 0 || g.c === 1)) m = i; }); golpe = m < 0 ? null : m; }
function escolher(id) { olha = null; if (id === sel) return; larga(); const u = U(id); if (!u || u.hp <= 0 || u.lado !== eu()) return; sel = id; mirar(); }
function mandar(o) {                     // uma ação: aplica no rascunho com o motor de verdade e mostra. Acabaram as ações, a vez se encerra sozinha
  const ord = {p: sel, ...o}, E = T.copia(D), log = [], us = new Set(usados), n = P.n; try { T.ordem(E, log, ord, us); } catch { return; }
  passos.push({D, usados, visto, sel}); onde = Object.fromEntries(D.U.map(u => [u.id, {...u}])); D = E; usados = us; O.push(ord); visto += log.length; z = false; olha = null; golpe = null; if (U(sel).hp <= 0 || !age(U(sel))) sel = null;
  toca(log, () => { acerta(); if (!P || P.n !== n) return; if (!T.vivos(D, 1 - eu()).length || !T.vivos(D, eu()).length || restam() <= 0 || !T.sobrou(D, eu(), usados)) encerrar(); else mirar(); });
}
function desfazer() { const a = passos.pop(); if (!a) return; ({D, usados, visto, sel} = a); O.pop(); golpe = null; z = false; unidades(); mirar(); pinta(); }
function encerrar() {
  if (!P || enviado === P.n || !P.devo || P.estado.fim) return;
  larga(); passar = false; enviado = P.n; clearTimeout(corte); pinta(); const n = P.n; Promise.resolve(window.PvPVivo.jogar({o: O})).then(r => { if (r === false) volta(n); }, () => volta(n));
}
function volta(n) { if (P && P.n === n && enviado === n) { enviado = -1; marcaCorte(); pinta(); } }   // não chegou ao banco: devolve a vez com o rascunho montado
function clique(ev) {
  ev.stopPropagation();
  const b = ev.target.closest('button'); if (!b || b.disabled || !P) return; const d = b.dataset, m = minha();
  $('.ta-fl').innerHTML = ''; if (!('fim' in d)) passar = false;
  if (d.s) { escolher(+d.s); return pinta(); }
  if (d.c) {
    const [x, y] = d.c.split(',').map(Number), q = T.em(D, x, y), s = sel != null ? U(sel) : null, at = m && s && restam() > 0 ? s : null;
    if (q && q.lado === eu()) { escolher(q.id); return pinta(); }
    if (q) { if (at && golpe != null && bate(at) && T.casas(at, q) <= T.alcance(at, golpe)) return mandar({g: golpe, a: q.id, ...(z && {z: 1})}); olha = olha === q.id ? null : q.id; return pinta(); }
    if (at && anda(at) && T.destinos(D, at).some(c => c.x === x && c.y === y)) return mandar({x, y}); olha = null; if (!at) sel = null; return pinta();
  }
  if (!m) return;
  if (d.g) { golpe = +d.g; olha = null; return pinta(); } if ('z' in d) { z = !z; return pinta(); } if ('def' in d) return mandar({g: -1}); if ('desf' in d) return desfazer();
  if ('fim' in d) { if (restam() > 0 && !passar) { passar = true; return pinta(); } return encerrar(); }   // passar com ação sobrando pede um segundo toque
}

/* ---------- Animar ---------- */
const texto = (id, s, c, tam = 17, dy = 0) => { const [x, y] = meio(D0(id)); voo.push({x, y: y - C * (.25 + dy), s, c, tam: Math.max(12, tam * C / 48), t: 0, vida: 1000}); };
let onde = {}; const D0 = id => onde[id] || U(id);
const comEfeitos = () => { try { return localStorage.getItem('ps-hunt-efeitos') !== 'nao'; } catch { return true; } };
const PT = {Burn: 'FIRE', Poison: 'POISON', 'Leech Seed': 'GRASS', Freeze: 'ICE', Paralyze: 'ELECTRIC', Confusion: 'PSYCHIC', Fear: 'GHOST', 'Rock Smash': 'FIGHTING', Whirlwind: 'FLYING', Charm: 'FAIRY'};
function toca(evs, fim) {
  const g = geracao; ocupada++; pinta();
  fila = fila.then(async () => {
    for (const e of evs) { if (g !== geracao) return; const rapido = document.hidden; await evento(e, rapido); }
  }).catch(e => console.error('arena:', e)).then(() => { if (g !== geracao) return; ocupada--; if (!ocupada) onde = {}; fim?.(); pinta(); });
}
async function evento(e, ja) {
  const w = ms => ja ? null : dorme(reduz.matches ? ms / 2 : ms), d = e.d != null ? un(e.d) : null, qn = id => `<b class="${U(id).lado === eu() ? 'ta-a' : 'ta-b'}">${esc(nome(U(id)))}</b>`, FXok = comEfeitos() && !ja;
  if (e.k === 'move') { onde[e.d] = {...D0(e.d), x: e.x, y: e.y}; d.style.setProperty('--d', '.3s'); d.style.setProperty('--x', vx(e.x)); d.style.setProperty('--y', vy(e.y)); await w(330); }
  else if (e.k === 'golpe') {
    const [x, y] = meio(D0(e.a)), [X, Y] = meio(D0(e.d)), n = Math.hypot(X - x, Y - y) || 1, a = un(e.a); a.style.setProperty('--dx', (X - x) / n * 12 + 'px'); a.style.setProperty('--dy', (Y - y) / n * 12 + 'px'); a.classList.remove('at'); void a.offsetWidth; a.classList.add('at');
    texto(e.a, e.g, e.z ? '#ffe27a' : '#fff', e.z ? 19 : 14, .5); if (FXok) FX.golpe(e.tipo, x, y, X, Y, e.z && !reduz.matches ? 1800 : e.c === 3 ? 600 : e.c === 2 ? 100 : 50, e.fis); diz(`${qn(e.a)} usou ${esc(e.g)}${e.z ? ' com a Força Z' : ''} em ${qn(e.d)}${e.desvia ? ', que desviou' : e.nada ? ', que é imune' : ''}`);
    await w(e.c === 3 || e.z ? 420 : 240); if (e.desvia || e.nada) { texto(e.d, e.nada ? 'Imune' : 'Desviou', '#e2c98a'); await w(450); }
  } else if (e.k === 'dano') { vida(e.d, e.hp); d.classList.remove('hi'); void d.offsetWidth; d.classList.add('hi'); texto(e.d, '−' + nf(e.v), e.g ? (e.ef > 1 ? '#ffd23f' : e.ef < 1 ? '#b9c0cf' : '#fff') : cor(e.tipo), e.ef > 1 ? 22 : 18); if (!e.g && FXok) FX.toque(e.tipo, ...meio(D0(e.d))); diz(`${qn(e.d)} perdeu ${nf(e.v)}${e.ef > 1 ? ', super eficaz' : e.g && e.ef < 1 ? ', pouco eficaz' : e.p === 'Rocky Helmet' ? ' pelo Rocky Helmet' : ''}`); await w(e.g ? 520 : 380); }
  else if (e.k === 'cura') { vida(e.d, e.hp); texto(e.d, '+' + nf(e.v), '#7dff8a'); if (FXok) FX.cura(...meio(D0(e.d))); await w(350); }
  else if (e.k === 'cai') { d.classList.add('mo'); if (FXok) FX.queda(...meio(D0(e.d))); diz(`${qn(e.d)} caiu`); await w(420); }
  else if (e.k === 'passiva') { texto(e.a, e.p, '#ffd98a', 15, .5); if (FXok && PT[e.p]) FX.aura(PT[e.p], ...meio(D0(e.a))); diz(`${qn(e.a)} ativou ${esc(e.p)}`); await w(300); }
  else if (e.k === 'efeito') { const q = d.querySelector('.ta-ef'); q.insertAdjacentHTML('beforeend', `<i style="--k:${EF[e.ef][0]}" title="${EF[e.ef][1]}"></i>`); await w(150); }
  else if (e.k === 'guarda') { d.classList.add('gu'); texto(e.d, 'Defendendo', '#bfe3ff', 14); diz(`${qn(e.d)} está defendendo`); await w(380); }
  else if (e.k === 'ponto') { const t = $('.ta-ch'); t.classList.remove('ga'); void t.offsetWidth; t.classList.add('ga'); voo.push({x: 6 * C, y: 6 * C, s: 'Centro +1', c: e.l === eu() ? '#8fd0ff' : '#ffaaa2', tam: 24 * C / 48, t: 0, vida: 1300}); diz(`Ponto no centro para <b class="${e.l === eu() ? 'ta-a' : 'ta-b'}">${esc(P.nicks[e.l])}</b>`); await w(750); }
  else if (e.k === 'vez') { mostra = e.l; pinta(); anuncia(); await w(500); }
  else if (e.k === 'tempo') { diz(`O tempo de ${esc(P.nicks[e.l])} acabou`); voo.push({x: 6 * C, y: 6 * C, s: 'Tempo esgotado', c: '#ffe27a', tam: 20 * C / 48, t: 0, vida: 1200}); await w(600); }
}
function diz(h) { const o = $('.ta-lg ol'); if (!o) return; o.insertAdjacentHTML('afterbegin', `<li>${h}</li>`); if (o.children.length > 80) o.lastChild.remove(); }
function desenha(agora) {
  if (!el) return; quadro = requestAnimationFrame(desenha); const dt = Math.min(60, agora - antes); antes = agora; const L = C * 12, marc = comEfeitos(); if (!ctx) return;
  const tem = marc && D.U.some(u => u.hp > 0 && Object.keys(u.ef).length); if (!voo.length && !tem && FX.vazio()) { if (desenha.sujo) { ctx.clearRect(0, 0, L, L); FX.quadro(200, L, L); desenha.sujo = false; } return; } desenha.sujo = true;
  ctx.clearRect(0, 0, L, L); if (tem) for (const u of D.U) if (u.hp > 0) for (const k of Object.keys(u.ef)) FX.marca(k, ...meio(D0(u.id)), agora);
  const treme = FX.quadro(dt, L, L), a = $('.pv-ar'); a.style.transform = treme > .4 && !reduz.matches ? `translate(${(Math.random() - .5) * treme}px,${(Math.random() - .5) * treme}px)` : '';
  ctx.textAlign = 'center'; ctx.lineJoin = 'round'; for (const o of voo) { o.t += dt; const k = o.t / o.vida; if (k >= 1) continue; ctx.globalAlpha = k > .7 ? (1 - k) / .3 : 1; ctx.font = `700 ${o.tam * (k < .1 ? 1.4 - k * 4 : 1)}px Rubik,system-ui,sans-serif`; const w = ctx.measureText(o.s).width / 2 + 4, x = Math.min(L - 1.5 * C - w, Math.max(1.5 * C + w, o.x)), y = Math.max(C * .8 + o.tam, o.y - 20 * k); ctx.lineWidth = 4; ctx.strokeStyle = '#170b12'; ctx.strokeText(o.s, x, y); ctx.fillStyle = o.c; ctx.fillText(o.s, x, y); } ctx.globalAlpha = 1; voo = voo.filter(o => o.t < o.vida);
}

/* ---------- O que chega da base ---------- */
/* a base muda sempre o mesmo objeto p, então aqui fica uma cópia para saber o que mudou. Devolve quantos ms dura a animação */
function recebe(p) {
  if (!el) return 0; const meuTurno = P && p.n === P.n + 1 && T.vez(P.estado) === eu(), pulou = p.n > P.n + 1, mudou = p.n !== P.n || !!p.estado.fim !== !!P.estado.fim;
  if (!mudou) { P = {...P, fim: p.fim, devo: p.devo, outro: p.outro}; marcaCorte(); pinta(); return 0; }
  // o que a pessoa já viu no rascunho não se repete; o motor é o mesmo, então os primeiros eventos são iguais
  const evs = p.novo && !pulou ? (p.eventos || []).slice(meuTurno && enviado === P.n ? visto : 0) : [], mandei = enviado === P.n;
  if (meuTurno && !mandei) { D = T.copia(P.estado); acerta(); }     // o prazo acabou no meio do rascunho: volta tudo
  P = {...p}; const p0 = P.n; O = []; usados = new Set(); visto = 0; sel = golpe = null; z = passar = false; passos = []; enviado = -1; onde = Object.fromEntries(D.U.map(u => [u.id, {...u}])); const antigo = D, novo = T.copia(p.estado); D = novo; for (const u of antigo.U) { const n = D.U.find(v => v.id === u.id); if (n) onde[u.id] = {...n, x: u.x, y: u.y}; }
  toca(evs, () => { acerta(); if (P.n === p0) mostra = T.vez(P.estado); marcaCorte(); }); return dura(evs);
}
const TEMPO = {move: 330, dano: 520, cura: 350, cai: 420, passiva: 300, efeito: 150, guarda: 380, ponto: 750, vez: 500, tempo: 600}, dura = evs => 250 + evs.reduce((t, e) => t + (e.k === 'golpe' ? (e.c === 3 || e.z ? 420 : 240) + (e.desvia || e.nada ? 450 : 0) : TEMPO[e.k] || 0), 0);
/* faltando um segundo, manda o que já está montado, para a vez não ser perdida */
function marcaCorte() { clearTimeout(corte); if (P?.devo && P.fim && !P.estado.fim) corte = setTimeout(() => { if (P?.devo && enviado !== P.n && O.length) encerrar(); }, Math.max(0, P.fim - Date.now() - 1200)); }

window.PvPVivo.registrar('tatica', {nome: 'Arena Tática', sub: 'Você move e ataca, turno a turno', abre: abrir, recebe, fecha: fechar, regras: `<ul>
  <li>Cada um leva de ${R.MIN} a ${R.TIME} pokémons, com 3 golpes cada um. Na sua vez, você tem ${R.ACOES} ações. Quem começa tem uma só na primeira vez.</li>
  <li>Cada ação é uma coisa só: andar, atacar ou defender. Dá para usar as duas com o mesmo pokémon (andar e atacar, em qualquer ordem) ou uma com cada um. O mesmo pokémon não ataca duas vezes nem anda duas vezes na mesma vez.</li>
  <li>Quando as ações acabam, a vez se encerra sozinha. O tabuleiro mostra o dano exato antes do ataque: não há sorte.</li>
  <li>Vence quem derrubar todos ou fizer ${R.META} pontos no centro. Você ganha 1 ponto ao encerrar a vez com mais pokémons do que o adversário nas 4 casas do centro.</li>
  <li>Cada pokémon ganha 1 de energia por vez. O golpe Ágil é fraco e alcança mais longe, o Rápido é de graça, o Forte gasta 2 e ativa a passiva, e o Supremo gasta 4.</li>
  <li>Defender corta o dano pela metade até a sua próxima vez e dá 1 de energia a mais.</li>
  <li>A Força Z vale uma vez por partida: o golpe causa 50% mais e ninguém desvia.</li>
  <li>Nas casas coloridas, golpes daquela raça causam 25% mais. As pedras fecham o caminho, e os inimigos também.</li>
  <li>São ${R.PRAZO} segundos por vez. Perder o prazo ${R.AUSENTE} vezes seguidas é derrota.</li></ul>`});
})();
