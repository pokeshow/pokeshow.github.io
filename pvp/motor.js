/* Motor de PvP do PokeIdle: cálculos e luta. Só contas, sem tela e sem internet.
   Regras da "Wiki Completa.txt". O que a Wiki não diz fica em SUPOSTO, num lugar só. */
(function (raiz) {
'use strict';
const SUPOSTO = {
  FILEIRAS: [6, 8, 8, 4, 4],     // 30 casas em 5 fileiras; larguras conferidas nos prints do tabuleiro
  PASSO: 260,                    // ms por casa: é o passo da hunt; o do PvP não está na Wiki
  TETO: 300000                   // ms: a Wiki só diz que o teto é menor que 10 minutos
};
const LARG = 8, MEIO = (LARG - 1) / 2, META = SUPOSTO.FILEIRAS.length, ALT = META * 2;
const POT = [1, 1.05, 1.1, 1.25, 2], EXPO = [.95, .8, .8, .8, .8, .95];
const EF = {NORMAL:'ROCK.5 GHOST0 STEEL.5',FIRE:'FIRE.5 WATER.5 GRASS2 ICE2 BUG2 ROCK.5 DRAGON.5 STEEL2',WATER:'FIRE2 WATER.5 GRASS.5 GROUND2 ROCK2 DRAGON.5',GRASS:'FIRE.5 WATER2 GRASS.5 POISON.5 GROUND2 FLYING.5 BUG.5 ROCK2 DRAGON.5 STEEL.5',ELECTRIC:'WATER2 GRASS.5 ELECTRIC.5 GROUND0 FLYING2 DRAGON.5',ICE:'FIRE.5 WATER.5 GRASS2 ICE.5 GROUND2 FLYING2 DRAGON2 STEEL.5',FIGHTING:'NORMAL2 ICE2 POISON.5 FLYING.5 PSYCHIC.5 BUG.5 ROCK2 GHOST0 DARK2 STEEL2 FAIRY.5',POISON:'GRASS2 POISON.5 GROUND.5 ROCK.5 GHOST.5 STEEL0 FAIRY2',GROUND:'FIRE2 GRASS.5 ELECTRIC2 POISON2 FLYING0 BUG.5 ROCK2 STEEL2',FLYING:'GRASS2 ELECTRIC.5 FIGHTING2 BUG2 ROCK.5 STEEL.5',PSYCHIC:'FIGHTING2 POISON2 PSYCHIC.5 DARK0 STEEL.5',BUG:'FIRE.5 GRASS2 FIGHTING.5 POISON.5 FLYING.5 PSYCHIC2 GHOST.5 DARK2 STEEL.5 FAIRY.5',ROCK:'FIRE2 ICE2 FIGHTING.5 GROUND.5 FLYING2 BUG2 STEEL.5',GHOST:'NORMAL0 PSYCHIC2 GHOST2 DARK.5',DRAGON:'DRAGON2 STEEL.5 FAIRY0',DARK:'FIGHTING.5 PSYCHIC2 GHOST2 DARK.5 FAIRY.5',STEEL:'FIRE.5 WATER.5 ELECTRIC.5 ICE2 ROCK2 STEEL.5 FAIRY2',FAIRY:'FIRE.5 FIGHTING2 POISON.5 DRAGON2 DARK2 STEEL.5'};
const TIPOS = Object.keys(EF), TAB = {};
for (const a of TIPOS) { TAB[a] = {}; for (const d of TIPOS) { const m = EF[a].match(new RegExp('\\b' + d + '(2|\\.5|0)')); TAB[a][d] = m ? +m[1] : 1; } }
const mult = (a, ds) => ds.reduce((m, d) => m * TAB[a][d], 1);
const arred = x => Math.floor(x + .5 + 1e-9);

/* ---------- Cálculo do pokémon ---------- */
const lendario = e => e.selos.includes('LENDÁRIO') || e.selos.includes('MÍTICO');
const temShiny = e => e.shiny !== 'não';
const nivelPvP = n => n <= 150 ? n : arred(150 * Math.pow(n / 150, .45));
function stats(e, p, nivel) {          // p: {iv[6], ref[6], q, pot, shiny}
  const m = POT[p.pot - 1] * (p.shiny ? 3 : 1) * (p.semLenda || !lendario(e) ? 1 : 4);
  return e.stats.map((b, i) => arred((b + (p.ref ? p.ref[i] : 0) + 2 * p.iv[i]) * nivel / 100 * Math.pow(p.q, EXPO[i]) * m));
}
const soma = a => a.reduce((x, y) => x + y, 0);
const hpCombate = hp => Math.max(24, arred(hp * 12));
const PIOR = {iv: [1,1,1,1,1,1], q: .8, pot: 1, shiny: false, semLenda: true}, MELHOR = {iv: [32,32,32,32,32,32], q: 1.8, pot: 5, shiny: true, semLenda: true};
/* A Wiki explica a nota e o poder do ranking, mas não escreve a força. Esta conta foi achada pelos prints do jogo:
   soma dos seis stats no nível 100, em escala logarítmica de 0 a 1, com 4 casas. A régua é a mesma para todas as
   espécies: 408 e 8.552 são o pior e o melhor nascimento de um pokémon com 80 em todos os stats-base.
   O poder usa a força direto. A nota mede a força entre o pior e o melhor nascimento da própria espécie. */
const PISO = 408, TOPO = 8552;
const forca = (e, p) => +Math.min(1, Math.max(0, Math.log(soma(stats(e, p, 100)) / PISO) / Math.log(TOPO / PISO))).toFixed(4);
/* Piso da linhagem (Wiki: "evoluir sempre sobe a nota"): a forma evoluída, e a Mega, valem no mínimo a nota da forma
   anterior + 0,1. A forma anterior entra sem o refino: assim batem os dois prints do Electivire (5,871 e, com refino, 5,882).
   linhagem(dados) liga cada espécie à anterior; quem carrega o pokedex.json chama uma vez. */
const FORMAS = {4026: 25};             // formas regionais que são evolução de outra espécie, conferidas em print: Pikachu > Alolan Raichu
const antes = new WeakMap();
function linhagem(dados) {
  const por = {}; for (const d of dados) por[d.n] = d;
  for (const d of dados) { const a = por[d.pai || FORMAS[d.n] || (d.selos.includes('MEGA') ? d.base : 0)]; if (a && a !== d) antes.set(d, a); }
}
function nota(e, p) {                  // null = lendário ou mítico: o x4 passa do topo da régua, e o jogo mostra GLITCH
  if (lendario(e)) return null;
  const a = forca(e, PIOR), b = forca(e, MELHOR), n = 10 * (forca(e, {...p, semLenda: true}) - a) / (b - a);
  const v = antes.get(e), piso = v ? nota(v, {...p, ref: null}) : null;
  return Math.min(10, Math.max(0, n, piso == null ? 0 : piso + .1));
}
const ranking = (e, p, nivel) => arred(nivel * 10 * forca(e, p));   // no lendário e no mítico, leva o x4
const FAIXAS = ['Extremamente Fraco','Fraco','Mediano','Razoável','Bom','Forte','Poderoso','Mítico','Lendário','Divino'];
const COR_NOTA = ['#b0b5bc','#c94444','#f08830','#3a9a5c','#8ee4a8','#42ff9a','#c8b4ff','#d896ff','#ffb8dc','#ff7ec8'];   // uma cor por faixa
const faixa = n => n == null ? -1 : Math.max(0, Math.min(9, Math.ceil(n) - 1));
const rotuloQ = q => q < 1 ? 'Fraca' : q < 1.1 ? 'Comum' : q < 1.3 ? 'Incomum' : q < 1.5 ? 'Rara' : q <= 1.6 ? 'Épica' : 'Lendária';
const desconto = (e, iv) => (e.stats[5] <= 120 ? e.stats[5] / 20 : Math.min(7, 6 + (e.stats[5] - 120) / 40)) * iv / 32;

function sortear(e, rnd) {             // nascimento como numa captura
  rnd = rnd || Math.random;
  const r = rnd() * 100, F = [[5,.8,.9],[5,.9,1],[34,1,1.1],[20,1.1,1.2],[10,1.2,1.3],[10,1.3,1.4],[10,1.4,1.5],[5,1.5,1.6],[.67,1.7,1.8],[.33,1.8,1.8]];
  let ac = 0, f = F[2]; for (const x of F) { ac += x[0]; if (r < ac) { f = x; break; } }
  const k = rnd() * 100, pot = k < .005 ? 5 : k < .505 ? 4 : k < 5.505 ? 3 : k < 25.505 ? 2 : 1;
  return {iv: Array.from({length: 6}, () => 1 + Math.floor(rnd() * 32)), q: Math.round((f[1] + rnd() * (f[2] - f[1])) * 1000) / 1000, pot, shiny: false, ref: [0,0,0,0,0,0]};
}

/* ---------- Tabuleiro ---------- */
// y=0 é o fundo do lado B e y=9 o fundo do lado A. Casa do time: [fileira 0..4 a partir da frente, coluna 0..7]
const largura = y => SUPOSTO.FILEIRAS[y >= META ? y - META : META - 1 - y];
const existe = (x, y) => { if (y < 0 || y >= ALT || x < 0 || x >= LARG) return false; const s = (LARG - largura(y)) / 2; return x >= s && x < LARG - s; };
const casaXY = (lado, f, c) => lado === 0 ? [c, META + f] : [LARG - 1 - c, META - 1 - f];
function autoPosicao(esp) {            // corpo a corpo na frente, do meio para as pontas; atiradores pelo alcance
  const usado = new Set(), fila = {1: [0,1,2,3,4], 2: [1,2,3,4,0], 3: [2,3,1,4,0], 4: [3,4,2,1,0]};
  return esp.map(e => { if (!e) return null;
    for (const f of fila[e.alcance]) { const w = SUPOSTO.FILEIRAS[f], s = (LARG - w) / 2;
      const cs = Array.from({length: w}, (_, i) => s + i).sort((a, b) => Math.abs(a - MEIO) - Math.abs(b - MEIO) || a - b);
      for (const c of cs) if (!usado.has(f + ',' + c)) { usado.add(f + ',' + c); return [f, c]; } }
    return null; });
}

/* ---------- Luta ---------- */
const semente = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const dist = (a, b) => { const x = Math.abs(a.x - b.x), y = Math.abs(a.y - b.y); return Math.max(x, y) + .5 * Math.min(x, y); };
const diag = (a, b) => Math.min(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const casas = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

function lutador(m, lado, i, comMega) {
  const e = m.e, nv = nivelPvP(m.nivel), st = stats(e, m, nv), hp = arred(hpCombate(st[0]) * 1.5), des = 1 - desconto(e, m.iv[5]) / 100;
  const golpes = e.golpes.filter(g => g[1] <= m.nivel).map(g => ({nome: g[0], poder: g[2], cd: g[3] * 1000 * des, fis: g[4] === 'F', tipo: g[5], falta: 0, usado: false}));
  if (m.z && e.tipos.includes(m.z)) golpes.push({nome: 'Z-Move ' + m.z, poder: m.zIni ? 900 : 1800, cd: 60000 * des, fis: !!m.zFis, tipo: m.z, falta: 0, z: true});
  const [x, y] = casaXY(lado, m.casa[0], m.casa[1]);
  return {id: lado * 5 + i, lado, i, e, nv, st, max: hp, hp, x, y, golpes, alcance: e.alcance,
    basico: {nome: 'Investida', poder: 30, cd: 2000 - 10 * m.iv[5], fis: true, falta: 0, basico: true},
    pausa: 0, intervalo: Math.max(400, 900 - 10 * m.iv[5]), anda: 0, alvo: null, ef: {}, bonus: 0, defesa: 0,
    passiva: e.passiva ? e.passiva[0] : null, menor: e.total <= 500 && !e.selos.includes('MEGA') && !comMega.has(e.n),
    curaPronta: true, dano: 0, recebido: 0, cura: 0, abates: 0, melhor: null};
}

function lutar(A, B, opc) {            // A, B: listas de {e, nivel, iv, ref, q, pot, shiny, z, zFis, casa}
  opc = opc || {};
  const rnd = semente(opc.semente == null ? 1 : opc.semente), log = opc.log ? [] : null, comMega = opc.comMega || new Set();
  const U = [...A.map((m, i) => lutador(m, 0, i, comMega)), ...B.map((m, i) => lutador(m, 1, i, comMega))];
  const ini = log && U.map(u => ({id: u.id, lado: u.lado, n: u.e.n, x: u.x, y: u.y, max: u.max, nv: u.nv}));
  const DT = 10; let t = 0;
  const reg = o => { if (log) { o.t = t; log.push(o); } };
  const vivos = l => U.filter(u => u.lado === l && u.hp > 0), livre = (x, y) => existe(x, y) && !U.some(u => u.hp > 0 && u.x === x && u.y === y);

  function ferir(alvo, v, autor, info) {
    if (alvo.hp <= 0) return 0;
    v = Math.max(1, arred(v)); const real = Math.min(v, alvo.hp); alvo.hp -= real; alvo.recebido += real;
    if (autor) autor.dano += real;
    reg({k: 'dano', a: autor ? autor.id : -1, d: alvo.id, v, hp: alvo.hp, ...info});
    if (alvo.hp <= 0) { if (autor && autor.lado !== alvo.lado) autor.abates++; else if (autor && info.conf) autor.abates++; reg({k: 'cai', d: alvo.id, a: autor ? autor.id : -1}); }
    return v;
  }
  const curar = (u, v, de) => { const r = Math.min(arred(v), u.max - u.hp); if (r > 0) { u.hp += r; de.cura += r; reg({k: 'cura', d: u.id, a: de.id, v: r, hp: u.hp}); } return r; };
  const piso = x => Math.max(.5, x);
  function pertinho(u, lista) {        // passo reto 1, diagonal 1,5; empate: menos diagonais, alvo atual, sorteio
    let m = null, md, mg, n = 0;
    for (const v of lista) { const d = dist(u, v), g = diag(u, v);
      if (!m || d < md || d === md && g < mg) { m = v; md = d; mg = g; n = 1; }
      else if (d === md && g === mg) { if (u.alvo === v) { m = v; n = 1e9; } else if (u.alvo !== m && rnd() < 1 / ++n) m = v; } }
    return m;
  }
  function longe(u, lista, fundo) {
    return lista.slice().sort((a, b) => (fundo ? casas(u, b) - casas(u, a) || (u.lado === 0 ? a.y - b.y : b.y - a.y) : dist(u, b) - dist(u, a) || diag(u, a) - diag(u, b)))[0] || null;
  }
  function esperado(u, g, tipo, v) {
    const ef = mult(tipo, v.e.tipos); if (!ef) return 0;
    const atk = u.st[g.fis ? 1 : 3], def = v.st[g.fis ? 2 : 4] * piso(1 + v.defesa + (v.ef.quebra ? -.2 : 0));
    return ((2 * u.nv / 5 + 2) * g.poder * atk / def / 50 + 2) * (u.e.tipos.includes(tipo) ? 1.5 : 1) * ef;
  }
  const INT = [false, false];
  function aplicar(u, alvo) {          // ativa a passiva de u
    const p = u.passiva, d = p === 'Dig' ? u : p === 'Charm' ? longe(u, vivos(1 - u.lado), true) : p === 'Poison' || p === 'Leech Seed'
      ? (k => { const l = vivos(1 - u.lado), s = l.filter(v => !v.ef[k]); return longe(u, s.length ? s : l); })(p === 'Poison' ? 'veneno' : 'semente')
      : alvo && alvo.hp > 0 && alvo.lado !== u.lado ? alvo : pertinho(u, vivos(1 - u.lado));
    if (!d) return;
    reg({k: 'passiva', a: u.id, d: d.id, p});
    const ef = (k, dur, o) => { d.ef[k] = {ate: t + dur, de: u, prox: t + 1000, ...o}; reg({k: 'efeito', d: d.id, p, ef: k, ate: t + dur}); };
    if (p === 'Burn') ef('queima', 5000, {prox: d.ef.queima ? d.ef.queima.prox : t + 1000});
    else if (p === 'Poison') ef('veneno', 12000, {prox: d.ef.veneno ? d.ef.veneno.prox : t + 1000});
    else if (p === 'Leech Seed') ef('semente', 10000, {prox: d.ef.semente ? d.ef.semente.prox : t + 1000, teto: u.max * .15});
    else if (p === 'Freeze') ef('gelo', 2500);
    else if (p === 'Paralyze') { if (!d.ef.raio) for (const g of [...d.golpes, d.basico]) g.falta += 3000; ef('raio', 12000); }
    else if (p === 'Confusion') ef('confuso', Infinity);
    else if (p === 'Fear') ef('medo', 4000);
    else if (p === 'Rock Smash') ef('quebra', 15000);
    else if (p === 'Dig') ef('cava', Infinity);
    else if (p === 'Assurance') ferir(d, .25 * d.max + .25 * (d.max - d.hp), u, {p, tipo: 'DARK'});
    else if (p === 'Whirlwind') { const s = d.lado === 0 ? 1 : -1; let y = d.y; while (livre(d.x, y + s)) y += s; if (y !== d.y) { d.y = y; d.anda = 0; reg({k: 'move', d: d.id, x: d.x, y, dur: 300, p}); } ferir(d, .15 * d.max, u, {p, tipo: 'FLYING'}); }
    else if (p === 'Charm') { const s = d.lado === 0 ? 1 : -1; let y = d.lado === 0 ? META : META - 1, m = null;
      for (let f = 0; f < META && !m; f++, y += s) { if (s * (d.y - y) <= 0) break; for (let x = 0; x < LARG; x++) if (livre(x, y) && (!m || dist(u, {x, y}) < dist(u, m))) m = {x, y}; }
      if (m) { d.x = m.x; d.y = m.y; d.anda = 0; reg({k: 'move', d: d.id, x: m.x, y: m.y, dur: 350, p}); } ferir(d, .1 * d.max, u, {p, tipo: 'FAIRY'}); }
  }
  // segundo 0: reforços e primeira ativação
  for (const u of U) { const p = u.passiva; if (!p) continue;
    if (p === 'Rain Dance') { for (const v of U) if (v.lado === u.lado && (v === u || v.menor)) v.chuva = true; reg({k: 'passiva', a: u.id, d: u.id, p}); }
    else if (p === 'Swarm') { u.bonus += Math.min(.5, .35 + .05 * U.filter(v => v.lado === u.lado && v !== u && v.e.tipos.includes('BUG')).length); reg({k: 'passiva', a: u.id, d: u.id, p}); }
    else if (p === 'Intimidate') { if (U.filter(v => v.lado === u.lado && v.e.tipos.includes('DRAGON')).length === 1) { INT[u.lado] = true; reg({k: 'passiva', a: u.id, d: u.id, p}); } }
    else if (p === 'Iron Defense') { u.defesa += .35; reg({k: 'passiva', a: u.id, d: u.id, p}); }
    else if (p === 'Rocky Helmet') reg({k: 'passiva', a: u.id, d: u.id, p}); }
  const CICLO = new Set(['Burn','Poison','Freeze','Paralyze','Leech Seed','Dig','Confusion','Fear','Rock Smash','Whirlwind','Assurance','Charm']);
  const ordem = U.slice(); for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }   // sorteio próprio: o sort() muda de um navegador para outro, e a página precisa repetir a luta do servidor
  for (const u of ordem) if (CICLO.has(u.passiva) && u.hp > 0) aplicar(u, null);

  function atacar(u, alvo) {
    let g = null, melhor = 0, tipo;
    for (const x of u.golpes) if (x.falta <= 0) { const v = esperado(u, x, x.tipo, alvo); if (v > melhor) { melhor = v; g = x; tipo = x.tipo; } }
    if (!g && u.basico.falta <= 0) { const tb = u.e.tipos.find(k => mult(k, alvo.e.tipos) > 0); if (tb) { g = u.basico; tipo = tb; } }
    if (!g) return false;
    g.falta = g.cd; u.pausa = u.intervalo; if (!g.z && !g.basico) g.usado = true;
    let d = alvo, conf = null;
    if (u.ef.raio && rnd() < .25) { reg({k: 'golpe', a: u.id, d: d.id, g: g.nome, tipo, poder: g.poder, fis: g.fis, z: !!g.z, falha: 1}); if (u.ef.confuso && !g.z && !g.basico) { delete u.ef.confuso; reg({k: 'fim', d: u.id, ef: 'confuso'}); } }
    else {
      if (u.ef.confuso && !g.z && !g.basico) { conf = u.ef.confuso.de; delete u.ef.confuso; reg({k: 'fim', d: u.id, ef: 'confuso'}); d = pertinho(u, vivos(u.lado).filter(v => v !== u)) || u; }
      const cava = d.ef.cava && g.poder === 600 && !g.z;
      reg({k: 'golpe', a: u.id, d: d.id, g: g.nome, tipo, poder: g.poder, fis: g.fis, z: !!g.z, desvia: cava ? 1 : 0, conf: conf ? 1 : 0});
      if (cava) { delete d.ef.cava; reg({k: 'fim', d: d.id, ef: 'cava'}); }
      else { const base = esperado(u, g, tipo, d);
        if (base > 0) {
          let b = 1 + u.bonus + (u.chuva ? .2 : 0); if (!conf && INT[d.lado]) b -= .1; if (d.ef.gelo && !g.z) b += .2;
          const v = ferir(d, base * piso(b) * (.85 + rnd() * .15), conf || u, {tipo, ef: mult(tipo, d.e.tipos), g: g.nome, conf: conf ? 1 : 0});
          if (!conf && (!u.melhor || v > u.melhor.v)) u.melhor = {v, g: g.nome};
          if (!conf && d.passiva === 'Rocky Helmet') ferir(u, v * .2, d, {p: 'Rocky Helmet', tipo: 'ROCK'});
        } }
    }
    if (u.hp > 0 && (CICLO.has(u.passiva) || u.passiva === 'Recover' && !u.curaPronta)) {
      if (u.golpes.every(x => x.z || x.usado || !mult(x.tipo, alvo.e.tipos))) { for (const x of u.golpes) x.usado = false; if (u.passiva === 'Recover') u.curaPronta = true; else aplicar(u, alvo); }
    }
    return true;
  }
  function andar(u, alvo) {            // caminho mais curto por casas livres até alcançar o alvo; bloqueado, chega o mais perto que der
    const pai = new Map(), k = (x, y) => y * LARG + x, q = [[u.x, u.y]]; pai.set(k(u.x, u.y), -1);
    let fim = null, perto = null, pd = dist(u, alvo);
    const vz = [[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]];
    for (let i = 0; i < q.length && !fim; i++) { const [x, y] = q[i];
      for (const [a, b] of vz) { const nx = x + a, ny = y + b; if (!existe(nx, ny) || pai.has(k(nx, ny)) || !livre(nx, ny)) continue;
        pai.set(k(nx, ny), k(x, y)); const o = {x: nx, y: ny}; q.push([nx, ny]);
        if (casas(o, alvo) <= u.alcance) { fim = o; break; } const d = dist(o, alvo); if (d < pd) { pd = d; perto = o; } } }
    const d = fim || perto; if (!d) return;
    let c = k(d.x, d.y); while (pai.get(c) !== k(u.x, u.y)) c = pai.get(c);
    u.x = c % LARG; u.y = c / LARG | 0; u.anda = SUPOSTO.PASSO; reg({k: 'move', d: u.id, x: u.x, y: u.y, dur: SUPOSTO.PASSO});
  }
  while (t < SUPOSTO.TETO) {
    if (!vivos(0).length || !vivos(1).length) break;
    t += DT;
    for (const u of U) if (u.hp > 0) for (const [k, o] of Object.entries(u.ef)) {
      const pc = k === 'queima' ? .04 : k === 'veneno' || k === 'semente' ? .015 : 0;
      if (pc) while (u.hp > 0 && t >= o.prox && o.prox <= o.ate) { o.prox += 1000; ferir(u, u.max * pc, o.de, {p: k, tipo: k === 'queima' ? 'FIRE' : k === 'veneno' ? 'POISON' : 'GRASS'}); if (k === 'semente' && o.de.hp > 0 && o.teto > 0) { const c = Math.min(o.teto, u.max * pc); o.teto -= c; curar(o.de, c, o.de); } }
      if (t >= o.ate) { delete u.ef[k]; reg({k: 'fim', d: u.id, ef: k}); } }
    const vez = U.filter(u => u.hp > 0); if (rnd() < .5) vez.reverse();
    for (const u of vez) {
      if (u.hp <= 0) continue;
      const parado = u.ef.gelo || u.ef.medo;
      if (!parado) { const r = DT / piso(1 + (u.ef.raio ? .3 : 0) - (u.chuva ? .1 : 0)); for (const g of u.golpes) if (g.falta > 0) g.falta -= r; if (u.basico.falta > 0) u.basico.falta -= r; }
      u.pausa -= DT; u.anda -= DT;
      if (u.passiva === 'Recover' && u.curaPronta) { const l = vivos(u.lado).filter(v => v.menor || v === u); if (l.some(v => v.hp <= v.max / 2)) { const f = l.sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; u.curaPronta = false; for (const x of u.golpes) x.usado = false; reg({k: 'passiva', a: u.id, d: f.id, p: 'Recover'}); curar(f, f.max * .2, u); } }
      if (u.ef.gelo) continue;
      if (u.ef.medo) { if (u.anda <= 0) { const s = u.lado === 0 ? 1 : -1; if (livre(u.x, u.y + s)) { u.y += s; u.anda = SUPOSTO.PASSO; reg({k: 'move', d: u.id, x: u.x, y: u.y, dur: SUPOSTO.PASSO}); } } continue; }
      if (u.anda > 0) continue;
      const ini = vivos(1 - u.lado); if (!ini.length) break;
      const ao = ini.filter(v => casas(u, v) <= u.alcance), a = pertinho(u, ao.length ? ao : ini); u.alvo = a;
      if (!ao.length) andar(u, a); else if (u.pausa <= 0) atacar(u, a);
    }
  }
  const pa = vivos(0).length, pb = vivos(1).length, hp = l => soma(U.filter(u => u.lado === l).map(u => u.hp / u.max));
  const tempo = pa > 0 && pb > 0; let vence = pa && !pb ? 0 : pb && !pa ? 1 : -1;
  if (tempo) vence = pa !== pb ? (pa > pb ? 0 : 1) : hp(0) !== hp(1) ? (hp(0) > hp(1) ? 0 : 1) : -1;
  return {vence, tempo, t, vivos: [pa, pb], ini, log, res: U.map(u => ({id: u.id, lado: u.lado, i: u.i, n: u.e.n, hp: u.hp, max: u.max, dano: u.dano, recebido: u.recebido, cura: u.cura, abates: u.abates, melhor: u.melhor}))};
}
/* ---------- PvP contra outros jogadores: a mesma conta no servidor (conta/servidor.js) e na página que reassiste ---------- */
// espécies que são ou têm Mega: não recebem a Rain Dance nem o Recover
function comMega(dados) { const base = new Set(dados.filter(e => e.selos.includes('MEGA')).map(e => e.base)), r = new Set(base); for (const e of dados) if (e.grupo === 'Outland' && base.has(e.base)) r.add(e.n); return r; }
// linhas da tabela de pokémons viram lutadores. Quem está sem casa (equipe da hunt, no amistoso) entra na posição automática
function daConta(por, lista) {
  const H = raiz.HuntMotor, t = lista.filter(p => por[p.n]?.golpes.length).slice(0, 5).map(p => { const e = por[p.n], z = H.zDe(p, e);
    return {e, nivel: H.nivel(+p.xp), iv: p.iv.map(Number), ref: p.ref.map(Number), q: +p.q, pot: p.pot, shiny: !!p.shiny, z: z ? z.tipo : '', zFis: !!z?.fis, zIni: !!z && z.poder < H.ZMOVE.poder, casa: Number.isInteger(p.f) && Number.isInteger(p.k) ? [p.f, p.k] : null}; });
  if (t.some(p => !p.casa)) { const c = autoPosicao(t.map(p => p.e)); t.forEach((p, i) => { p.casa = c[i]; }); }
  return t;
}
raiz.PvPMotor = {comMega, daConta, SUPOSTO, LARG, ALT, META, TIPOS, POT, FAIXAS, mult, stats, soma, hpCombate, nota, linhagem, FORMAS, ranking, faixa, COR_NOTA, rotuloQ, nivelPvP, desconto, lendario, temShiny, sortear, existe, largura, casaXY, autoPosicao, lutar, semente};
})(typeof window === 'undefined' ? globalThis : window);
