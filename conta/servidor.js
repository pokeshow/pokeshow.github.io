/* Servidor do jogo. Público de propósito: não há segredo aqui. A função do Supabase importa este arquivo e entrega em "bd" o acesso ao banco.
   Pedidos: {op:'carregar'}, {op:'novo', n}, {op:'jogar', versao, aba, trechos}. */
const {HuntMotor: H, Conversor: C, Partida} = globalThis;
export const MAX_TICKS = 24000;           // 20 minutos de jogo por pedido
class Recusa extends Error { constructor(cod, m) { super(m); this.cod = cod; } }
export {Recusa};
export function preparar(dados) {         // mesmo acerto que a página faz ao carregar o pokedex.json
  dados.forEach(d => { if (d.shiny === '—') d.shiny = 'sim'; if (d.nv != null && d.onde.startsWith('não aparece')) d.nv = null; }); return H.catalogo(dados);
}
const semente = () => crypto.getRandomValues(new Int32Array(1))[0];
/* marca: os 8 primeiros caracteres do código da aba dizem em que versão do jogo ela foi aberta; a função recusa a aba que tenta jogar com outra */
export async function tratar(cat, bd, conta, p, marca = '') {
  const situacao = async () => { const s = await bd('situacao_da_conta', {p_conta: conta}); if (s.suspensa) throw new Recusa('suspensa', s.suspensa); return s; }, st = await situacao();
  // o relógio do jogo desta conta, em ms inteiros; só o servidor o lê, e o navegador recebe pronto
  const comBonus = (r, bonus) => ({...r.progresso.cena, relogio: Math.floor(Date.parse(r.progresso.tempo_ate)), bonus});
  const abrir = async () => { const id = crypto.randomUUID(), aba = marca ? marca + id.slice(8) : id, r = await bd('abrir_progresso', {p_conta: conta, p_aba: aba}); if (!r) return {S: null}; return {S: C.doBanco(r), cena: comBonus(r, st.bonus), versao: +r.progresso.versao, aba, presentes: r.presentes || []}; };
  if (p.op === 'carregar') return abrir();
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
  const S = C.doBanco(r), foto = C.paraBanco(S).foto, J = new Partida(cat, S, null, comBonus(r, st.bonus)); let igual = true; J.presentes = (st.presentes || []).map(x => ({id: +x.id, valor: +x.valor}));
  for (const t of p.trechos) { try { igual = J.repetir(t); } catch (e) { if (/^trecho inválido/.test(e.message)) throw new Recusa('invalido', e.message); throw e; } if (!igual) break; }
  const m = C.paraBanco(S, foto).mudancas; m.progresso.cena = J.cena(); delete m.progresso.cena.bonus; delete m.progresso.cena.relogio; m.progresso.aba = p.aba; m.progresso.ms = ticks * H.DT;
  const g = {p_conta: conta, p_versao: p.versao, p_mudancas: m, p_motivo: 'hunt'}, versao = J.usados?.length ? await bd('gravar_com_envios', {...g, p_envios: J.usados}) : await bd('gravar_progresso', g);
  return igual ? {versao: +versao, bonus: st.bonus, presentes: J.presentes} : {versao: +versao, divergiu: true};
}
