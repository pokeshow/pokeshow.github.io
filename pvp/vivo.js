/* PvP ao vivo: a parte comum do Duelo de Treinadores e da Arena Tática. Aba, time com 3 golpes, fila, desafio a amigo, treino, relógio, resultado e tabela.
   As regras ficam em *-motor.js e o campo em duelo.js / tatica.js. Banco: 0045_vivo.sql. Formato: vivo/FORMATO.md.
   Esta página nunca diz quem venceu: manda só a escolha da rodada, repete as rodadas que o banco mostra e, no fim, pede ao servidor o resultado. */
(function () {
'use strict';
const Q = window.Ranqueado, telas = {}, regras = window.VivoModos; if (!Q || !regras) { window.PvPVivo = {registrar() {}, ocupado: () => false}; return; }
const {esc, nf, relogio, UM} = Q, M = window.PvPMotor, B = window.VivoBase, H = window.HuntMotor;
const dentro = () => window.Conta?.estado === 'dentro' && !!window.Conta.rpc, rpc = (f, a) => window.Conta.rpc(f, a), erroDe = e => window.Conta.traduz?.(e) || 'Não deu certo agora. Tente de novo em instantes.', espera = ms => new Promise(f => setTimeout(f, ms));
const TMP = [['Fácil', 0], ['Normal', 1], ['Difícil', 2]], cat = () => ({por: window.DEX.por}), nomeG = g => esc(g.nome);
let S = null, P = null, vez = 0, tempo = 0, desde = 0, D = {}, ed = null, caixa = null, aba = '', erro = '', nivel = 1, amigos = null, jogo = null, ouvindo = false, enviando = false, falhas = 0;

/* ---------- Registro dos modos ---------- */
function registrar(id, t) { telas[id] = t; window.PvPAbas.push({id, nome: t.nome, sub: t.sub, mostra(c) { caixa = c; aba = id; ed = null; pinta(); if (!P || P.modo !== id) carregar(); }, esconde() { if (jogo) { jogo.fecha?.(); jogo = null; } caixa = null; aba = ''; ed = null; }}); }

/* ---------- Fila e convites ---------- */
const pil = document.createElement('div'); pil.className = 'pr-pi vv-pi'; pil.hidden = true; pil.setAttribute('role', 'status'); document.body.append(pil);
function pilula() {
  const t = S?.fila ? 'fila' : P && !P.fim_ && !P.treino && !(aba === P.modo && Q.onde() === aba) ? 'jogo' : ''; pil.hidden = !t || t === 'fila' && Q.onde() === S.fila.modo; if (pil.dataset.t !== t) { pil.dataset.t = t; pil.innerHTML = t === 'fila' ? `<a href="#pvp" data-ir>Na fila: ${esc(telas[S.fila.modo]?.nome || '')}</a><b></b><button aria-label="Sair da fila" title="Sair da fila">✕</button>` : t ? '<a href="#pvp" data-ir>Sua partida está acontecendo. Voltar</a>' : ''; }
  if (t === 'fila') pil.querySelector('b').textContent = relogio((Date.now() - desde) / 1000); const r = caixa?.querySelector('[data-rel]'); if (r) r.textContent = relogio((Date.now() - desde) / 1000);
}
pil.addEventListener('click', ev => { if (ev.target.closest('button')) return sair(); if (ev.target.closest('[data-ir]')) setTimeout(() => ir(P && !P.fim_ ? P.modo : S.fila.modo), 60); });
async function ir(m) { if (location.hash !== '#pvp') { location.hash = 'pvp'; await espera(80); } Q.mostra(m); }
setInterval(() => { pilula(); batida(); }, 500);
function agendar() { clearTimeout(tempo); if (S && (S.fila || S.desafio) && !S.partida) tempo = setTimeout(pulso, 4000); }
async function pulso() { if (!dentro()) return; const eu = vez; try { const r = await rpc('vivo_pulso'); if (eu === vez) recebe(r); } catch (e) { if (eu === vez) { clearTimeout(tempo); if (S?.fila || S?.desafio) tempo = setTimeout(pulso, 10000); } } }
function recebe(r) {
  const antes = S; S = {fila: r.fila, partida: r.partida, desafio: r.desafio}; if (r.fila) desde = Date.now() - r.fila.s * 1000;
  if (antes?.desafio && !r.desafio && !r.partida) Q.cartao(`<p><b>${esc(antes.desafio.nick)}</b> não aceitou o desafio desta vez.</p>`, 9000);
  if (r.partida && (!P || P.treino || P.id !== r.partida)) entrarNa(r.partida); else if (aba && !P && !ed && (!!antes?.fila !== !!r.fila || !!antes?.desafio !== !!r.desafio)) pinta();
  pilula(); agendar();
}
async function sair() { if (S) S.fila = S.desafio = null; pilula(); if (aba && !P && !ed) pinta(); try { await rpc('vivo_sair'); } catch (e) { pulso(); } }
const recusados = new Set(); let convite = null;
addEventListener('desafio-vivo', ev => {
  const x = ev.detail.find(q => telas[q.modo] && !recusados.has(q.nick)); if (!x || convite?.isConnected || ocupado()) return;
  const c = convite = Q.cartao(`<p><b>${esc(x.nick)}</b> chamou você para ${esc(telas[x.modo].nome)}<span>Partida entre amigos, ao vivo. Não vale pontos.</span></p><p class="pr-m2" role="alert"></p><div class="pr-bs"><button class="b ouro" data-s>Aceitar</button><button class="b off" data-n>Recusar</button></div>`, x.s * 1000, 'gr'), some = () => { recusados.add(x.nick); setTimeout(() => recusados.delete(x.nick), 180000); };
  c.querySelector('.pr-x').addEventListener('click', some);
  const diz = async (b, sim) => { b.disabled = true; try { const r = await rpc('vivo_responder', {p_nick: x.nick, p_aceitar: sim, p_versao: regras[x.modo].versao}); c.remove(); recebe(r); } catch (e) { b.disabled = false; c.querySelector('.pr-m2').textContent = erroDe(e); if (/monte o seu time/i.test(e.message)) { ir(x.modo); } } };
  c.querySelector('[data-s]').onclick = e => diz(e.currentTarget, true); c.querySelector('[data-n]').onclick = e => { some(); diz(e.currentTarget, false); };
});

/* ---------- A partida ---------- */
const R = () => regras[P.modo], devo = p => !p.estado.fim && !p.eu && (R().junto ? !R().precisa || R().precisa(p.estado, p.lado) : p.n % 2 === p.lado);
function nova(x) { const r = regras[x.modo]; return {...x, estado: r.preparar(cat(), x.times, x.r0), eventos: [], n: 0, eu: false, outro: false, fim_: null, pronto: 0}; }
async function entrarNa(id) {
  const eu = vez; if (P?.id === id) return; try { const x = await rpc('vivo_partida', {p_id: id}); if (eu !== vez) return; if (!regras[x.modo] || regras[x.modo].versao !== x.versao) return Q.cartao('<p>O PokeShow foi atualizado. Quando puder, atualize a página para jogar o PvP ao vivo. A sua hunt segue rodando.</p>', 0);
    if (P) largar(); P = nova({id, modo: x.modo, lado: x.lado, nicks: x.nicks.map(n => n || UM), times: x.times, r0: x.r0, am: x.am, treino: false}); for (const q of x.rodadas) passo(q); P.eventos = []; situa(x);
    await ir(P.modo); if (aba !== P.modo) pinta(); avisar(false); ler();
  } catch (e) { if (eu === vez) setTimeout(pulso, 3000); }
}
function treinar(modo, meuTime) {
  const r = regras[modo], rnd = Math.random, nv = B.nivel([meuTime]), esp = window.DEX.dados.filter(e => e.golpes.length && !e.selos.some(s => /MEGA|LEND|MÍT/.test(s)) && e.total >= 400), vistos = new Set(), dele = [];
  while (dele.length < meuTime.length) { const e = esp[rnd() * esp.length | 0]; if (!vistos.has(e.n)) { vistos.add(e.n); dele.push({n: e.n, shiny: false, xp: H.xpTotal(nv), g: []}); } }
  if (P) largar(); P = nova({id: 0, modo, lado: 0, nicks: [window.Conta.nick, 'Computador'], times: [meuTime, dele], r0: 1 + (rnd() * 2147483646 | 0), am: true, treino: true, nivel}); pinta(); avisar(false); vira();
}
/* no treino, o computador escolhe sem ver a escolha da pessoa */
async function vira() { const p = P; if (!p?.treino || p.estado.fim) return; if (!R().junto && p.n % 2 === 1) { await espera(Math.max(700, p.pronto - Date.now())); if (P === p && !p.estado.fim) rodada([null, R().bot(p.estado, 1, Math.random, p.nivel)]); } else if (R().junto && !devo(p)) { await espera(Math.max(500, p.pronto - Date.now())); if (P === p && !p.estado.fim) rodada([{a: 'n'}, R().bot(p.estado, 1, Math.random, p.nivel)]); } }
function rodada(j) { passo({n: P.n, j, r: 1 + (Math.random() * 2147483646 | 0)}); P.eu = P.outro = false; avisar(true); vira(); }
function passo(q) { if (q.n !== P.n) return false; const x = R().aplicar(P.estado, q.j, q.r); P.estado = x.estado; P.eventos = x.eventos; P.n++; return true; }
function situa(x) { P.eu = x.eu; P.outro = x.outro; P.fim = x.estado === 'aberta' ? Date.now() + x.resta : 0; if (x.estado !== 'aberta' && !P.fim_) P.fim_ = {vence: x.vence, motivo: x.motivo, vale: x.vale, pontos: x.pontos, anulada: x.estado === 'anulada'}; }
/* o que veio do banco: aplica as rodadas novas, na ordem */
function chegou(x) { if (!P || P.id !== x.id) return; falhas = 0; let mudou = false; for (const q of x.rodadas) mudou = passo(q) || mudou; if (x.n < P.n) return; situa(x); avisar(mudou); }
/* conta para a tela do modo o que mudou; ela devolve quantos ms dura a animação */
function avisar(novo) {
  if (!P) return; const p = P; p.novo = novo; p.devo = devo(p); const cara = [p.n, p.devo, p.eu, p.outro, !!p.fim_, p.erro || ''].join();
  /* a consulta de rotina que não traz nada novo não redesenha a tela: redesenhar no meio de um toque fazia o toque se perder */
  if (jogo && aba === p.modo && (novo || cara !== p.cara)) { p.cara = cara; const ms = jogo.recebe(p); if (novo) p.pronto = Date.now() + (+ms || 0); } else if (novo) p.pronto = Date.now();
  p.novo = false; if (p.estado.fim || p.fim_) acabou(p); else if (!p.treino && R().junto && !p.eu && !p.devo) manda({a: 'n'});
}
let relogioLer = 0;
function ler(ms = 0) { clearTimeout(relogioLer); const p = P; if (!p || p.treino || p.fim_) return; relogioLer = setTimeout(async () => { if (P !== p) return; try { const x = await rpc('vivo_ler', {p_id: p.id, p_desde: p.n}); if (P === p) chegou(x); } catch (e) { falhas++; } if (P === p && !p.fim_) ler(falhas ? Math.min(10000, 2000 * falhas) : p.estado.fim ? 1500 : p.devo ? 3000 : 1500); }, ms); }
async function manda(j) { const p = P; if (enviando === p.n) return; enviando = p.n; try { const x = await rpc('vivo_jogar', {p_id: p.id, p_n: p.n, p_jogada: j}); if (P === p) { enviando = false; chegou(x); ler(1200); } return true; } catch (e) { if (P === p) { enviando = false; p.eu = false; if (j.a !== 'n') { p.erro = erroDe(e); avisar(false); p.erro = ''; } ler(1500); } return false; } }
/* devolve uma promessa: false se a jogada não chegou ao banco, e a vez volta para a pessoa */
async function jogar(j) { const p = P; if (!p || !p.devo) return false; if (p.treino) { const o = R().junto ? R().bot(p.estado, 1, Math.random, p.nivel) : null; rodada([j, o]); return true; } p.eu = true; p.devo = false; p.cara = ''; if (jogo) jogo.recebe(p); return manda(j); }
async function desistir() { const p = P; if (!p || p.fim_) return; if (p.treino) { p.fim_ = {vence: 1, motivo: 'desistiu', treino: true}; return resultado(p); } try { chegou(await rpc('vivo_desistir', {p_id: p.id})); } catch (e) { ler(); } }
async function acabou(p) {
  if (p.acabando) return; p.acabando = true; if (p.treino) { p.fim_ ||= {...p.estado.fim, treino: true}; await espera(Math.max(0, p.pronto - Date.now())); if (P === p) resultado(p); return; }
  if (!p.fim_) { if (p.lado) await espera(2500); for (let i = 0; i < 6 && P === p && !p.fim_; i++) { try { await window.Conta.julgar(p.id); } catch (e) { if (e?.cod === 'pagina_velha') { p.velha = true; } } if (P !== p) return; try { const x = await rpc('vivo_ler', {p_id: p.id, p_desde: p.n}); if (P !== p) return; situa(x); } catch (e) { /* tenta de novo */ } if (!p.fim_) await espera(2500 * (i + 1)); } }
  await espera(Math.max(0, p.pronto - Date.now())); if (P === p) { p.fim_ ||= {anulada: true}; resultado(p); }
}
const MOTIVO = {desistiu: ['O adversário desistiu.', 'Você desistiu.'], ausente: ['O adversário ficou fora por duas rodadas.', 'Você ficou fora por duas rodadas.'], ilegal: ['O adversário mandou uma jogada inválida.', 'A sua página mandou uma jogada inválida. Atualize a página.'], rodadas: ['A partida chegou ao limite de rodadas, e você estava melhor.', 'A partida chegou ao limite de rodadas, e o adversário estava melhor.']};
function resultado(p) {
  if (S) S.partida = null; pilula(); const f = p.fim_, r = f.anulada ? null : f.vence < 0 ? 0 : f.vence === p.lado ? 1 : -1, t = r == null ? 'Partida anulada' : r > 0 ? 'Vitória!' : r < 0 ? 'Derrota' : 'Empate', pt = f.treino ? 'Treino, não vale pontos' : r == null ? (p.velha ? 'O PokeShow foi atualizado. Recarregue a página antes da próxima partida.' : 'Ninguém ganhou nem perdeu pontos') : p.am ? 'Entre amigos, não vale pontos' : f.vale ? `${f.pontos >= 0 ? '+' : '−'}${Math.abs(f.pontos)} pontos` : 'Esta partida não valeu pontos';
  if (aba !== p.modo || !caixa) { Q.cartao(`<p class="${r > 0 ? 'v' : r < 0 ? 'd' : ''}"><b>${t}</b> contra ${esc(p.nicks[1 - p.lado])}<span>${pt}</span></p>`, 15000); if (P === p) P = null; return; }
  caixa.querySelector('.vv-res')?.remove(); const d = document.createElement('div'); d.className = 'vv-res ' + (r > 0 ? 'v' : r < 0 ? 'd' : ''); d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-label', t);
  d.innerHTML = `<div><b>${t}</b><p>contra ${esc(p.nicks[1 - p.lado])}</p>${MOTIVO[f.motivo] && r ? `<p class="pr-s">${MOTIVO[f.motivo][r > 0 ? 0 : 1]}</p>` : ''}<strong>${pt}</strong><div class="pr-bs"><button class="b ouro" data-v="${p.treino ? 'treina' : p.am ? 'volta' : 'busca'}">${p.treino ? 'Treinar de novo' : p.am ? 'Voltar' : 'Procurar outro'}</button>${p.treino || !p.am ? '<button class="b off" data-v="volta">Voltar</button>' : ''}</div></div>`;
  d.onclick = ev => { const v = ev.target.closest('[data-v]')?.dataset.v; if (!v) return; const time = p.times[0]; largar(); if (v === 'treina') return treinar(p.modo, time); pinta(); carregar(); if (v === 'busca') buscar(); }; caixa.querySelector('.vv-jogo').append(d); d.querySelector('button').focus({preventScroll: true});
}
function largar() { clearTimeout(relogioLer); if (jogo) { jogo.fecha?.(); jogo = null; } P = null; enviando = false; falhas = 0; }
const ocupado = () => !!(P && !P.fim_);
/* o relógio da rodada */
function batida() {
  const e = caixa?.querySelector('.vv-rel'); if (!e || !P) return; const p = P, s = p.fim && !p.estado.fim && !p.fim_ ? Math.max(0, (p.fim - Date.now()) / 1000) : null; e.hidden = s == null; if (s == null) return;
  e.firstElementChild.style.transform = `scaleX(${Math.min(1, s / R().prazo)})`; e.lastElementChild.textContent = p.devo ? `${Math.ceil(s)} s` : ''; e.classList.toggle('fim', p.devo && s < 8);
}

/* ---------- Sala de entrada do modo ---------- */
async function carregar() { if (!dentro() || !aba) return; const m = aba, eu = vez; try { const r = await rpc('vivo_tela', {p_modo: m}); if (eu !== vez) return; D[m] = r; erro = ''; recebe(r); } catch (e) { if (eu !== vez) return; erro = erroDe(e); } if (aba === m && !P && !ed) pinta(); }
const aviso = (t, bom) => { const p = caixa?.querySelector('.pr-m'); if (p) { p.textContent = t || ''; p.classList.toggle('bom', !!bom); } };
const guardado = m => D[m]?.times?.[m] || [], meuTime = m => { const c = new Map(Q.meus().map(p => [+p.cod, p])); return guardado(m).map(q => ({q, p: c.get(+q.c)})).filter(x => x.p); };
const paraMotor = l => l.map(({q, p}) => ({n: p.n, shiny: !!p.shiny, xp: p.xp, g: q.g, f: q.f, k: q.k}));
const golpesDe = (m, p, nomes) => B.golpes(window.DEX.por[p.n], nomes, H.nivel(p.xp)), fichaG = (m, g) => `<span class="vv-g">${window.DEX.etiqueta(g.tipo)}<b>${nomeG(g)}</b><small>${regras[m].golpe ? esc(regras[m].golpe(g).classe) : `Poder ${g.poder}`}</small></span>`;
function pinta() {
  if (!caixa) return; const m = aba, t = telas[m], r = regras[m], d = D[m]; if (jogo) { jogo.fecha?.(); jogo = null; }
  if (P && P.modo === m) { caixa.innerHTML = `<div class="vv-jogo"><header class="vv-top"><span><b>${esc(P.nicks[P.lado])}</b> contra <b>${esc(P.nicks[1 - P.lado])}</b></span><small>${P.treino ? 'Treino' : P.am ? 'Entre amigos' : 'Vale pontos'} · Nível da luta: ${nf(B.nivel(P.times))}</small><button class="b off" data-des>Desistir</button></header><div class="vv-rel" hidden><i></i><b></b></div><div class="vv-campo"></div></div>`;
    jogo = t; P.novo = false; P.devo = devo(P); t.abre(caixa.querySelector('.vv-campo'), P); batida(); const j = caixa.closest('.jc'); if (j) j.scrollTop += caixa.getBoundingClientRect().top - j.getBoundingClientRect().top - 8; const b = caixa.querySelector('[data-des]'); b.onclick = () => { if (b.dataset.c) return desistir(); b.dataset.c = 1; b.textContent = 'Tem certeza?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.c; b.textContent = 'Desistir'; } }, 4000); }; if (P.fim_) resultado(P); return; }
  if (!dentro()) { caixa.innerHTML = '<p class="pr-n">Entre na sua conta para jogar.</p>'; return; }
  if (!d) { caixa.innerHTML = erro ? `<p class="pr-n">${esc(erro)}</p><p class="pr-n"><button class="b" data-ler>Tentar de novo</button></p>` : '<p class="pr-n">Carregando…</p>'; const b = caixa.querySelector('[data-ler]'); if (b) b.onclick = () => { erro = ''; pinta(); carregar(); }; return; }
  const l = meuTime(m), tem = l.length >= r.min, nv = H.nivel(window.Conta.ligado?.J?.S.xp || 0), baixo = nv < d.nivel, fila = S?.fila, u = d.eu, busca = fila && fila.modo === m;
  caixa.innerHTML = `<div class="pr-g"><div class="pr-e">
    <section class="pr-c vv-play">${busca ? `<button class="b off pr-go" data-a="sai">Cancelar busca</button><p class="pr-te"><b data-rel>${relogio((Date.now() - desde) / 1000)}</b>${fila.n > 1 ? `${nf(fila.n)} jogadores na fila` : 'Só você na fila por enquanto'}</p><p class="pr-s">Pode fechar esta janela e continuar caçando. Quando alguém aparecer, a partida abre sozinha.</p>`
      : S?.desafio ? `<p class="pr-te"><b>Desafio enviado</b>Esperando ${esc(S.desafio.nick)} aceitar, até 3 minutos</p><button class="b off" data-a="sai">Cancelar</button>`
      : `<button class="b ouro pr-go" data-a="busca" ${tem && !baixo && !d.lotado ? '' : 'disabled'}>Procurar adversário</button>${!tem ? `<p class="pr-s">Monte o seu time primeiro: ${r.min === r.max ? r.min : `de ${r.min} a ${r.max}`} pokémons.</p>` : baixo ? `<p class="pr-s">A fila abre no nível ${nf(d.nivel)} de treinador. Você está no ${nf(nv)}.</p>` : d.lotado ? '<p class="pr-s">Este modo está fechado agora. Ele volta à meia-noite, no horário de Brasília.</p>' : ''}
      <div class="vv-2"><button class="b" data-a="treina" ${tem ? '' : 'disabled'}>Treinar contra o computador</button><button class="b" data-a="amigo" ${tem && !d.lotado ? '' : 'disabled'}>Desafiar um amigo</button></div>
      <fieldset class="pr-mo"><legend>Dificuldade do treino</legend>${TMP.map(([n, v]) => `<button data-nv="${v}" aria-pressed="${nivel === v}">${n}</button>`).join('')}</fieldset>`}<div class="vv-am" hidden></div></section><p class="pr-m" role="status"></p>
    <section class="pr-c"><header><h3>Seu time</h3><button class="b${l.length ? '' : ' ouro'}" data-a="edita" ${busca ? 'disabled' : ''}>${l.length ? 'Editar' : 'Montar time'}</button></header>${l.length ? `<div class="vv-tm">${l.map(({q, p}) => `<div>${Q.linhaPk(p)}<div class="vv-gs">${golpesDe(m, p, q.g).map(g => fichaG(m, g)).join('')}</div></div>`).join('')}</div>${guardado(m).length > l.length ? '<p class="pr-s">Um pokémon deste time não está mais com você. Edite o time.</p>' : ''}` : '<p class="pr-s">Escolha os pokémons e 3 golpes para cada um. A escolha dos golpes é metade da estratégia.</p>'}</section>
  </div><div class="pr-d"><section class="pr-c vv-reg"><header><h3>Como se joga</h3></header>${t.regras}<p class="pr-s">Luta nivelada: o pokémon de menor nível entre os dois times dá o nível de todos. IV, qualidade, potência e shiny não mudam a força aqui, então ganha quem escolhe melhor.</p></section>
    <section class="pr-c"><header><h3>Tabela da semana</h3><span class="pr-s"><b>${nf(u.pontos)}</b> pontos seus</span></header><p class="pr-ql">${Q.conta(u.v, u.d)}</p>${d.tabela.length ? `<ol class="pr-tb vv-tb">${d.tabela.map(x => `<li ${x.nick === window.Conta.nick ? 'aria-current="true"' : ''}><b>${nf(x.pos)}</b><button data-pf="${esc(x.nick)}">${window.Conta.nickCor(x.nick, x.cor)}</button><small>${nf(x.v)} V · ${nf(x.d)} D</small><span>${nf(x.pontos)}</span></li>`).join('')}</ol>` : '<p class="pr-s">Ninguém na tabela ainda. A primeira partida da semana pode ser a sua.</p>'}</section>
    ${d.historico.length ? `<section class="pr-c"><h3>Últimas partidas</h3><ul class="vv-hi">${d.historico.map(h => `<li class="${h.r > 0 ? 'v' : h.r < 0 ? 'd' : ''}"><i>${h.r > 0 ? 'V' : h.r < 0 ? 'D' : 'E'}</i><span>${esc(h.nick || UM)}</span><b>${h.am ? 'Entre amigos' : h.vale ? `${h.pontos >= 0 ? '+' : '−'}${Math.abs(h.pontos)}` : 'Sem pontos'}</b></li>`).join('')}</ul></section>` : ''}</div></div>`;
  caixa.onclick = clique;
}
async function buscar() { aviso(''); try { recebe(await rpc('vivo_entrar', {p_modo: aba, p_versao: regras[aba].versao})); if (aba && !P) pinta(); } catch (e) { aviso(erroDe(e)); } }
async function clique(ev) {
  const b = ev.target.closest('button'); if (!b || b.disabled || P || ed) return; const d = b.dataset, m = aba;
  if (d.pf) return window.Social?.perfil?.(d.pf); if (d.nv) { nivel = +d.nv; for (const x of caixa.querySelectorAll('[data-nv]')) x.setAttribute('aria-pressed', x === b); return; }
  if (d.am) { b.disabled = true; try { const r = await rpc('vivo_desafiar', {p_nick: d.am, p_modo: m, p_versao: regras[m].versao}); recebe(r); if (aba && !P) pinta(); } catch (e) { b.disabled = false; aviso(erroDe(e)); } return; }
  if (d.a === 'busca') { b.disabled = true; await buscar(); if (b.isConnected) b.disabled = false; } else if (d.a === 'sai') sair(); else if (d.a === 'treina') treinar(m, paraMotor(meuTime(m))); else if (d.a === 'edita') editar();
  else if (d.a === 'amigo') { const c = caixa.querySelector('.vv-am'); c.hidden = false; c.innerHTML = '<p class="pr-s">Procurando os seus amigos…</p>'; try { const l = (await rpc('amigos_lista')).amigos, on = l.filter(a => a.on); c.innerHTML = on.length ? `<p class="pr-s">Amigos online agora. O convite aparece para ele em até 1 minuto.</p><div class="pr-bs">${on.map(a => `<button class="b" data-am="${esc(a.nick)}">${esc(a.nick)}</button>`).join('')}</div>` : `<p class="pr-s">${l.length ? 'Nenhum amigo online agora.' : 'Você ainda não tem amigos na lista. Adicione em Amigos.'}</p>`; } catch (e) { c.innerHTML = ''; aviso(erroDe(e)); } }
}

/* ---------- Montagem do time: pokémons, 3 golpes e, se o modo usa, casas ---------- */
function editar() {
  const m = aba, r = regras[m], todos = Q.meus().sort((a, b) => Q.poder(b) - Q.poder(a)); if (!todos.length) return aviso('Os seus pokémons ainda estão sendo guardados. Tente de novo em instantes.');
  /* golpes já escolhidos no outro modo valem de começo aqui */
  const c = new Map(todos.map(p => [+p.cod, p])), antes = {}; for (const l of Object.values(D[m].times || {})) for (const q of l) if (q.g?.length) antes[q.c] = q.g; for (const q of guardado(m)) antes[q.c] = q.g;
  ed = {m, r, c, todos, antes, time: guardado(m).filter(q => c.has(+q.c)).map(q => ({c: +q.c, g: golpesDe(m, c.get(+q.c), q.g).map(g => g.nome), f: q.f, k: q.k})), sel: 0, busca: '', raca: ''}; if (r.casas) for (const q of ed.time) if (!filas().includes(q.f)) casa(q);
  caixa.innerHTML = `<div class="pr-ed vv-ed"><header><button class="b off" data-e="volta">Voltar</button><h3>Seu time: ${esc(telas[m].nome)}</h3></header><div class="vv-es"></div><p class="pr-m" role="status"></p><div class="vv-eg"><div class="vv-gl"></div><div class="pr-li"><div class="pr-fi"><input name="busca" type="search" placeholder="Nome do pokémon" aria-label="Procurar pelo nome" autocomplete="off"><select name="raca" aria-label="Raça"><option value="">Todas as raças</option>${M.TIPOS.map(t => `<option>${t}</option>`).join('')}</select></div><div class="pr-ls"></div></div></div><footer><span class="pr-s"></span><button class="b ouro" data-e="salva">Salvar time</button></footer></div>`;
  caixa.onclick = cliqueEd; for (const x of caixa.querySelectorAll('[name]')) x.oninput = () => { ed[x.name] = x.name === 'busca' ? Q.liso(x.value.trim()) : x.value; lista(); }; pintaEd(); lista(); const j = caixa.closest('.jc'); if (j) j.scrollTop = 0;
}
const filas = () => ed.r.filas || [0, 1, 2, 3, 4];
function casa(q) { const e = window.DEX.por[ed.c.get(q.c).n], fs = e.alcance > 1 ? filas().slice().reverse() : filas(); for (const f of fs) for (const k of [3, 4, 2, 5, 1, 6, 0, 7]) if (M.existe(k, f + M.META) && !ed.time.some(o => o !== q && o.f === f && o.k === k)) { q.f = f; q.k = k; return; } }
function pintaEd() {
  const {r, m, time, c} = ed; ed.sel = Math.min(ed.sel, Math.max(0, time.length - 1)); const q = time[ed.sel], p = q && c.get(q.c); if (q && ed.de !== q.c) { ed.de = q.c; ed.topo = q.g.slice(); }   // os já escolhidos aparecem primeiro, e a ordem não pula enquanto a pessoa mexe
  caixa.querySelector('.vv-es').innerHTML = Array.from({length: r.max}, (_, i) => { const x = time[i], y = x && c.get(x.c); return y ? `<div class="vv-sl" ${i === ed.sel ? 'aria-current="true"' : ''}><button data-sel="${i}">${window.DEX.sprite(window.DEX.por[y.n], y.shiny)}<strong>${esc(Q.nomeDe(y))}</strong><small>${x.g.length} de 3 golpes</small></button><button class="vv-x" data-tira="${i}" aria-label="Tirar ${esc(Q.nomeDe(y))} do time">✕</button></div>` : `<div class="vv-sl vazio"><span>${i < r.min ? 'Escolha um pokémon' : 'Opcional'}</span></div>`; }).join('');
  const e = p && window.DEX.por[p.n], todos = e ? e.golpes.filter(g => g[1] <= H.nivel(p.xp)).map(g => B.golpes(e, [g[0]])[0]).sort((a, b) => ed.topo.includes(b.nome) - ed.topo.includes(a.nome) || a.poder - b.poder) : [];
  caixa.querySelector('.vv-gl').innerHTML = !p ? '<p class="pr-n">Escolha um pokémon na lista para ver os golpes dele.</p>' : `<h3>Golpes de ${esc(e.nome)}<small>${q.g.length} de 3</small></h3><div class="vv-lg">${todos.map(g => { const x = r.golpe ? r.golpe(g) : {classe: `Poder ${g.poder}`, resumo: ''}; return `<button data-g="${esc(g.nome)}" aria-pressed="${q.g.includes(g.nome)}">${window.DEX.etiqueta(g.tipo)}<b>${nomeG(g)}</b><em>${esc(x.classe)}</em><small>${esc(x.resumo)}</small></button>`; }).join('')}</div>${r.casas ? `<h3>Onde ele começa</h3><div class="vv-tb8">${filas().map((f, y) => Array.from({length: 8}, (_, k) => { if (!M.existe(k, f + M.META)) return ''; const o = time.find(t => t.f === f && t.k === k); return `<button data-ca="${f}.${k}" style="grid-area:${y + 1}/${k + 1}" ${o === q ? 'aria-current="true"' : ''} aria-label="Fileira ${y + 1}, coluna ${k + 1}, ${o ? esc(Q.nomeDe(c.get(o.c))) : 'vazia'}">${o ? `<span class="mini">${window.DEX.sprite(window.DEX.por[c.get(o.c).n], c.get(o.c).shiny)}</span>` : ''}</button>`; }).join('')).join('')}</div>` : ''}`;
  const falta = r.min - time.length, sem = time.find(x => !x.g.length), b = caixa.querySelector('[data-e=salva]'); b.disabled = falta > 0 || !!sem; caixa.querySelector('footer .pr-s').textContent = falta > 0 ? `${falta > 1 ? 'Faltam' : 'Falta'} ${falta} pokémon${falta > 1 ? 's' : ''}.` : sem ? `Escolha pelo menos um golpe para ${Q.nomeDe(c.get(sem.c))}.` : 'Tudo pronto para salvar.';
  for (const x of caixa.querySelectorAll('[data-pk]')) x.setAttribute('aria-pressed', time.some(t => t.c === +x.dataset.pk));
}
function lista() { const l = ed.todos.filter(p => (!ed.busca || Q.liso(window.DEX.por[p.n].nome).includes(ed.busca)) && (!ed.raca || window.DEX.por[p.n].tipos.includes(ed.raca))); caixa.querySelector('.pr-ls').innerHTML = l.slice(0, 60).map(p => `<button data-pk="${+p.cod}" aria-pressed="${ed.time.some(t => t.c === +p.cod)}">${Q.linhaPk(p)}</button>`).join('') + (l.length > 60 ? `<p class="pr-s">Mostrando 60 de ${nf(l.length)}. Procure pelo nome para achar os outros.</p>` : l.length ? '' : '<p class="pr-s">Nenhum pokémon encontrado.</p>'); }
async function cliqueEd(ev) {
  const b = ev.target.closest('button'); if (!b || b.disabled || !ed) return; const d = b.dataset, {time, c, m, r} = ed, q = time[ed.sel]; aviso('');
  if (d.sel) ed.sel = +d.sel; else if (d.tira) time.splice(+d.tira, 1);
  else if (d.pk) { const k = +d.pk, i = time.findIndex(t => t.c === k); if (i >= 0) ed.sel = i; else if (time.length >= r.max) return aviso(`O time já tem ${r.max} pokémons. Tire um para colocar outro.`); else { const n = {c: k, g: golpesDe(m, c.get(k), ed.antes[k]).map(g => g.nome)}; time.push(n); if (r.casas) casa(n); ed.sel = time.length - 1; } }
  else if (d.g) { const i = q.g.indexOf(d.g); if (i >= 0) q.g.splice(i, 1); else if (q.g.length >= 3) return aviso('São no máximo 3 golpes. Desmarque um para trocar.'); else q.g.push(d.g); }
  else if (d.ca) { const [f, k] = d.ca.split('.').map(Number), o = time.find(t => t.f === f && t.k === k); if (o && o !== q) { o.f = q.f; o.k = q.k; } q.f = f; q.k = k; }
  else if (d.e === 'volta') { ed = null; return pinta(); }
  else if (d.e === 'salva') { b.disabled = true; try { const t = time.map(({c, g, f, k}) => r.casas ? {c, g, f, k} : {c, g}); await rpc('vivo_salvar', {p_modo: m, p_time: t}); D[m].times = {...D[m].times, [m]: t}; ed = null; pinta(); aviso('Time salvo e pronto para jogar.', true); } catch (e) { b.disabled = false; aviso(erroDe(e)); } return; }
  else return; const y = caixa.querySelector('.vv-lg')?.scrollTop; pintaEd(); const g = caixa.querySelector('.vv-lg'); if (g && d.g) g.scrollTop = y;
}

/* ---------- Entrou ou saiu da conta ---------- */
function troca() { if (dentro()) { if (!ouvindo) { ouvindo = true; pulso(); if (aba) carregar(); } return; } ouvindo = false; vez++; clearTimeout(tempo); largar(); S = ed = null; D = {}; pilula(); if (caixa) pinta(); }
addEventListener('conta', troca); window.PvPVivo = {registrar, jogar, desistir, ocupado}; troca();
})();
