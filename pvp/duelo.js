/* Duelo de Treinadores: o campo e os comandos. As regras ficam em duelo-motor.js e o resto (fila, relógio, resultado) em vivo.js. */
(function () {
'use strict';
if (!window.PvPVivo || !window.VivoModos?.duelo) return;
const R = window.VivoModos.duelo, FX = window.PvPEfeitos, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = v => Number(v).toLocaleString('pt-BR'), calmo = matchMedia('(prefers-reduced-motion:reduce)');
let el, p, ctx, C = 60, V = null, fila = [], quadro = 0, ultimo = 0, ficou = '', trocando = false, tocando = false, geracao = 0;
const cor = t => window.DEX.tipos[t][1];
const $ = s => el.querySelector(s), E = n => window.DEX.por[n], nome = (l, i) => E(p.estado.t[l][i].n).nome, eu = () => p.lado, meu = l => l === eu() ? 0 : 1;   // 0 = lado esquerdo da tela
const ICO = {d: '<path d="M12 2 20 5v7c0 5-3.500 8-8 10-4.500-2-8-5-8-10V5z"/>', c: '<path d="M13 2 5 13h6l-1 9 8-12h-6z"/>', z: '<path d="M5 4h14v4l-8.500 8H19v4H5v-4l8.500-8H5z"/>', t: '<path d="M7 4 2 9l5 5v-3h9V7H7zM17 10v3H8v4h9v3l5-5z"/>'}, ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
/* de lado: a folha olha para a esquerda, e quem está à esquerda da tela é virado */
const boneco = (q, vira) => { const d = E(q.n); return `<span class="du-sp${vira ? ' vira' : ''}" style="background-image:url(hd/${q.sh ? 'b' : 'a'}${d._i / 60 | 0}.webp);--x:${-(d._i % 6 * 4 + 2)};--y:${-(d._i % 60 / 6 | 0)}"></span>`; };
const pinos = (n, v = '') => Array.from({length: R.R.MAXE}, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('') + v;

function abre(caixa, x) {
  el = caixa; p = x; geracao++; fila = []; trocando = tocando = false; ficou = '';
  el.innerHTML = `<div class="du"><div class="du-pal"><div class="du-ceu"></div><div class="du-chao"></div>${[0, 1].map(l => `<div class="du-hud h${l}"></div><div class="du-pk p${l}"></div>`).join('')}<canvas></canvas><div class="du-vs" hidden></div></div><p class="du-diz" role="status" aria-live="polite"></p><div class="du-cmd"></div></div>`;
  ctx = $('canvas').getContext('2d'); V = foto(p.estado); medir(); campo(); comandos(); FX.limpar(); ultimo = 0; cancelAnimationFrame(quadro); quadro = requestAnimationFrame(tique); addEventListener('resize', medir);
}
function fecha() { geracao++; cancelAnimationFrame(quadro); removeEventListener('resize', medir); FX.limpar(); }
function medir() { const c = $('canvas'); if (!c) return; const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = r.width * d; c.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); C = Math.max(34, r.width / 10); FX.preparar(ctx, C); }
function tique(t) { if (!el?.isConnected) return; quadro = requestAnimationFrame(tique); const dt = ultimo ? Math.min(60, t - ultimo) : 0; ultimo = t; const c = $('canvas'); if (FX.vazio() && !tique.sujo) return; tique.sujo = !FX.vazio(); const w = c.clientWidth, h = c.clientHeight; ctx.clearRect(0, 0, w, h); const tr = FX.quadro(dt, w, h); $('.du-pal').style.transform = tr > .5 && !calmo.matches ? `translate(${(Math.random() - .5) * tr}px,${(Math.random() - .5) * tr}px)` : ''; }
/* o que está desenhado agora: anda atrás do estado enquanto a animação roda */
const foto = s => ({at: s.at.slice(), en: s.en.slice(), hp: s.t.map(t => t.map(q => q.hp)), z: s.z.slice(), deseq: s.deseq.slice(), oculto: [0, 1].map(l => s.fase === 'abrir')});
function hud(l) {
  const t = p.estado.t[l], i = V.at[l], q = t[i], hp = V.hp[l][i], pc = Math.max(0, hp / q.max), h = $('.h' + meu(l)); if (!h) return;
  h.innerHTML = `<header><b>${esc(p.nicks[l])}</b><span class="du-bo">${t.map((x, k) => `<i class="${V.hp[l][k] > 0 ? '' : 'mo'}"></i>`).join('')}</span></header>${V.oculto[l] ? '<strong>Escolhendo quem começa</strong>' : `<strong>${x_(q)}${E(q.n).nome}</strong><span class="ty">${q.tipos.map(window.DEX.etiqueta).join('')}</span><div class="du-hp" role="img" aria-label="Vida ${Math.round(pc * 100)}%"><i style="width:${pc * 100}%;background:${pc > .5 ? '#5fd07a' : pc > .2 ? '#ffc85c' : '#ff6b5e'}"></i></div><small>${nf(hp)} / ${nf(q.max)}</small>`}<div class="du-en" title="Energia" role="img" aria-label="Energia ${V.en[l]} de ${R.R.MAXE}">${ico('c')}${pinos(V.en[l])}${V.z[l] ? '<em title="Z-Move disponível">Z</em>' : ''}${V.deseq[l] ? '<u>Desequilibrado</u>' : ''}</div>`;
}
const x_ = q => q.sh ? '✨ ' : '';
function peca(l, entra) { const c = $('.p' + meu(l)), i = V.at[l]; c.className = `du-pk p${meu(l)}`; c.innerHTML = V.oculto[l] ? '<span class="du-bola"></span>' : boneco(p.estado.t[l][i], meu(l) === 0); if (V.hp[l][i] <= 0) c.classList.add('caiu'); if (entra) { void c.offsetWidth; c.classList.add('entra'); } }
function campo() { for (const l of [0, 1]) { hud(l); peca(l); } if (!ficou) diz(p.estado.fase === 'abrir' ? 'Escolha em segredo quem começa. O outro também está escolhendo.' : 'Escolha a sua jogada. As duas acontecem ao mesmo tempo.'); }
const diz = t => { ficou = t; $('.du-diz').innerHTML = t; };
function centro(l) { const a = $('.p' + meu(l)).getBoundingClientRect(), b = $('canvas').getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height * .55]; }
function numero(l, t, cls) { const [x, y] = centro(l), n = document.createElement('span'); n.className = 'du-n ' + (cls || ''); n.textContent = t; n.style.left = x + 'px'; n.style.top = y - C * .6 + 'px'; $('.du-pal').append(n); setTimeout(() => n.remove(), 1300); }

/* ---------- Comandos ---------- */
const efic = v => v === 0 ? ['Sem efeito', 'zero'] : v >= 2 ? [`Forte ×${nf(v)}`, 'bom'] : v < 1 ? [`Fraco ×${nf(v)}`, 'ruim'] : ['', ''];
function comandos() {
  const c = $('.du-cmd'); if (!c) return; const s = p.estado, l = eu(), o = 1 - l, t = s.t[l];
  if (s.fim || p.fim_) { c.innerHTML = '<p class="du-esp">Fim da partida</p>'; return; }
  if (!p.devo) { c.innerHTML = `<p class="du-esp"><span class="du-gira"></span>${p.outro ? 'As duas escolhas chegaram' : `${p.eu ? 'Escolha enviada. ' : ''}Esperando ${esc(p.nicks[o])}`}</p>`; return; }
  const outro = p.outro ? `<p class="du-ja">${esc(p.nicks[o])} já escolheu</p>` : '', erro = p.erro ? `<p class="pr-m">${esc(p.erro)}</p>` : '';
  const quem = (k, i, txt) => { const q = t[i], hp = q.hp / q.max; return `<button class="du-tr" data-j='${JSON.stringify({a: k, i})}'>${window.DEX.sprite(E(q.n), q.sh)}<span><b>${x_(q)}${E(q.n).nome}</b><span class="ty">${q.tipos.map(window.DEX.etiqueta).join('')}</span><small>${txt || Math.ceil(hp * 100) + '% de vida'}</small></span></button>`; };
  if (s.fase !== 'luta') { c.innerHTML = `${outro}${erro}<div class="du-qm">${t.map((q, i) => q.hp > 0 ? quem('e', i) : '').join('')}</div>${s.fase === 'abrir' ? `<p class="du-ele">Time de ${esc(p.nicks[o])}: ${s.t[o].map(q => `<b>${E(q.n).nome}</b> <span class="ty">${q.tipos.map(window.DEX.etiqueta).join('')}</span>`).join(' ')}</p>` : ''}`; return; }
  const u = t[s.at[l]], g = u.g.map((g, i) => { const d = R.dano(s, l, g), [e, k] = efic(d.ef), pode = s.en[l] >= g.c, x = R.golpe(g); return `<button class="du-go ${k}" style="--t:${cor(g.tipo)}" data-j='${JSON.stringify({a: 'g', i})}' ${pode ? '' : 'disabled'}><b>${esc(g.nome)}</b><span class="ty">${window.DEX.etiqueta(g.tipo)}${e ? `<em>${e}</em>` : ''}</span><small>${x.classe}<span class="du-cu" aria-label="Gasta ${g.c} de energia">${g.c ? pinos(g.c).split('</i>').slice(0, g.c).join('</i>') + '</i>' : 'grátis'}</span></small></button>`; }).join('');
  const zd = R.dano(s, l, null, true), banco = t.map((q, i) => q.hp > 0 && i !== s.at[l] ? quem('t', i) : '').join(''), pz = s.z[l] && s.en[l] >= R.R.Z;
  c.innerHTML = `${outro}${erro}<div class="du-gs">${g}</div><div class="du-ac"><button data-j='{"a":"d"}'>${ico('d')}<b>Defender</b><small>${['Segura 75% do dano', 'Repetida: segura só 40%', 'Cansada: não segura nada'][Math.min(2, s.def[l])]}</small></button><button data-j='{"a":"c"}'>${ico('c')}<b>Guardar energia</b><small>+2, mas sofre 25% a mais</small></button><button class="z" data-j='{"a":"z"}' ${pz ? '' : 'disabled'}>${ico('z')}<b>Z-Move</b><small>${!s.z[l] ? 'Já usado' : pz ? efic(zd.ef)[0] || 'Pronto' : `Precisa de ${R.R.Z} de energia`}</small></button><button data-troca aria-expanded="${trocando}" ${banco ? '' : 'disabled'}>${ico('t')}<b>Trocar</b><small>${banco ? 'Quem entra leva o golpe' : 'Ninguém para entrar'}</small></button></div>${trocando && banco ? `<div class="du-qm">${banco}</div>` : ''}`;
}
function clique(ev) {
  const b = ev.target.closest('button'); if (!b || b.disabled || !p.devo) return; if ('troca' in b.dataset) { trocando = !trocando; return comandos(); } if (!b.dataset.j) return;
  const j = JSON.parse(b.dataset.j), l = eu(), u = p.estado.t[l][p.estado.at[l]]; trocando = false; diz(`Você escolheu: <b>${j.a === 'g' ? esc(u.g[j.i].nome) : j.a === 'd' ? 'Defender' : j.a === 'c' ? 'Guardar energia' : j.a === 'z' ? 'Z-Move' : `${j.a === 't' ? 'Trocar para ' : ''}${nome(l, j.i)}`}</b>`); window.PvPVivo.jogar(j);
}

/* ---------- A rodada acontecendo ---------- */
const DUR = {entra: 700, troca: 900, def: 350, carga: 500, golpe: 1350, bloqueio: 700, cai: 900, sem: 500, tempo: 600, fim: 200};
function recebe(x) {
  p = x; if (!x.novo) { if (!tocando) comandos(); return 0; }
  const ev = x.eventos.slice(), g = ++geracao; fila = ev; tocando = true; V.oculto = [false, false]; let ms = 0; const c = $('.du-cmd'); c.innerHTML = '<p class="du-esp">Rodada acontecendo…</p>';
  const an = () => { if (g !== geracao || !el?.isConnected) return; const o = fila.shift(); if (!o) { V = foto(p.estado); for (const l of [0, 1]) { hud(l); peca(l); } fila = []; tocando = false; comandos(); return; } evento(o); setTimeout(an, DUR[o.k] || 300); };
  for (const o of ev) ms += DUR[o.k] || 300; an(); return ms + 200;
}
function evento(o) {
  const l = o.l, q = l == null ? null : p.estado.t[l][V.at[l]], n = l == null ? '' : `<b>${esc(p.nicks[l])}</b>`, pk = q ? `<b>${E(q.n).nome}</b>` : '';
  if (o.k === 'entra' || o.k === 'troca') { V.at[l] = o.i; V.deseq[l] = 0; peca(l, true); hud(l); const [x, y] = centro(l); FX.queda(x, y); diz(`${n} ${o.k === 'troca' ? 'trocou para' : 'colocou'} <b>${nome(l, o.i)}</b>`); }
  else if (o.k === 'def') { const c = $('.p' + meu(l)); c.classList.add('guarda'); diz(`${pk} está se defendendo`); if (!o.v) diz(`${pk} tentou se defender de novo, mas cansou`); }
  else if (o.k === 'carga') { V.en[l] = o.en; hud(l); FX.cura(...centro(l)); numero(l, '+2 energia', 'en'); diz(`${pk} guardou energia`); }
  else if (o.k === 'golpe') {
    const d = 1 - l, a = centro(l), b = centro(d), c = $('.p' + meu(l)), v = $('.p' + meu(d)), ga = geracao; V.en[l] = o.en; if (o.z) V.z[l] = 0; V.deseq[d] = 0; hud(l); c.classList.add('ataca'); setTimeout(() => c.classList.remove('ataca'), 450);
    if (o.z) { const z = $('.du-vs'); z.hidden = false; z.style.setProperty('--t', cor(o.tipo)); z.textContent = 'Z-MOVE'; setTimeout(() => { z.hidden = true; }, 900); }
    FX.golpe(o.tipo, ...a, ...b, o.z ? (calmo.matches ? 1700 : 1800) : o.poder, !!o.fis); const ef = efic(o.ef);
    diz(`${pk} usou <b>${esc(o.nome)}</b>${o.ef === 0 ? ', mas não fez efeito' : o.def ? ', e a defesa segurou parte' : ef[1] === 'bom' ? ', super eficaz!' : ef[1] === 'ruim' ? ', pouco eficaz' : ''}`);
    setTimeout(() => { if (ga !== geracao || !el?.isConnected) return; V.hp[d][V.at[d]] = o.hp; hud(d); v.classList.remove('leva'); void v.offsetWidth; if (o.v) v.classList.add('leva'); numero(d, o.v ? '−' + nf(o.v) : 'Sem efeito', ef[1] === 'bom' ? 'cr' : ''); }, 420);
  }
  else if (o.k === 'bloqueio') { V.en[l] = o.en; if (o.deseq) V.deseq[1 - l] = 1; hud(0); hud(1); numero(l, '+1 energia', 'en'); diz(o.deseq ? `Boa defesa! ${esc(E(p.estado.t[1 - l][V.at[1 - l]].n).nome)} ficou desequilibrado e sofre 20% a mais na próxima` : `${pk} segurou o golpe e ganhou energia`); }
  else if (o.k === 'cai') { V.en[l] = o.en; hud(l); $('.p' + meu(l)).classList.add('caiu'); FX.queda(...centro(l)); diz(`${pk} caiu`); }
  else if (o.k === 'sem') diz(`${pk} caiu antes de agir`); else if (o.k === 'tempo') diz(`O tempo de ${n} acabou nesta rodada`);
}
window.PvPVivo.registrar('duelo', {nome: 'Duelo de Treinadores', sub: 'Você comanda, ao vivo', abre(c, x) { abre(c, x); $('.du-cmd').onclick = clique; }, recebe, fecha,
  regras: `<ol><li>Cada um leva 3 pokémons, com 3 golpes cada. Um luta por vez.</li><li>A cada rodada, os dois escolhem em segredo, em ${R.prazo} segundos. As escolhas aparecem juntas.</li><li><b>Atacar</b>: golpes fortes gastam energia. O mais rápido bate primeiro.</li><li><b>Defender</b>: segura 75% do dano e dá energia se vier golpe. Defender um golpe forte desequilibra quem atacou. Repetir seguido enfraquece.</li><li><b>Guardar energia</b>: ganha 2, mas sofre 25% a mais na rodada.</li><li><b>Trocar</b>: quem entra leva o golpe, então entre com a raça que resiste.</li><li><b>Z-Move</b>: uma vez por partida, gasta ${R.R.Z} de energia e passa por quase toda defesa.</li></ol><p class="pr-s">Vence quem derrubar os 3 do outro. Quem perder o prazo duas rodadas seguidas perde a partida.</p>`});
})();
