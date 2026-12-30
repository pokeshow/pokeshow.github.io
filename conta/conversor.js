/* Traduz o progresso do modo hunt (objeto S de motor-hunt.js) para o banco e de volta. Roda no servidor do jogo.
   paraBanco(S, foto) devolve {mudancas, foto}: só o que mudou desde a última foto. Guarde a foto nova depois de gravar. */
(function (raiz) {
'use strict';
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, CHEIA = 1e15, mil = v => Math.round(v * 1000) / 1000;
function paraBanco(S, foto) {
  foto = foto || {pk: {}, itens: {}, dex: {}};
  for (const p of [...S.time, ...S.depot]) if (!UUID.test(p.id)) { const v = p.id; p.id = raiz.crypto.randomUUID(); if (S.lider === v) S.lider = p.id; }
  // ordem no Depot: sempre crescente, para voltar do banco na mesma ordem em que o motor deixou
  let teto = 0, ant = 0; for (const p of S.depot) teto = Math.max(teto, p.ord || 0); for (const p of S.depot) { if (!(p.ord > ant)) p.ord = ++teto; ant = p.ord; if (ant > teto) teto = ant; }
  const lider = Math.max(0, S.time.findIndex(p => p.id === S.lider));
  const linha = (p, i) => ({id: p.id, n: p.n, xp: mil(p.xp), iv: p.iv, ref: p.ref, q: p.q, pot: p.pot, shiny: !!p.shiny, ini: !!p.ini, vb: Math.round(p.vb), hp: p.hp >= CHEIA ? null : Math.round(p.hp), ab: p.ab, aoe: !!p.aoe, z: p.z || null, zt: p.zt || null, zf: !!p.zf, col: p.col ?? null, ordem: i == null ? p.ord : null,
    vaga: i, papel: i == null ? null : ((i === S.ativo ? 'ativo' : '') + (i === S.ativo && i === lider ? '_' : '') + (i === lider ? 'lider' : '')) || null});
  const todos = [...S.time.map(linha), ...S.depot.map(p => linha(p, null))], pk = {}, muda = [];
  for (const l of todos) { const t = JSON.stringify(l); pk[l.id] = t; if (foto.pk[l.id] !== t) muda.push(l); }
  const itens = {...S.itens}, dex = {}; for (const k in S.pedras) itens['pedra:' + k] = S.pedras[k]; for (const k in S.dex) dex[k] = [...S.dex[k]];
  const mi = {}, md = {}; for (const k of new Set([...Object.keys(itens), ...Object.keys(foto.itens)])) if ((itens[k] || 0) !== (foto.itens[k] || 0)) mi[k] = itens[k] || 0;
  for (const k in dex) if ('' + dex[k] !== '' + foto.dex[k]) md[k] = dex[k];
  return {mudancas: {progresso: {xp: mil(S.xp), ouro: Math.floor(S.ouro), hunt: S.hunt, ultima: S.ultima, auto: S.auto, pastas: S.pastas || [], sessao: S.sessao, vip: S.vip ? new Date(S.vip).toISOString() : null}, pokemons: muda, removidos: Object.keys(foto.pk).filter(id => !pk[id]), itens: mi, dex: md}, foto: {pk, itens, dex}};
}
function doBanco(r) {
  const p = r.progresso, S = {v: 1, xp: +p.xp, ouro: +p.ouro, time: [], ativo: 0, lider: null, depot: [], itens: {}, pedras: {}, dex: {}, auto: p.auto, pastas: p.pastas, hunt: p.hunt, ultima: p.ultima, sessao: p.sessao};
  if (p.vip_ate) S.vip = Date.parse(p.vip_ate);
  for (const l of r.pokemons) { const x = {id: l.id, n: l.n, xp: +l.xp, iv: l.iv, ref: l.ref, q: +l.q, pot: l.pot, shiny: l.shiny, ini: l.ini, vb: l.vb, hp: l.hp == null ? CHEIA : +l.hp, cd: {}, ab: +l.ab, col: l.col}; if (l.codigo) x.cod = +l.codigo; if (l.aoe) x.aoe = true; if (l.z) x.z = l.z; if (l.zt) x.zt = l.zt; if (l.zf) x.zf = true; if (l.ordem != null) x.ord = +l.ordem;
    if (l.vaga == null) S.depot.push(x); else { if (/^ativo/.test(l.papel)) S.ativo = S.time.length; if (/lider$/.test(l.papel)) S.lider = l.id; S.time.push(x); } }
  for (const k in r.itens) if (k.startsWith('pedra:')) S.pedras[k.slice(6)] = r.itens[k]; else S.itens[k] = r.itens[k];
  for (const k in r.dex) S.dex[k] = r.dex[k].map(Number);
  return S;
}
raiz.Conversor = {paraBanco, doBanco};
})(typeof window === 'undefined' ? globalThis : window);
