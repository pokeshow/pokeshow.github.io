/* Arena Tática: regras e contas. Só contas, sem tela, sem relógio e sem internet.
   O mesmo arquivo roda na página dos dois jogadores e no servidor, que repete as jogadas para decidir o vencedor. Por isso:
   nada de Math.random nem de funções que mudam entre navegadores (pow, log). Só soma, multiplicação, divisão e arredondamento.
   Não existe sorte no golpe: o número que a tela promete é o que acontece. */
(function (raiz) {
'use strict';
const M = raiz.PvPMotor, B = raiz.VivoBase;
const R = {                              // todos os números da regra ficam aqui
  MIN: 3, TIME: 4, ACOES: 2, META: 6, TURNOS: 80, AUSENTE: 2, PRAZO: 45, FILAS: [2, 3, 4],
  ENERGIA_INI: 1, SEGUNDO: 0, ENERGIA_MAX: 4,   // SEGUNDO: quantos pokémons de quem joga depois começam com 1 a mais (0: já fica meio a meio sem isso)
        // cada pokémon ganha 1 no começo da vez, e mais 1 quando defende
  VIDA: [110, 1.2], BASE: 23, RACA: 1.25, RAZAO: [.6, 1.7],
  EF: {0: 0, .25: .5, .5: .7, 1: 1, 2: 1.5, 4: 2},
  CASA: 1.25, Z: 1.5, GUARDA: .5,
  // a classe sai do poder do golpe na Pokedex: quem escolhe os três golpes troca força por alcance e por energia
  CLASSES: [{nome: 'Ágil', ate: 49, x: .8, custo: 0, mais: 1}, {nome: 'Rápido', ate: 79, x: 1, custo: 0, mais: 0}, {nome: 'Forte', ate: 299, x: 1.55, custo: 2, mais: 0}, {nome: 'Supremo', ate: 1e9, x: 2.4, custo: 4, mais: 0}],
  DISTANTE: [0, 1.25, 1.15, 1.05, .98]        // quem precisa chegar perto bate mais forte
};
const PASSIVAS = {                       // texto da regra nesta arena. "golpe" = ativa quando o Forte acerta; "sempre" = vale o tempo todo
  Burn: ['golpe', 'O alvo perde 6% da vida no começo de 3 turnos'], Poison: ['golpe', 'O alvo perde 4% da vida no começo de 5 turnos'],
  'Leech Seed': ['golpe', 'Por 3 turnos, 5% da vida do alvo passa para ele'], Freeze: ['golpe', 'O alvo não anda no próximo turno'],
  Paralyze: ['golpe', 'O alvo anda 2 casas a menos por 2 turnos'], Confusion: ['golpe', 'O alvo causa metade do dano no próximo turno'],
  Fear: ['golpe', 'O alvo é empurrado 1 casa e causa 25% menos no próximo turno'], 'Rock Smash': ['golpe', 'O alvo recebe 25% mais dano por 2 turnos'],
  Whirlwind: ['golpe', 'Empurra o alvo até 3 casas para longe'], Charm: ['golpe', 'Puxa o alvo até 3 casas para perto'],
  Assurance: ['golpe', 'Causa mais dano quanto menos vida o alvo tem, até 50% a mais'], Dig: ['sempre', 'Desvia do primeiro Forte ou Supremo que receber'],
  'Rain Dance': ['sempre', 'Os aliados a até 2 casas causam 10% mais dano'], Swarm: ['sempre', 'Causa 15% mais dano'], Intimidate: ['sempre', 'Inimigos a até 2 casas causam 15% menos dano'],
  'Iron Defense': ['sempre', 'Recebe 15% menos dano'], 'Rocky Helmet': ['sempre', 'Devolve 20% do dano a quem bate encostado'], Recover: ['sempre', 'Recupera 6% da vida no começo do turno se estiver abaixo da metade']
};
const arred = x => Math.floor(x + .5 + 1e-9), casas = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const centro = (x, y) => (x === 3 || x === 4) && (y === 4 || y === 5);
const serve = e => !!e && Array.isArray(e.golpes) && e.golpes.length > 0;

const classe = poder => R.CLASSES.findIndex(c => poder <= c.ate);
/* Os golpes e os atributos igualados vêm da base (vivo-base.js), iguais aos do Duelo. Aqui só entram a classe e a ordem */
const golpesDe = (e, nomes, nivel) => B.golpes(e, nomes, nivel).map(g => ({nome: g.nome, tipo: g.tipo, fis: g.fis, c: classe(g.poder)})).sort((a, b) => a.c - b.c || (a.nome < b.nome ? -1 : 1));
function ficha(e, nomes, nivel) {                      // atributos já igualados, para a tela e para a luta
  const s = B.atributos(e, 100), veloz = s[5];
  return {vida: arred(R.VIDA[0] + s[0] * R.VIDA[1]), s, anda: 2 + (veloz >= 70 ? 1 : 0) + (veloz >= 100 ? 1 : 0) + (e.alcance === 1 ? 1 : 0), alcance: e.alcance, golpes: golpesDe(e, nomes, nivel), passiva: e.passiva && PASSIVAS[e.passiva[0]] ? e.passiva[0] : null};
}

/* ---------- Começo ---------- */
/* Nivelada por baixo: o menor nível entre todos os pokémons da partida vale para os dois lados. Vida e dano crescem juntos com ele, então o equilíbrio é o mesmo em qualquer nível */
const escala = nivel => (nivel + 50) / 150;
function criar(cat, times, r0) {
  let semente = r0; if (!Number.isInteger(semente)) { semente = 7; for (const t of times) for (const p of t || []) semente = (Math.imul(semente, 31) + p.n) | 0; }
  const rnd = M.semente(semente), U = [], nivel = B.nivel(times), k = escala(nivel);
  times.forEach((t, lado) => { const time = (t || []).filter(p => serve(cat.por[p.n])).slice(0, R.TIME), certo = p => R.FILAS.includes(p.f) && Number.isInteger(p.k) && M.existe(p.k, M.META + p.f), todas = time.every(certo) && new Set(time.map(p => p.f + ',' + p.k)).size === time.length;
    time.forEach((p, i) => {
    const e = cat.por[p.n], f = ficha(e, p.g, nivel), [x, y] = M.casaXY(lado, todas ? p.f : 3, todas ? p.k : 2 + i);
    U.push({id: lado * R.TIME + i, lado, n: p.n, shiny: !!p.shiny, tipos: e.tipos, alcance: f.alcance, anda: f.anda, s: f.s, max: arred(f.vida * k), hp: arred(f.vida * k), golpes: f.golpes, passiva: f.passiva,
      x, y, en: R.ENERGIA_INI + (lado && i < R.SEGUNDO ? 1 : 0), ef: {}, guarda: false, cava: f.passiva === 'Dig', dano: 0, abates: 0});
  }); });
  // pedras e casas de energia: espelhadas, para os dois lados terem o mesmo tabuleiro
  const pedras = [], energia = [], usado = new Set(), livre = []; for (let y = 5; y < 7; y++) for (let x = 0; x < 8; x++) if (M.existe(x, y) && !centro(x, y)) livre.push([x, y]);
  const sorteia = () => { for (;;) { const c = livre[Math.floor(rnd() * livre.length)], k = c.join(); if (!usado.has(k)) { usado.add(k); return c; } } };
  for (let i = 0; i < 2; i++) { const [x, y] = sorteia(); pedras.push([x, y], [7 - x, 9 - y]); }
  const racas = [0, 1].map(l => [...new Set(U.filter(u => u.lado === l).flatMap(u => u.golpes.map(g => g.tipo)))]), comuns = racas[0].filter(t => racas[1].includes(t)), todas = [...new Set(racas.flat())];
  for (let i = 0; i < 2 && todas.length; i++) { const l = comuns.length > i ? comuns : todas, t = l[Math.floor(rnd() * l.length)], [x, y] = sorteia(); energia.push([x, y, t], [7 - x, 9 - y, t]); }
  const E = {nivel, U, pedras, energia, n: 0, pontos: [0, 0], z: [true, true], sumiu: [0, 0], fim: null};
  if (!vivos(E, 0).length || !vivos(E, 1).length) acabar(E, vivos(E, 0).length ? 0 : vivos(E, 1).length ? 1 : -1, 'vazio');
  return E;
}
const vivos = (E, l) => E.U.filter(u => u.lado === l && u.hp > 0), vez = E => E.n % 2, em = (E, x, y) => E.U.find(u => u.hp > 0 && u.x === x && u.y === y);
const acoes = E => E.n === 0 ? 1 : R.ACOES;   // quem começa tem uma ação só na primeira vez
const pedra = (E, x, y) => E.pedras.some(p => p[0] === x && p[1] === y), vaga = (E, x, y) => M.existe(x, y) && !pedra(E, x, y) && !em(E, x, y);
function acabar(E, v, motivo) { E.fim = {vence: v, motivo}; }

/* ---------- Andar e bater ---------- */
const passos = u => u.ef.gelo ? 0 : Math.max(1, u.anda - (u.ef.raio ? 2 : 0));
function alcanca(E, u) {                 // casas onde ele pode parar. Passa por aliados; inimigos e pedras fecham o caminho
  const d = new Map([[u.y * 8 + u.x, 0]]), q = [[u.x, u.y]], max = passos(u), sai = [{x: u.x, y: u.y, d: 0}];
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i], k = d.get(y * 8 + x); if (k >= max) continue;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = x + a, Y = y + b; if (!M.existe(X, Y) || d.has(Y * 8 + X) || pedra(E, X, Y)) continue; const o = em(E, X, Y); if (o && o.lado !== u.lado) continue;
      d.set(Y * 8 + X, k + 1); q.push([X, Y]); if (!o) sai.push({x: X, y: Y, d: k + 1}); } }
  return sai;
}
/* O dano exato de um golpe, com o atacante na casa "de". É a mesma função para a previsão da tela e para a luta */
function previsto(E, u, g, a, de, z) {
  de = de || u; const G = u.golpes[g], ef = R.EF[M.mult(G.tipo, a.tipos)] ?? 1; if (!ef) return {v: 0, ef, nada: true};
  if (a.cava && G.c > 1 && !z) return {v: 0, ef, desvia: true};
  const r = Math.min(R.RAZAO[1], Math.max(R.RAZAO[0], u.s[G.fis ? 1 : 3] / a.s[G.fis ? 2 : 4])), aliado = E.U.some(v => v !== u && v.hp > 0 && v.lado === u.lado && v.passiva === 'Rain Dance' && casas(v, de) <= 2), medo = E.U.some(v => v.hp > 0 && v.lado !== u.lado && v.passiva === 'Intimidate' && casas(v, de) <= 2);
  let v = R.BASE * R.CLASSES[G.c].x * r * ef * (u.tipos.includes(G.tipo) ? R.RACA : 1) * R.DISTANTE[u.alcance];
  v *= escala(E.nivel);
  if (E.energia.some(c => c[0] === de.x && c[1] === de.y && c[2] === G.tipo)) v *= R.CASA;
  if (z) v *= R.Z; if (aliado) v *= 1.1; if (medo) v *= .85; if (u.passiva === 'Swarm') v *= 1.15; if (u.ef.confuso) v *= .5; if (u.ef.medo) v *= .75;
  if (u.passiva === 'Assurance' && G.c === 2) v *= 1 + .5 * (1 - a.hp / a.max);
  if (a.guarda) v *= R.GUARDA; if (a.ef.quebra) v *= 1.25; if (a.passiva === 'Iron Defense') v *= .85;
  return {v: Math.max(1, arred(v)), ef};
}
const alcance = (u, g) => u.alcance + R.CLASSES[u.golpes[g].c].mais, custo = (u, g) => R.CLASSES[u.golpes[g].c].custo;
function ferir(E, log, a, v, autor, info) {
  const real = Math.min(v, a.hp); a.hp -= real; if (autor) autor.dano += real; log.push({k: 'dano', d: a.id, a: autor ? autor.id : -1, v, hp: a.hp, ...info});
  if (a.hp <= 0) { if (autor && autor.lado !== a.lado) autor.abates++; log.push({k: 'cai', d: a.id}); }
}
function curar(log, u, v) { const r = Math.min(arred(v), u.max - u.hp); if (r > 0) { u.hp += r; log.push({k: 'cura', d: u.id, v: r, hp: u.hp}); } }
function empurra(E, log, u, a, n, puxa) {      // em linha, casa por casa, até bater em algo
  let foi = false; for (let i = 0; i < n; i++) { const s = puxa ? -1 : 1, dx = Math.sign(a.x - u.x) * s, dy = Math.sign(a.y - u.y) * s; if (puxa && casas(u, a) <= 1 || !vaga(E, a.x + dx, a.y + dy)) break; a.x += dx; a.y += dy; foi = true; }
  if (foi) log.push({k: 'move', d: a.id, x: a.x, y: a.y, forca: 1});
}
const DURA = {Burn: ['queima', 3], Poison: ['veneno', 5], 'Leech Seed': ['semente', 3], Freeze: ['gelo', 1], Paralyze: ['raio', 2], Confusion: ['confuso', 1], Fear: ['medo', 1], 'Rock Smash': ['quebra', 2]};
function passiva(E, log, u, a) {
  const p = u.passiva; if (!p || PASSIVAS[p][0] !== 'golpe' || a.hp <= 0) return; if (p !== 'Assurance') log.push({k: 'passiva', a: u.id, d: a.id, p});
  if (DURA[p]) { const [k, t] = DURA[p]; a.ef[k] = {t, de: u.id}; log.push({k: 'efeito', d: a.id, ef: k}); }
  if (p === 'Fear') empurra(E, log, u, a, 1); else if (p === 'Whirlwind') empurra(E, log, u, a, 3); else if (p === 'Charm') empurra(E, log, u, a, 3, true);
}
/* Uma ação é UMA coisa só: andar {p, x, y}, ou atacar {p, g, a, z}, ou defender {p, g: -1}.
   O mesmo pokémon pode andar e atacar na mesma vez, em qualquer ordem, e gasta as duas ações. Repetir a mesma coisa com ele, não.
   "usados" guarda o que cada um já fez nesta vez: "3m" = o 3 andou, "3a" = o 3 atacou ou defendeu */
const pode = (u, faz, usados) => u.hp > 0 && !usados.has(u.id + faz);
const destinos = (E, u) => alcanca(E, u).filter(c => c.x !== u.x || c.y !== u.y);
const sobrou = (E, l, usados) => vivos(E, l).some(u => pode(u, 'a', usados) || pode(u, 'm', usados) && destinos(E, u).length > 0);
function ordem(E, log, o, usados) {
  const u = E.U.find(v => v.id === o.p), faz = o.g == null ? 'm' : 'a'; if (!u || u.lado !== vez(E) || !pode(u, faz, usados)) throw Error('ilegal: pokémon');
  if (faz === 'm') { if (!destinos(E, u).some(c => c.x === o.x && c.y === o.y)) throw Error('ilegal: casa'); usados.add(u.id + 'm'); u.x = o.x; u.y = o.y; log.push({k: 'move', d: u.id, x: u.x, y: u.y}); return; }
  if (o.x != null || o.y != null) throw Error('ilegal: uma coisa por ação'); usados.add(u.id + 'a');
  if (o.g === -1) { u.guarda = true; u.en = Math.min(R.ENERGIA_MAX, u.en + 1); log.push({k: 'guarda', d: u.id}); return; }
  const a = E.U.find(v => v.id === o.a), z = o.z === 1, g = o.g; if (!Number.isInteger(g) || !u.golpes[g] || !a || a.hp <= 0 || a.lado === u.lado || casas(u, a) > alcance(u, g)) throw Error('ilegal: alvo');
  if (u.en < custo(u, g)) throw Error('ilegal: energia'); if (z && !E.z[u.lado]) throw Error('ilegal: z');
  const G = u.golpes[g], p = previsto(E, u, g, a, u, z), perto = casas(u, a) === 1; u.en -= custo(u, g); if (z) E.z[u.lado] = false;
  log.push({k: 'golpe', a: u.id, d: a.id, g: G.nome, c: G.c, tipo: G.tipo, fis: G.fis, z, desvia: !!p.desvia, nada: !!p.nada});
  if (p.desvia) { a.cava = false; return; } if (p.nada) return;
  ferir(E, log, a, p.v, u, {ef: p.ef, tipo: G.tipo, g: G.nome});
  if (a.passiva === 'Rocky Helmet' && perto) ferir(E, log, u, Math.max(1, arred(p.v * .2)), a, {p: 'Rocky Helmet', tipo: 'ROCK'});
  if (G.c === 2 && u.hp > 0) passiva(E, log, u, a);
}
function comeco(E, log) {                // o que acontece quando a vez chega
  const l = vez(E); for (const u of vivos(E, l)) {
    u.guarda = false; u.en = Math.min(R.ENERGIA_MAX, u.en + 1);
    if (u.passiva === 'Recover' && u.hp < u.max / 2) curar(log, u, u.max * .06);
    for (const [k, pc, t] of [['queima', .06, 'FIRE'], ['veneno', .04, 'POISON'], ['semente', .05, 'GRASS']]) if (u.ef[k] && u.hp > 0) { const v = Math.max(1, arred(u.max * pc)), de = E.U.find(x => x.id === u.ef[k].de); ferir(E, log, u, v, de, {p: k, tipo: t}); if (k === 'semente' && de.hp > 0) curar(log, de, v); }
  }
}
const sobra = (E, l) => E.U.reduce((s, u) => s + (u.lado === l && u.hp > 0 ? arred(1000 * u.hp / u.max) : 0), 0);
/* Uma vez inteira. j = {o: [ordens]} ou {t: 1}, tempo esgotado: os primeiros da fila só defendem. Joga erro se a jogada não vale, e aí E não serve mais */
function jogar(E, j) {
  const log = [], l = vez(E); if (E.fim) throw Error('ilegal: acabou'); if (!j || typeof j !== 'object') throw Error('ilegal: jogada');
  if (j.t) { log.push({k: 'tempo', l}); if (++E.sumiu[l] >= R.AUSENTE) { acabar(E, 1 - l, 'ausente'); return log; } const us = new Set(); for (const u of vivos(E, l).slice(0, acoes(E))) ordem(E, log, {p: u.id, g: -1}, us); }
  else {
    if (!Array.isArray(j.o) || j.o.length > acoes(E)) throw Error('ilegal: ações'); E.sumiu[l] = 0; const usados = new Set();
    for (const o of j.o) { if (!o || typeof o !== 'object') throw Error('ilegal: ordem'); ordem(E, log, o, usados); if (!vivos(E, 0).length || !vivos(E, 1).length) break; }
  }
  for (const u of vivos(E, l)) for (const k of Object.keys(u.ef)) if (--u.ef[k].t <= 0) { delete u.ef[k]; log.push({k: 'fim', d: u.id, ef: k}); }
  const checa = () => { const a = vivos(E, 0).length, b = vivos(E, 1).length; if (!a || !b) { acabar(E, a ? 0 : b ? 1 : -1, 'caiu'); return true; } };
  if (checa()) return log;
  const c = [0, 1].map(k => vivos(E, k).filter(u => centro(u.x, u.y)).length);
  if (c[l] > c[1 - l]) { E.pontos[l]++; log.push({k: 'ponto', l, v: E.pontos[l]}); if (E.pontos[l] >= R.META) { acabar(E, l, 'centro'); return log; } }
  if (++E.n >= R.TURNOS) { const p = E.pontos[0] - E.pontos[1] || sobra(E, 0) - sobra(E, 1); acabar(E, p > 0 ? 0 : p < 0 ? 1 : -1, 'limite'); return log; }
  log.push({k: 'vez', l: vez(E)}); comeco(E, log); checa(); return log;
}
const copia = E => JSON.parse(JSON.stringify(E));
/* Jogada que não vale é derrota de quem mandou, porque a página nunca deixa montar uma */
function aplicar(E0, jogadas) {
  const E = copia(E0), l = vez(E); try { return {estado: E, eventos: jogar(E, jogadas[l])}; }
  catch (e) { if (!/^ilegal/.test(e.message)) throw e; const F = copia(E0); acabar(F, 1 - l, 'ilegal'); return {estado: F, eventos: []}; }
}

/* ---------- Computador, para o treino ---------- */
function ameaca(E, u) { let s = 0; for (const v of vivos(E, 1 - u.lado)) { let m = 0; for (let g = 0; g < v.golpes.length; g++) if (v.en + 1 >= custo(v, g) && casas(u, v) <= alcance(v, g) + passos(v)) m = Math.max(m, previsto(E, v, g, u, v).v); s = Math.max(s, m); } return s; }
function valor(E, l) {
  let s = 0; for (const u of E.U) { if (u.hp <= 0) continue; const k = u.lado === l ? 1 : -1, d = Math.max(Math.abs(u.x - 3.5), Math.abs(u.y - 4.5)) - .5; s += k * (45 + 100 * u.hp / u.max - 5 * d - (u.ef.queima || u.ef.veneno || u.ef.semente ? 8 : 0) - (u.ef.gelo || u.ef.confuso ? 6 : 0)); }
  for (const u of vivos(E, l)) { const a = ameaca(E, u) * (u.guarda ? .5 : 1); s -= a >= u.hp ? 22 : 12 * a / u.max; }
  const c = [0, 1].map(k => vivos(E, k).filter(u => centro(u.x, u.y)).length); s += 11 * (c[l] - c[1 - l]) + (c[l] > c[1 - l] ? 12 + 5 * E.pontos[l] + (E.pontos[l] + 1 >= R.META ? 1000 : 0) : c[l] < c[1 - l] ? -6 * E.pontos[1 - l] : 0);
  return s;
}
function computador(E0, nivel, rnd) {    // nivel 0 fácil, 1 normal, 2 difícil. Devolve a jogada {o: [...]}
  const l = vez(E0), erro = [30, 9, 0][nivel] || 0, treme = () => erro ? (rnd() - .5) * erro : 0;
  // melhor ataque ou defesa de "u" de onde ele está. "fora" é a parte da nota que a situação depois do golpe não mostra
  const bate = (E, u) => { u.guarda = true; let m = {o: {p: u.id, g: -1}, v: valor(E, l) + treme(), fora: 0}; u.guarda = false; const base = valor(E, l);
    for (const a of vivos(E, 1 - l)) for (let g = 0; g < u.golpes.length; g++) { if (u.en < custo(u, g) || casas(u, a) > alcance(u, g)) continue; const c = u.golpes[g].c; for (const z of E.z[l] && nivel ? [0, 1] : [0]) {
      const p = previsto(E, u, g, a, u, !!z), v = Math.min(p.v, a.hp), mata = v >= a.hp, fora = (p.desvia ? 9 : 0) + (c === 2 && !mata && u.passiva ? 8 : 0) - [0, 0, 6, 14][c] - (z ? 22 : 0), nota = base + 100 * v / a.max + (mata ? 45 + ameaca(E, u) / u.max * 6 : 0) + fora + treme(); if (nota > m.v) m = {o: {p: u.id, g, a: a.id, ...(z && {z: 1})}, v: nota, fora}; } }
    return m; };
  const uma = (E, usados) => { let m = null; for (const u of vivos(E, l)) { const x0 = u.x, y0 = u.y;
    if (pode(u, 'm', usados)) { for (const c of destinos(E, u)) { u.x = c.x; u.y = c.y; const v = valor(E, l) + treme(); if (!m || v > m.v) m = {o: {p: u.id, x: c.x, y: c.y}, v, fora: 0}; } u.x = x0; u.y = y0; }
    if (pode(u, 'a', usados)) { const b = bate(E, u); if (!m || b.v > m.v) m = b; } } return m; };
  const E = copia(E0), us = new Set(), a = uma(E, us); if (!a) return {o: []}; if (acoes(E) < 2) return {o: [a.o]};
  const F = copia(E); ordem(F, [], a.o, us); if (!vivos(F, 1 - l).length || !vivos(F, l).length) return {o: [a.o]};
  const b = uma(F, us); let o = b ? [a.o, b.o] : [a.o], v = b ? b.v + a.fora : a.v;
  // ou andar e bater com o mesmo
  for (const u of vivos(E, l)) { const x0 = u.x, y0 = u.y; for (const c of destinos(E, u)) { u.x = c.x; u.y = c.y; const d = bate(E, u); if (d.v > v) { v = d.v; o = [{p: u.id, x: c.x, y: c.y}, d.o]; } } u.x = x0; u.y = y0; }
  return {o};
}
const NUMERO = v => String(v).replace('.', ',');
function sobreGolpe(g) {                 // para a tela que escolhe os golpes. g = golpe da base {poder} ou da Pokedex [nome, nível, poder...]
  const c = R.CLASSES[classe(Array.isArray(g) ? g[2] : g.poder)], extra = c.mais ? 'alcança 1 casa a mais' : c.nome === 'Forte' ? 'ativa a passiva' : '';
  return {classe: c.nome, custo: c.custo, resumo: `Força ${NUMERO(c.x)}, ${c.custo ? `gasta ${c.custo} de energia` : 'de graça'}${extra ? ', ' + extra : ''}`};
}
raiz.TaticaMotor = {REGRAS: R, PASSIVAS, serve, classe, golpesDe, ficha, criar, jogar, aplicar, copia, vez, acoes, vivos, em, centro, casas, passos, alcanca, destinos, pode, sobrou, ordem, alcance, custo, previsto, computador};
(raiz.VivoModos ??= {}).tatica = {versao: '2', min: R.MIN, max: R.TIME, casas: true, filas: R.FILAS, junto: false, prazo: R.PRAZO, preparar: criar, aplicar, golpe: sobreGolpe,
  bot: (E, lado, rnd, nivel = 1) => computador(E, nivel, rnd)};
})(typeof window === 'undefined' ? globalThis : window);
