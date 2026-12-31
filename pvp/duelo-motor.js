/* Duelo de Treinadores: regras. Cada um leva 3 pokémons, um em campo por vez. Os dois escolhem em segredo e as escolhas acontecem juntas.
   Jogadas: {a:'g', i} golpe · {a:'z'} Z-Move · {a:'d'} defender · {a:'c'} guardar energia · {a:'t', i} trocar · {a:'e', i} quem entra (começo ou depois de cair) · {a:'n'} nada a escolher · {t:1} perdeu o prazo. */
(function (raiz) {
'use strict';
const B = raiz.VivoBase, R = {MAXE: 5, INICIO: 2, CARGA: 2, Z: 4, TETO: .6, TETOZ: .75, ABERTO: 1.25, DESEQ: 1.2, DEFESA: [.75, .4, 0], DEFZ: .35, RACA: 1.2, RODADAS: 40};
const custo = p => p <= 60 ? 0 : p <= 100 ? 1 : p <= 150 ? 2 : 3;
/* força do golpe em % da vida de um pokémon comum, antes de raça, ataque e defesa */
const forca = p => p <= 60 ? 13 + p / 20 : p <= 100 ? 21 + (p - 60) / 10 : p <= 150 ? 31 + (p - 100) / 10 : p < 600 ? 44 : 47;
const FZ = 66, copia = s => JSON.parse(JSON.stringify(s)), vivos = t => t.filter(p => p.hp > 0).length;
function preparar(cat, times) {
  const nv = B.nivel(times), esc = B.escala(nv);
  return {n: 0, nv, esc, fase: 'abrir', at: [0, 0], en: [R.INICIO, R.INICIO], z: [1, 1], def: [0, 0], deseq: [0, 0], cai: [1, 1], faltas: [0, 0], fim: null,
    t: times.map(l => l.map(p => { const e = cat.por[p.n], a = B.atributos(e, nv), max = Math.round(1000 * esc * Math.min(1.35, Math.max(.75, Math.sqrt(a[0] / esc / 80)))); return {n: p.n, sh: !!p.shiny, tipos: e.tipos, a, hp: max, max, g: B.golpes(e, p.g, nv).map(g => ({...g, c: custo(g.poder)}))}; }))};
}
const precisa = (s, l) => !s.fim && (s.fase === 'luta' || !!s.cai[l]);
/* o que este lado pode fazer agora; devolve null se a jogada não vale */
function conferir(s, l, j) {
  if (!j || typeof j !== 'object') return null; if (!precisa(s, l)) return j.a === 'n' ? {a: 'n'} : null;
  const t = s.t[l], i = j.i, banco = Number.isInteger(i) && i >= 0 && i < t.length && t[i].hp > 0;
  if (s.fase !== 'luta') return j.a === 'e' && banco ? {a: 'e', i} : null;
  if (j.a === 'd' || j.a === 'c') return {a: j.a}; if (j.a === 'z') return s.z[l] && s.en[l] >= R.Z ? {a: 'z'} : null;
  if (j.a === 't') return banco && i !== s.at[l] ? {a: 't', i} : null;
  if (j.a === 'g') { const g = Number.isInteger(i) && t[s.at[l]].g[i]; return g && s.en[l] >= g.c ? {a: 'g', i} : null; } return null;
}
const sozinho = (s, l) => !precisa(s, l) ? {a: 'n'} : s.fase === 'luta' ? {a: 'c'} : {a: 'e', i: s.t[l].findIndex(p => p.hp > 0)};
/* dano sem a variação da sorte */
function dano(s, l, g, z) {
  const u = s.t[l][s.at[l]], v = s.t[1 - l][s.at[1 - l]], tipo = z ? u.tipos[0] : g.tipo, fis = z ? u.a[1] >= u.a[3] : g.fis, ef = B.mult(tipo, v.tipos);
  return {tipo, ef, v: (z ? FZ : forca(g.poder)) * 11.5 * s.esc * +Math.sqrt(u.a[fis ? 1 : 3] / v.a[fis ? 2 : 4]).toFixed(6) * (u.tipos.includes(tipo) ? R.RACA : 1) * ef};
}
function aplicar(s0, js, r) {
  const s = copia(s0), ev = [], rnd = B.sorte(r); if (s.fim) return {estado: s, eventos: ev}; s.n++; const J = [null, null], falta = [0, 0], ruim = [0, 0];
  for (const l of [0, 1]) { const j = js[l]; if (!j || j.t) { if (precisa(s, l)) { s.faltas[l]++; falta[l] = 1; } J[l] = sozinho(s, l); } else { J[l] = conferir(s, l, j); if (!J[l]) ruim[l] = 1; else if (precisa(s, l)) s.faltas[l] = 0; } }
  const acaba = (a, b, motivo) => { s.fim = {vence: a && b ? -1 : a ? 1 : 0, motivo}; ev.push({k: 'fim', ...s.fim}); return {estado: s, eventos: ev}; };
  if (ruim[0] || ruim[1]) return acaba(ruim[0], ruim[1], 'ilegal'); if (s.faltas[0] > 1 || s.faltas[1] > 1) return acaba(s.faltas[0] > 1, s.faltas[1] > 1, 'ausente');
  for (const l of [0, 1]) if (falta[l]) ev.push({k: 'tempo', l});
  if (s.fase !== 'luta') { for (const l of [0, 1]) if (s.cai[l]) { s.at[l] = J[l].i; s.def[l] = s.deseq[l] = 0; ev.push({k: 'entra', l, i: J[l].i}); } s.cai = [0, 0]; s.fase = 'luta'; return {estado: s, eventos: ev}; }
  for (const l of [0, 1]) if (J[l].a === 't') { s.at[l] = J[l].i; s.deseq[l] = 0; ev.push({k: 'troca', l, i: J[l].i}); }
  const deseq = s.deseq, guarda = [0, 0], aberto = [0, 0]; s.deseq = [0, 0];
  for (const l of [0, 1]) { if (J[l].a === 'd') { guarda[l] = R.DEFESA[Math.min(2, s.def[l])]; s.def[l]++; ev.push({k: 'def', l, v: guarda[l]}); } else s.def[l] = 0;
    if (J[l].a === 'c') { aberto[l] = 1; s.en[l] = Math.min(R.MAXE, s.en[l] + R.CARGA); ev.push({k: 'carga', l, en: s.en[l]}); } }
  const vel = l => s.t[l][s.at[l]].a[5], moeda = rnd() < .5, ordem = vel(0) === vel(1) ? (moeda ? [0, 1] : [1, 0]) : vel(0) > vel(1) ? [0, 1] : [1, 0];
  for (const l of ordem) {
    const sorte = .93 + .14 * rnd(), z = J[l].a === 'z'; if (!z && J[l].a !== 'g') continue; const u = s.t[l][s.at[l]], o = 1 - l, v = s.t[o][s.at[o]]; if (u.hp <= 0) { ev.push({k: 'sem', l}); continue; }
    const g = z ? null : u.g[J[l].i], d = dano(s, l, g, z); s.en[l] -= z ? R.Z : g.c; if (z) s.z[l] = 0;
    const def = z ? Math.min(guarda[o], R.DEFZ) : guarda[o], bruto = d.v * sorte * (aberto[o] ? R.ABERTO : 1) * (deseq[o] ? R.DESEQ : 1), real = d.ef ? Math.max(1, Math.min(v.hp, Math.round(Math.min(bruto, v.max * (z ? R.TETOZ : R.TETO)) * (1 - def)))) : 0; v.hp -= real;
    ev.push({k: 'golpe', l, nome: z ? 'Z-Move' : g.nome, tipo: d.tipo, poder: z ? 900 : g.poder, fis: z ? 0 : +g.fis, z: +z, v: real, ef: d.ef, def, aberto: aberto[o], hp: v.hp, en: s.en[l]});
    if (J[o].a === 'd' && def > 0) { s.en[o] = Math.min(R.MAXE, s.en[o] + 1); const forte = z || g.c >= 2; if (forte) s.deseq[l] = 1; ev.push({k: 'bloqueio', l: o, en: s.en[o], deseq: +forte}); }
    if (v.hp <= 0) { s.en[o] = Math.min(R.MAXE, s.en[o] + 1); ev.push({k: 'cai', l: o, i: s.at[o], en: s.en[o]}); }
  }
  const q = s.t.map(vivos); if (!q[0] || !q[1]) return acaba(!q[0], !q[1], 'normal');
  if (s.n >= R.RODADAS) { const h = s.t.map(t => t.reduce((a, p) => a + p.hp / p.max, 0)), m = q[0] !== q[1] ? q[0] - q[1] : h[0] - h[1]; return acaba(m <= 0, m >= 0, 'rodadas'); }
  for (const l of [0, 1]) if (s.t[l][s.at[l]].hp <= 0) { if (q[l] === 1) { s.at[l] = s.t[l].findIndex(p => p.hp > 0); s.def[l] = s.deseq[l] = 0; ev.push({k: 'entra', l, i: s.at[l]}); } else { s.cai[l] = 1; s.fase = 'entrar'; } }
  return {estado: s, eventos: ev};
}
/* O computador do treino: faz conta de dano, prevê um pouco e erra um pouco. Só usa o que também aparece na tela da pessoa. */
/* nível 0 fácil, 1 normal, 2 difícil: muda o quanto ele erra. */
function bot(s, l, rnd, nivel = 1) {
  const erra = [1.8, .9, .45][nivel];
  if (!precisa(s, l)) return {a: 'n'}; const o = 1 - l, t = s.t[l], w = [], val = (i, k = l) => { const x = {...s, at: s.at.slice()}; x.at[k] = i; const m = q => Math.max(...x.t[q][x.at[q]].g.map(g => dano(x, q, g).v)); return m(k) - m(1 - k); };
  if (s.fase !== 'luta') { let b = -1, bv = -1e9; t.forEach((p, i) => { if (p.hp > 0) { const v = s.fase === 'abrir' ? rnd() : val(i) + rnd() * 100 * s.esc; if (v > bv) { bv = v; b = i; } } }); return {a: 'e', i: b}; }
  if (!nivel && rnd() < .4) { const i = Math.floor(rnd() * 3), g = t[s.at[l]].g[i]; return g && s.en[l] >= g.c ? {a: 'g', i} : {a: 'c'}; }
  const u = t[s.at[l]], v = s.t[o][s.at[o]], perigo = Math.max(0, ...v.g.filter(g => g.c <= s.en[o]).map(g => dano(s, o, g).v), s.z[o] && s.en[o] >= R.Z ? dano(s, o, null, true).v : 0);
  u.g.forEach((g, i) => { if (g.c <= s.en[l]) { const d = dano(s, l, g).v; if (d) w.push([{a: 'g', i}, d >= v.hp ? 900 : d]); } }); if (s.z[l] && s.en[l] >= R.Z) w.push([{a: 'z'}, Math.min(v.hp, dano(s, l, null, true).v)]);
  if (s.en[l] < 4) w.push([{a: 'c'}, (300 - 50 * s.en[l]) * s.esc]); if (s.def[l] === 0 && s.en[o] >= 2) w.push([{a: 'd'}, Math.min(perigo, 600 * s.esc) * .55]);
  const cur = val(s.at[l]); t.forEach((p, i) => { if (p.hp > 0 && i !== s.at[l]) { const g = val(i) - cur; if (g > 150 * s.esc) w.push([{a: 't', i}, g * .5]); } });
  let m = null, mv = -1; for (const [j, x] of w) { const y = x * (1 - erra / 2 + erra * rnd()); if (y > mv) { mv = y; m = j; } } return m || {a: 'c'};
}
/* para a escolha dos 3 golpes */
const CLASSES = [['Leve', 'Não gasta energia'], ['Médio', 'Gasta 1 de energia'], ['Forte', 'Gasta 2 de energia. Se o outro defender, você fica desequilibrado'], ['Supremo', 'Gasta 3 de energia. Se o outro defender, você fica desequilibrado']];
const golpe = g => { const c = custo(g.poder); return {classe: CLASSES[c][0], custo: c, resumo: CLASSES[c][1]}; };
raiz.VivoModos.duelo = {golpe, versao: '1', min: 3, max: 3, casas: false, junto: true, prazo: 25, preparar, aplicar, bot, precisa, conferir, dano, R, custo};
})(typeof window === 'undefined' ? globalThis : window);
