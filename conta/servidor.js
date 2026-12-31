/* Servidor do jogo. Público de propósito: não há segredo aqui. A função do Supabase importa este arquivo e entrega em "bd" o acesso ao banco.
   Pedidos: {op:'carregar'}, {op:'novo', n}, {op:'jogar', versao, aba, trechos}, {op:'pvp', partida}, {op:'vivo', partida}. */
import '../pvp/vivo-base.js';
import '../pvp/duelo-motor.js';
import '../pvp/tatica-motor.js';
const {HuntMotor: H, Conversor: C, Partida} = globalThis, VB = globalThis.VivoBase, VM = {...globalThis.VivoModos};   // guardados aqui: a função carrega mais de uma versão do jogo
export const MAX_TICKS = 24000;           // 20 minutos de jogo por pedido
class Recusa extends Error { constructor(cod, m) { super(m); this.cod = cod; } }
export {Recusa};
export function preparar(dados) {         // mesmo acerto que a página faz ao carregar o pokedex.json
  dados.forEach(d => { if (d.shiny === '—') d.shiny = 'sim'; if (d.nv != null && d.onde.startsWith('não aparece')) d.nv = null; }); return H.catalogo(dados);
}
/* A Partida do servidor, com um caderno: quem nasceu e quem saiu em cada trecho, com a hora, a hunt e o valor. O motor não sabe dele, e a página não opina.
   Tudo em campos privados, porque os outros entram na foto da luta. Pega também quem foi capturado e vendido entre dois salvamentos. */
const todos = S => [...S.time, ...S.depot], M = globalThis.PvPMotor;
class Anotada extends Partida {
  #nasceu = []; #saiu = [];
  #novo(p, origem) { this.#nasceu.push({p, local: p.id, n: p.n, hunt: origem === 'captura' ? this.S.hunt : null, t: this.relogio, origem}); }
  agir(nome, args) {
    const S = this.S;
    if (nome === 'arremessar') { const a = S.time.length, b = S.depot.length, r = super.agir(nome, args); if (S.time.length > a) this.#novo(S.time.at(-1), 'captura'); else if (S.depot.length > b) this.#novo(S.depot.at(-1), 'captura'); return r; }
    if (nome === 'revelarMistica') {       // só vale o número que o servidor sorteou e já guardou com o pedido
      if (!Number.isInteger(args[0]) || this.mistica?.sorte !== args[0]) throw Error('trecho inválido: sorteio'); const d = S.depot.length, r = super.agir(nome, args); if (S.depot.length > d) this.#novo(S.depot.at(-1), 'captura'); return r;
    }
    if (nome === 'vender') {                // olha só quem está sendo vendido: em uma venda grande, conferir a Coleção inteira a cada um estourava o tempo do servidor
      const p = S.depot.find(x => x.id === args[0]), x = p && {p, id: p.id, ouro: H.preco(p), n: p.n, xp: p.xp}, q = S.depot.length, r = super.agir(nome, args);
      if (x && S.depot.length < q) this.#saiu.push({...x, t: this.relogio, motivo: 'venda'}); return r;
    }
    if (nome !== 'venderTudo' && nome !== 'dev') return super.agir(nome, args);
    const antes = new Map(todos(S).map(p => [p.id, {p, id: p.id, ouro: H.preco(p), n: p.n, xp: p.xp}])), r = super.agir(nome, args), agora = new Set(todos(S).map(p => p.id)), dev = nome === 'dev';
    for (const [id, x] of antes) if (!agora.has(id)) this.#saiu.push({...x, t: this.relogio, motivo: dev ? 'teste' : 'venda', ouro: dev ? null : x.ouro});
    if (dev) for (const p of todos(S)) if (!antes.has(p.id) && !this.#nasceu.some(x => x.p === p && x.local === p.id)) this.#novo(p, 'teste');
    return r;
  }
  /* depois do paraBanco, que já deu a cada um o id do banco */
  caderno(foto) {
    const raro = n => !!M.lendario(this.cat.por[n]), vivos = new Set(todos(this.S)), local = {}, nascidos = [], saidas = this.#saiu.filter(x => foto.pk[x.id]).map(({id, n, t, motivo, ouro}) => ({id, t, motivo, ouro, raro: raro(n)}));
    for (const {p, local: l, n, hunt, t, origem} of this.#nasceu) {
      const s = this.#saiu.find(x => x.id === l), vivo = !s && vivos.has(p); if (!s && !vivo) continue; const id = s ? crypto.randomUUID() : p.id; local[id] = l;
      nascidos.push({id, n, hunt, t, origem, iv: p.iv, q: p.q, pot: p.pot, shiny: !!p.shiny, raro: raro(n), ...(s && {saiu: s.t, motivo: s.motivo, ouro: s.ouro, n_fim: s.n, xp_fim: Math.round(s.xp * 1000) / 1000})});
    }
    return {local, registro: {nascidos, saidas}};
  }
}
/* A conexão caiu (jogo fechado, sem luz, sem internet): a hunt segue por até 5 minutos. Quem faz a conta é o servidor, quando a pessoa volta, com o mesmo motor.
   O tempo começa no último instante já guardado e nunca passa do relógio, então abrir, fechar ou usar duas abas não rende em dobro.
   Queda sem aviso: a página pode ter jogado até 3 minutos depois do último envio, e isso se perdeu com ela. Esses minutos entram no limite, para a pessoa ter os 5 inteiros. */
export const AUSENTE = 300000, SEM_AVISO = 180000, MINIMO = 15000;
/* Arena Mística: sem conexão, a luta fica parada e espera 10 minutos (mais os 3 da queda sem aviso). Depois disso ela acaba, e o ticket não volta. Quem já usou o ticket ou jogou a bola espera só o sorteio: isso nunca vence. */
async function semVolta(cat, bd, conta, r) {
  const g = r.progresso, m = g.cena.j.mistica; if (m.fase !== 'luta' && m.fase !== 'bola') return null;
  const desde = Math.max(Date.parse(g.atualizado_em), Date.parse(g.tempo_ate)); if (Date.now() - desde <= H.MISTICA.volta + (g.cena.saida ? 0 : SEM_AVISO)) return null;
  const S = C.doBanco(r), foto = C.paraBanco(S).foto, J = new Anotada(cat, S, null, {...g.cena, relogio: Math.floor(desde), bonus: []}); J.fimMistica('ausente');
  const x = C.paraBanco(S, foto).mudancas; x.progresso.cena = J.cena(); delete x.progresso.cena.bonus; delete x.progresso.cena.relogio; x.progresso.aba = g.aba; x.progresso.ms = 0;
  await bd('gravar_com_registro', {p_conta: conta, p_versao: +g.versao, p_mudancas: x, p_motivo: 'arena mística sem conexão', p_envios: [], p_registro: J.caderno(foto).registro}); return {ms: 0, mistica: m.n};
}
async function continuar(cat, bd, conta, bonus) {
  const r = await bd('carregar_progresso', {p_conta: conta}), g = r?.progresso, mi = g?.cena?.j?.mistica; if (mi) return semVolta(cat, bd, conta, r); if (!g || !(g.hunt || g.cena?.j?.centro > 0 || g.cena?.j?.boss || g.cena?.j?.serie)) return null;   // no Centro por escolha: nada a fazer
  const desde = Math.max(Date.parse(g.atualizado_em), Date.parse(g.tempo_ate)), ms = Math.min(Date.now() - desde, AUSENTE + (g.cena.saida ? 0 : SEM_AVISO)); if (!(ms >= MINIMO)) return null;
  const S = C.doBanco(r), foto = C.paraBanco(S).foto, antes = {...S.sessao}, eram = new Set(todos(S).map(p => p.id)), J = new Anotada(cat, S, null, {...g.cena, relogio: Math.floor(desde), bonus}), ticks = Math.floor(ms / H.DT);
  J.repetir({ticks, acoes: [], marca: ''});
  const m = C.paraBanco(S, foto).mudancas; m.progresso.cena = J.cena(); delete m.progresso.cena.bonus; delete m.progresso.cena.relogio; m.progresso.aba = g.aba; m.progresso.ms = ticks * H.DT;
  await bd('gravar_com_registro', {p_conta: conta, p_versao: +g.versao, p_mudancas: m, p_motivo: 'hunt sem conexão', p_envios: [], p_registro: J.caderno(foto).registro});
  const mais = k => Math.max(0, (S.sessao[k] || 0) - (antes[k] || 0));
  return {ms: ticks * H.DT, abates: mais('abates'), ouro: mais('ouro'), xp: mais('xpT'), caps: mais('caps'), shinies: todos(S).filter(p => p.shiny && !eram.has(p.id)).map(p => cat.por[p.n].nome)};
}
/* PvP contra outros jogadores: o banco sorteou os dois times e a semente; aqui a luta acontece e o resultado é guardado uma vez só. Não toca no progresso de ninguém.
   A página manda só o número da luta. Quem não participou, ou chegou depois, recebe "pronta" e lê o resultado no banco. */
async function duelo(cat, bd, conta, p) {
  if (!Number.isSafeInteger(p.partida) || p.partida < 1) throw new Recusa('invalido', 'Pedido inválido.');
  const x = await bd('pvp_abrir_partida', {p_conta: conta, p_partida: p.partida}); if (!x) return {pronta: true};
  const [a, b] = x.times.map(t => M.daConta(cat.por, t)); let r = {vence: a.length ? 0 : b.length ? 1 : -1, t: 0, vivos: [a.length, b.length]};
  if (a.length && b.length) r = M.lutar(a, b, {semente: x.semente, comMega: cat.comMega ??= M.comMega(Object.values(cat.por))});
  await bd('pvp_fechar_partida', {p_partida: p.partida, p_vence: r.vence, p_ms: r.t, p_vivos: r.vivos}); return {pronta: true};
}
/* PvP ao vivo: as rodadas já aconteceram e estão no banco. Aqui elas são repetidas com as regras publicadas, e o resultado é guardado uma vez só. Partida que ainda não acabou não muda. */
async function julgar(cat, bd, conta, p) {
  if (!Number.isSafeInteger(p.partida) || p.partida < 1) throw new Recusa('invalido', 'Pedido inválido.');
  const x = await bd('vivo_julgar', {p_conta: conta, p_partida: p.partida}); if (!x) return {pronta: true}; const R = VM[x.modo];
  if (!R || R.versao !== x.versao) { await bd('vivo_resultado', {p_partida: p.partida, p_vence: null, p_motivo: 'anulada'}); return {pronta: true}; }
  const s = VB.repetir(R, cat, x.times, x.rodadas, x.r0); if (!s.fim) return {pronta: false};
  await bd('vivo_resultado', {p_partida: p.partida, p_vence: s.fim.vence, p_motivo: s.fim.motivo}); return {pronta: true};
}
const semente = () => crypto.getRandomValues(new Int32Array(1))[0];
/* marca: os 8 primeiros caracteres do código da aba dizem em que versão do jogo ela foi aberta; a função recusa a aba que tenta jogar com outra */
export async function tratar(cat, bd, conta, p, marca = '') {
  const situacao = async () => { const s = await bd('situacao_da_conta', {p_conta: conta}); if (s.suspensa) throw new Recusa('suspensa', s.suspensa); return s; }, st = await situacao();
  // o relógio do jogo desta conta, em ms inteiros; só o servidor o lê, e o navegador recebe pronto
  const comBonus = (r, bonus) => ({...r.progresso.cena, relogio: Math.floor(Date.parse(r.progresso.tempo_ate)), bonus});
  const abrir = async () => { const id = crypto.randomUUID(), aba = marca ? marca + id.slice(8) : id, r = await bd('abrir_progresso', {p_conta: conta, p_aba: aba}); if (!r) return {S: null}; return {S: C.doBanco(r), cena: comBonus(r, st.bonus), versao: +r.progresso.versao, aba, presentes: r.presentes || []}; };
  if (p.op === 'pvp') return duelo(cat, bd, conta, p); if (p.op === 'vivo') return julgar(cat, bd, conta, p);
  if (p.op === 'carregar') {               // se os minutos sem conexão não puderem ser guardados, o jogo abre assim mesmo, de onde estava
    let ausente = null; try { ausente = await continuar(cat, bd, conta, st.bonus.map(b => b.corte ? {...b, fim: Math.min(b.fim, b.corte)} : b)); } catch (e) { console.error('hunt sem conexão:', e.message); }
    const a = await abrir(); return ausente ? {...a, ausente} : a;
  }
  if (p.op === 'novo') {
    if (!H.INICIAIS.includes(p.n)) throw new Recusa('invalido', 'Escolha um dos 15 iniciais.');
    const S = H.novo(cat, p.n), m = C.paraBanco(S).mudancas; m.progresso.cena = {rnd: semente()}; m.progresso.ms = 0;
    await bd('gravar_progresso', {p_conta: conta, p_versao: 0, p_mudancas: m, p_motivo: 'início'}); return abrir();
  }
  if (p.op !== 'jogar' || !Number.isInteger(p.versao) || p.versao < 1 || typeof p.aba !== 'string' || !Array.isArray(p.trechos) || !p.trechos.length || p.trechos.length > 60) throw new Recusa('invalido', 'Pedido inválido.');
  const ticks = p.trechos.reduce((a, t) => a + (Number.isInteger(t?.ticks) && t.ticks >= 0 ? t.ticks : 1e9), 0); if (ticks > MAX_TICKS) throw new Recusa('invalido', 'Tempo demais em um pedido só.');
  const r = await bd('carregar_progresso', {p_conta: conta}); if (!r) throw new Recusa('invalido', 'Conta sem jogo começado.');
  if (r.progresso.aba !== p.aba) throw new Recusa('outra_aba', 'Sua conta foi aberta em outro lugar.');
  if (+r.progresso.versao !== p.versao) throw new Recusa('desatualizado', 'Progresso desatualizado.');
  const S = C.doBanco(r), foto = C.paraBanco(S).foto, J = new Anotada(cat, S, null, comBonus(r, st.bonus)); let igual = true; J.presentes = [...(st.presentes || []), ...(st.itens_a_receber || [])].map(x => ({id: +x.id, valor: +x.valor, ...(x.item && {item: x.item})}));
  for (const t of p.trechos) { try { igual = J.repetir(t); } catch (e) { if (/^trecho inválido/.test(e.message)) throw new Recusa('invalido', e.message); throw e; } if (!igual) break; }
  /* Arena Mística: o sorteio nasce aqui, com sorte que a página não tem como prever, e é guardado junto com o pedido. Pedir de novo devolve o mesmo número */
  const mi = J.esperaSorteio ? J.mistica : null; if (mi && !Number.isInteger(mi.sorte)) mi.sorte = semente();
  const m = C.paraBanco(S, foto).mudancas; m.progresso.cena = J.cena(); delete m.progresso.cena.bonus; delete m.progresso.cena.relogio; m.progresso.aba = p.aba; m.progresso.ms = ticks * H.DT; if (p.fim) m.progresso.cena.saida = true;   // a página avisou que podia estar saindo
  const {local, registro} = J.caderno(foto), g = await bd('gravar_com_registro', {p_conta: conta, p_versao: p.versao, p_mudancas: m, p_motivo: 'hunt', p_envios: J.usados || [], p_registro: registro}), versao = +g.versao;
  // a página ainda conhece os recém-capturados pelo nome que o motor deu
  return igual ? {versao, ...(mi && {sorte: mi.sorte}), bonus: st.bonus, presentes: J.presentes, codigos: Object.fromEntries(Object.entries(g.codigos).map(([id, c]) => [local[id], +c]))} : {versao, divergiu: true};
}
