/* Partida: o Jogo do modo hunt com gravador. O navegador joga e anota o que a pessoa fez; o servidor repete tudo com a mesma
   semente e guarda o resultado DELE. O navegador nunca diz quanto ouro ou que pokémon ganhou. Usado igual nos dois lados. */
(function (raiz) {
'use strict';
const H = raiz.HuntMotor, inteiro = Number.isInteger, tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k), mil = v => Math.round(v * 1000) / 1000;
// quantos argumentos cada ação leva; em DE_POKEMON o primeiro é um pokémon
const ACOES = {entrar: 1, melhorHunt: 1, sair: 0, fugir: 0, curar: 0, arremessar: 2, trocar: 1, mover: 1, colecao: 2, criarPasta: 1, apagarPasta: 1, ordem: 1, posicionar: 2, refinar: 3, venderTudo: 0, vender: 1, comprar: 2, comprarPedra: 2, venderItem: 2, evoluir: 2, usarBici: 1, comprarBici: 1, aplicarAoe: 1, aplicarZ: 2, trocarZ: 3, montarDisco: 0, montarZ: 0, trocarPontos: 2, entrarBoss: 1, sairBoss: 0, sairSerie: 0, entrarMistica: 0, lancarMistica: 1, revelarMistica: 1, sairMistica: 0, entrarSafari: 1, sairSafari: 0, comprarVip: 1, comprarCasa: 1, usarCasa: 1, guardarCasa: 1, morar: 3, desocupar: 2, juntarCasas: 1, fabricarMega: 2, megaevoluir: 2, retroceder: 1};
const DE_POKEMON = new Set(['mover', 'colecao', 'ordem', 'posicionar', 'refinar', 'vender', 'evoluir', 'aplicarAoe', 'aplicarZ', 'trocarZ', 'morar', 'megaevoluir', 'retroceder']), FORA = new Set(['cat', 'S', 'emit', 'rnd', 'h', 'ter', 'resto', 'relogio', 'bonus', 'presentes', 'usados', 'ritmo']);   // ritmo: hoje sai da bicicleta em uso; cenas antigas ainda o trazem
const erro = m => { throw Error('trecho inválido: ' + m); };
const MAIS = {};                          // ações registradas por fora com Partida.acrescentar; vazio, só valem as de cima
function conferirAcao(nome, a) {
  if (tem(MAIS, nome)) { MAIS[nome].conferir(...a) || erro(nome); return; }
  const i = v => inteiro(v) || erro(nome);
  if (nome === 'criarPasta') typeof a[0] === 'string' && a[0].length <= 60 || erro(nome);
  else if (nome === 'comprar') { typeof a[0] === 'string' && tem(H.ITENS, a[0]) || erro(nome); i(a[1]); }
  else if (nome === 'venderItem') { typeof a[0] === 'string' && tem(H.ITENS, a[0]) && H.VENDE.includes(H.ITENS[a[0]].tipo) && a[1] > 0 || erro(nome); i(a[1]); }
  else if (nome === 'trocarPontos') { typeof a[0] === 'string' && tem(H.LOJA, a[0]) && a[1] > 0 || erro(nome); i(a[1]); }
  else if (nome === 'comprarPedra') { typeof a[0] === 'string' && Object.values(H.PEDRA).includes(a[0]) || erro(nome); i(a[1]); }
  else if (nome === 'arremessar') { i(a[0]); typeof a[1] === 'string' && tem(H.ITENS, a[1]) && H.ITENS[a[1]].tipo === 'bola' || erro(nome); }
  else if (nome === 'lancarMistica') typeof a[0] === 'string' && tem(H.MISTICA.bolas, a[0]) || erro(nome);
  else if (nome === 'usarBici' || nome === 'comprarBici') a[0] === null || typeof a[0] === 'string' && tem(H.BICICLETAS, a[0]) || erro(nome);
  else if (nome === 'comprarCasa' || nome === 'usarCasa' || nome === 'juntarCasas') typeof a[0] === 'string' && tem(H.CASAS, a[0]) || erro(nome);
  else if (nome === 'aplicarZ') { i(a[0]); typeof a[1] === 'string' && tem(H.PEDRA, a[1]) || erro(nome); }
  else if (nome === 'trocarZ') { i(a[0]); typeof a[1] === 'string' && tem(H.PEDRA, a[1]) && typeof a[2] === 'boolean' || erro(nome); }
  else if (nome === 'fabricarMega') { i(a[0]); typeof a[1] === 'boolean' || erro(nome); }
  else if (nome === 'colecao') { i(a[0]); a[1] === null || i(a[1]); }
  else if (nome === 'refinar') { i(a[0]); i(a[1]); a[2] && typeof a[2] === 'object' && !Array.isArray(a[2]) && Object.keys(a[2]).length <= 4 && Object.values(a[2]).every(inteiro) || erro(nome); }
  else a.forEach(i);
}
class Partida extends H.Jogo {
  #r; #n = 0; #acoes = []; #dentro = 0; #auto; #sessao;
  /* cena: o que o servidor guardou da luta em andamento, ou só {rnd: semente}. O servidor põe junto, na hora, relogio (até que instante a conta já jogou)
     e bonus (os do servidor inteiro). Cada tique anda 50 ms nesse relógio dos dois lados, então o bônus começa e acaba no mesmo tique em ambos */
  constructor(cat, S, emit, cena) {
    const hunt = S.hunt; S.hunt = null; super(cat, S, null, null); this.cortes = {};
    this.#dentro = 1; this.#r = cena.rnd | 0; this.rnd = () => { this.#r = this.#r + 0x6D2B79F5 | 0; let t = Math.imul(this.#r ^ this.#r >>> 15, 1 | this.#r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    if (hunt) { const at = S.ativo, u = S.ultima; super.entrar(hunt, true); if (cena.j) { S.hunt = hunt; S.ativo = at; S.ultima = u; } }   // monta o terreno; o resto vem da cena
    if (cena.j) this.#por(cena); this.relogio = Number.isSafeInteger(cena.relogio) ? cena.relogio : 0; this.porBonus(Array.isArray(cena.bonus) ? cena.bonus : []); this.#dentro = 0; this.#auto = JSON.stringify(S.auto); this.#sessao = S.sessao; this.emit = emit || (() => {});
  }
  /* cortes: {id: instante} dos bônus que já pararam para esta conta antes do fim escrito na lista. Vai na cena, então vale também depois de recarregar */
  porBonus(l) { this.bonus = l.map(b => this.cortes[b.id] === undefined ? b : {...b, fim: Math.min(b.fim, this.cortes[b.id])}); }
  get gravados() { return this.#n; }
  /* foto da luta, só com dados simples; quem aponta para um selvagem ou pokémon vira uma referência */
  cena() {
    const ref = new Map(); this.w.forEach((w, i) => ref.set(w, {$w: i})); this.S.time.forEach((p, i) => ref.set(p, {$p: i})); this.corpos.forEach((c, i) => ref.set(c, {$c: i})); if (this.casas.length) this.S.depot.forEach((p, i) => ref.set(p, {$d: i}));   // $d: morador de casa que está na Coleção
    const t = (v, casa) => { if (typeof v === 'function') throw Error('campo com função no Jogo'); if (!v || typeof v !== 'object') return v === undefined ? null : v; if (!casa && ref.has(v)) return ref.get(v); if (Array.isArray(v)) return v.map(x => t(x)); return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, t(x)])); };
    const j = {}; for (const k of Object.keys(this)) if (!FORA.has(k)) j[k] = k === 'w' || k === 'corpos' ? this[k].map(x => t(x, true)) : t(this[k]);
    return {rnd: this.#r, cd: this.S.time.map(p => ({...p.cd})), j, relogio: this.relogio, bonus: this.bonus};
  }
  #por(c) {
    this.#r = c.rnd | 0; const S = this.S, j = JSON.parse(JSON.stringify(c.j)); this.w = j.w; this.corpos = j.corpos; this.mapa = '';
    const v = x => !x || typeof x !== 'object' ? x : '$w' in x ? this.w[x.$w] : '$p' in x ? S.time[x.$p] : '$c' in x ? this.corpos[x.$c] : '$d' in x ? S.depot[x.$d] : Array.isArray(x) ? x.map(v) : Object.fromEntries(Object.entries(x).map(([k, y]) => [k, v(y)]));
    for (const k in j) if (k !== 'w' && k !== 'corpos' && !FORA.has(k)) this[k] = v(j[k]); S.time.forEach((p, i) => { p.cd = {...c.cd[i]}; }); if (this.boss) this.arena(this.boss.n); if (this.mistica?.n) this.salaMistica(); if (this.safari) this.campoSafari(); this.resto = 0; this.arrumarCasas(); this.acomodar();   // cena de quando o mapa tinha outro tamanho
  }
  #ver() {                                // a tela mexe direto em S.auto e em S.sessao: percebe e anota
    const S = this.S, a = JSON.stringify(S.auto); if (a !== this.#auto) { this.#auto = a; this.#acoes.push([this.#n, 'auto', JSON.parse(a)]); }
    if (S.sessao !== this.#sessao) { this.#sessao = S.sessao; this.#acoes.push([this.#n, 'zerar']); }
  }
  andar(ms) { this.#ver(); super.andar(ms); }
  tick() { this.#n++; this.relogio += H.DT; this.#dentro++; try { super.tick(); } finally { this.#dentro--; this.#auto = null; } this.#auto = JSON.stringify(this.S.auto); }
  agir(nome, args) {
    const base = tem(MAIS, nome) ? MAIS[nome].fazer : H.Jogo.prototype[nome]; if (this.#dentro) return base.apply(this, args);
    this.#ver(); let a = Array.from({length: ACOES[nome]}, (_, i) => args[i] ?? null), g = a, achou = true;
    if (DE_POKEMON.has(nome)) { const i = [...this.S.time, ...this.S.depot].findIndex(p => p.id === a[0]); achou = i >= 0; g = [i, ...a.slice(1)]; }
    else if (nome === 'arremessar') { const i = this.corpos.findIndex(c => c.id === a[0]); achou = i >= 0; g = [i, a[1]]; }
    if (achou) this.#acoes.push([this.#n, nome, ...JSON.parse(JSON.stringify(g))]);
    this.#dentro++; try { return base.apply(this, a); } finally { this.#dentro--; }
  }
  /* arredonda igual ao banco, para os dois lados seguirem iguais */
  #acertar() { const S = this.S; if (!S.time.some(p => p.id === S.lider)) S.lider = S.time[0].id; const c = p => { p.xp = mil(p.xp); if (p.hp < 1e15) p.hp = Math.round(p.hp); }; for (const p of S.time) { this.st(p); c(p); } for (const p of S.depot) { c(p); p.cd = {}; } S.xp = mil(S.xp); S.ouro = Math.floor(S.ouro); }
  marca() { const S = this.S; return [this.#r, S.vip || 0, this.bici, Object.keys(H.BICICLETAS).filter(b => S.itens[H.kb(b)]).join(), Object.keys(H.CASAS).map(c => S.itens[H.kc(c)] || 0) + ':' + this.casas.map(c => c.r + c.pk.map(p => p ? p.n + '/' + p.xp : '')), S.xp, S.ouro, S.ativo, S.depot.length, S.pastas.length, ...(this.safari ? ['s' + this.safari.fim + '/' + this.safari.caps] : []), ...S.time.map(p => p.n + ':' + p.xp + ':' + p.hp)].join('|'); }
  fechar() { this.#ver(); this.#acertar(); const t = {ticks: this.#n, acoes: this.#acoes, marca: this.marca()}; this.#n = 0; this.#acoes = []; return t; }
  /* só no servidor: repete um trecho gravado. Devolve se o resultado bateu com o do navegador */
  repetir(t) {
    if (!t || !inteiro(t.ticks) || t.ticks < 0 || !Array.isArray(t.acoes) || t.acoes.length > 5000) erro('formato'); let n = 0;
    for (const x of t.acoes) {
      if (!Array.isArray(x) || !inteiro(x[0]) || x[0] < n || x[0] > t.ticks) erro('ordem'); while (n < x[0]) { this.tick(); n++; }
      const [, nome, ...a] = x, S = this.S;
      if (nome === 'zerar') { S.sessao = H.sessao(); continue; }
      if (nome === 'auto') { S.auto = H.limpar(this.cat, {v: 1, time: [JSON.parse(JSON.stringify(S.time[0]))], auto: a[0] && typeof a[0] === 'object' ? a[0] : {}}).auto; continue; }
      if (typeof nome !== 'string' || !tem(ACOES, nome) || a.length !== ACOES[nome]) erro('ação'); conferirAcao(nome, a);
      if (DE_POKEMON.has(nome)) { const p = [...S.time, ...S.depot][a[0]]; if (!p) erro('pokémon'); a[0] = p.id; } else if (nome === 'arremessar') { const c = this.corpos[a[0]]; if (!c) erro('corpo'); a[0] = c.id; }
      this[nome](...a);
    }
    while (n < t.ticks) { this.tick(); n++; } this.#acertar(); this.#acoes = []; this.#n = 0; return this.marca() === t.marca;
  }
}
const ligar = nome => Object.defineProperty(Partida.prototype, nome, {value(...a) { return this.agir(nome, a); }, writable: true, configurable: true});
for (const nome in ACOES) ligar(nome);
/* registra outra ação, igual nos dois lados: fazer(...) roda com o Jogo em "this" e só pode depender dele e dos argumentos */
Partida.acrescentar = (nome, quantos, conferir, fazer) => { if (nome in Partida.prototype) throw Error('ação repetida'); ACOES[nome] = quantos; MAIS[nome] = {conferir, fazer}; ligar(nome); };
/* gold enviado pela equipe e prêmio do PvP (com "item"). A página só diz o id; o resto vem de "presentes", que o servidor lê do banco. Id que não está lá não dá nada, e os dois lados divergem */
Partida.acrescentar('receber', 1, id => inteiro(id) && id > 0, function (id) {
  const i = (this.presentes || []).findIndex(x => x.id === id); if (i < 0) return 0; const [p] = this.presentes.splice(i, 1);
  (this.usados ??= []).push(id); if (p.item) { this.S.itens[p.item] = Math.min(1e9, (this.S.itens[p.item] || 0) + p.valor); return 0; }
  this.S.ouro = Math.min(1e15, this.S.ouro + p.valor); return p.valor;
});
/* bônus encerrado pela equipe: a página avisa em que tique ficou sabendo, e os dois lados param de contar ali. Sem o aviso, vale o fim que está na lista, no máximo 5 minutos depois */
Partida.acrescentar('cortar', 1, id => inteiro(id) && id > 0, function (id) {
  const b = this.bonus.find(x => x.id === id && x.corte); if (!b || this.cortes[id] !== undefined) return false;
  this.cortes = Object.fromEntries(Object.entries(this.cortes).filter(([, t]) => t > this.relogio - 36e5)); this.cortes[id] = this.relogio; this.porBonus(this.bonus); return true;
});
raiz.Partida = Partida;
})(typeof window === 'undefined' ? globalThis : window);
