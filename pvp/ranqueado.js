/* PvP contra outros jogadores, para quem está na conta: aba Ranqueado da janela PvP, busca de adversário, luta reassistida e PvP amistoso.
   Regras da "Wiki Completa.txt" (PvP Ranqueado e PvP amistoso) e do vídeo do PokeIdle. Banco: 0039_pvp.sql.
   Esta página nunca diz quem venceu nem que pokémons tem: ela pede ao banco para entrar na fila, pede ao servidor o resultado (Conta.duelo) e depois repete a luta com a mesma semente, só para mostrar.
   A busca segue com a janela fechada e a hunt rodando. Consulta o banco a cada 10 segundos só enquanto espera uma luta ou a resposta de um desafio.
   O simulador (pvp.js) continua igual, na aba Treinamento. Sem conta (página do claude.ai), só ele aparece. */
(function () {
'use strict';
if (!window.POKESHOW?.supabaseUrl || !window.PvP || !document.getElementById('conta-botao')) return;
const M = window.PvPMotor, H = () => window.HuntMotor, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = v => Number(v).toLocaleString('pt-BR');
const dentro = () => window.Conta?.estado === 'dentro' && !!window.Conta.rpc, rpc = (f, a) => window.Conta.rpc(f, a), erroDe = e => window.Conta.traduz?.(e) || 'Não deu certo agora. Tente de novo em instantes.';
const ler = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, gravar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
const relogio = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, ALC = ['', 'Corpo a corpo', 'Alcance 2', 'Alcance 3', 'Alcance 4'], UM = 'Um jogador';
const ha = m => m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`, liso = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- Ranks ---------- */
const RANKS = [['Bronze', '#d08a56', '#7c4524'], ['Prata', '#d5dde8', '#7b889b'], ['Ouro', '#ffd15c', '#b07a14'], ['Platina', '#7fe3cf', '#2b8377'], ['Diamante', '#8fc7ff', '#3565c4'], ['Mestre', '#d59bff', '#7a34b8'], ['Grão Mestre', '#ff8f8f', '#b32a45'], ['Challenger', '#ffe9a8', '#e0591f']], DIV = ['I', 'II', 'III'];
/* Mestre, Grão Mestre e Challenger são vagas: 1.500 pontos e a posição na tabela */
function rank(pr, partidas, pos) {
  if (partidas < 5) return {t: -1, nome: 'Não classificado', falta: 5 - partidas};
  if (pr >= 1500 && pos && pos <= 500) { const t = pos <= 100 ? 7 : pos <= 250 ? 6 : 5; return {t, nome: RANKS[t][0]}; }
  const p = Math.min(1499, pr), t = Math.floor(p / 300), d = Math.floor(p % 300 / 100); return {t, nome: `${RANKS[t][0]} ${DIV[d]}`, barra: pr >= 1500 ? 100 : p % 100};
}
function emblema(t, tam = 64) {
  const [, a, b] = RANKS[t] || ['', '#8f7c84', '#4d3a43'], asa = t > 3 ? `<path d="M15 25 2 15l3 15 13 9zM49 25l13-10-3 15-13 9z" fill="${a}" stroke="${b}" stroke-width="2" stroke-linejoin="round"/>` : '', pontas = t > 4 ? `<path d="M22 13 25 3l7 7 7-7 3 10z" fill="${a}" stroke="${b}" stroke-width="2" stroke-linejoin="round"/>` : '';
  return `<svg class="pr-em" style="width:${tam}px;height:${tam}px" viewBox="0 0 64 64" aria-hidden="true">${asa}${pontas}<path d="M32 11 50 18v15c0 12-8 20-18 26-10-6-18-14-18-26V18z" fill="${b}"/><path d="M32 16 46 21v12c0 9-6 15-14 20-8-5-14-11-14-20V21z" fill="${a}"/><path d="M32 16 46 21v12c0 9-6 15-14 20z" fill="${b}" opacity=".35"/>${t < 0 ? '<path d="M27 28a5 5 0 1 1 7 5c-2 1-2 2-2 4m0 4v1" fill="none" stroke="#2a1520" stroke-width="3.5" stroke-linecap="round"/>' : `<path d="m32 24 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff" opacity=".92"/>`}</svg>`;
}
const noPerfil = p => { const r = rank(p.pr, p.partidas, p.pos); return `<div class="pr-pf">${emblema(r.t, 56)}<p><b>${r.nome}</b><span>${r.t < 0 ? 'Ainda nas 5 primeiras lutas da semana' : `${nf(p.pr)} pontos nesta semana, ${nf(p.v)} vitórias e ${nf(p.d)} derrotas`}</span></p></div>`; };

/* ---------- Busca: funciona com a janela fechada ---------- */
let P = null, vista = null, vez = 0, tempo = 0, desdeFila = 0, pedindo = 0, autoEm = 0, ouvindo = false, convite = null;
const pilula = document.createElement('div'); pilula.className = 'pr-pi'; pilula.hidden = true; pilula.setAttribute('role', 'status'); document.body.append(pilula);
const cartoes = document.createElement('div'); cartoes.className = 'pr-av'; cartoes.setAttribute('aria-live', 'polite'); document.body.append(cartoes);
function mostraPilula() {
  const t = !P ? '' : P.fila ? 'fila' : P.aberta ? 'aberta' : ''; pilula.hidden = !t; if (pilula.dataset.t !== t) { pilula.dataset.t = t; pilula.innerHTML = t === 'fila' ? '<a href="#pvp">Na fila PvP</a><b></b><button aria-label="Sair da fila do PvP" title="Sair da fila">✕</button>' : t ? '<a href="#pvp">Adversário encontrado, lutando…</a>' : ''; }
  if (t === 'fila') { const s = relogio((Date.now() - desdeFila) / 1000); pilula.querySelector('b').textContent = s; const g = tela?.querySelector('[data-rel]'); if (g) g.textContent = s; }
}
pilula.addEventListener('click', ev => { if (ev.target.closest('button')) sair(); });
setInterval(() => { mostraPilula(); if (aberta && D) contagens(); }, 1000);
function cartao(html, ms, cls = '') { const c = document.createElement('div'); c.className = 'pr-ct ' + cls; c.innerHTML = html + '<button class="pr-x" aria-label="Fechar aviso">✕</button>'; c.querySelector('.pr-x').onclick = () => c.remove(); while (cartoes.children.length > 2) cartoes.firstChild.remove(); cartoes.append(c); if (ms) setTimeout(() => c.remove(), ms); return c; }
/* guarda a situação que veio do banco e reage ao que mudou */
function recebe(r) {
  const antes = P; P = r; if (r.fila) desdeFila = Date.now() - r.fila.s * 1000;
  if (vista === null) vista = r.ultima || 0; else if ((r.ultima || 0) > vista) { vista = r.ultima; terminou(r.ultima); }
  if (antes?.desafio && !r.desafio && !r.aberta && r.ultima === antes.ultima) cartao(`<p><b>${esc(antes.desafio)}</b> não aceitou o desafio desta vez.</p>`, 9000);
  if (r.aberta && r.lutar && pedindo !== r.aberta) resolver(r.aberta);
  if (r.auto && !r.fila && !r.aberta && !autoEm) { autoEm = setTimeout(() => { autoEm = 0; if (P?.auto && !P.fila && !P.aberta) entrar(true); }, (r.espera + 1) * 1000); }
  mostraPilula(); if (aberta && antes && (!!antes.fila !== !!r.fila || antes.aberta !== r.aberta)) pintaBusca(); agendar();
}
function agendar(ms) { clearTimeout(tempo); if (P && (P.fila || P.aberta || P.desafio)) tempo = setTimeout(pulso, ms || (P.aberta ? 3000 : 10000)); }
async function pulso() { if (!dentro()) return; const eu = vez; try { const r = await rpc('pvp_pulso'); if (eu === vez) recebe(r); } catch (e) { if (eu === vez) agendar(20000); } }
async function resolver(id) {
  pedindo = id; const eu = vez; try { await window.Conta.duelo(id); if (eu === vez) await pulso(); }
  catch (e) { if (eu !== vez) return; if (e?.cod === 'pagina_velha') { cartao('<p>O PokeShow foi atualizado. Quando puder, atualize a página para continuar no PvP. A sua hunt segue rodando.</p>', 0); sair(); } else { setTimeout(() => { if (pedindo === id) pedindo = 0; }, 8000); agendar(9000); } }
}
async function entrar(auto) {
  const eu = vez; aviso(''); try { const r = await rpc('pvp_entrar'); if (eu === vez) { recebe(r); if (aberta) pintaBusca(); } }
  catch (e) { if (eu !== vez) return; aviso(erroDe(e)); if (auto && P) { clearTimeout(autoEm); autoEm = setTimeout(() => { autoEm = 0; if (P?.auto && !P.fila) entrar(true); }, 600000); } }
}
async function sair() { clearTimeout(autoEm); autoEm = 0; if (P) { P.fila = null; P.auto = false; if (D) D.eu.auto = false; } mostraPilula(); if (aberta) pintaBusca(); try { await rpc('pvp_sair'); pulso(); } catch (e) { aviso(erroDe(e)); pulso(); } }

/* ---------- Fim de uma luta ---------- */
const MODOS = {completa: 'Abrir a luta', aviso: 'Só avisar', nada: 'Não mostrar'}, modo = () => MODOS[ler('ps-pvp-tela', 'completa')] ? ler('ps-pvp-tela', 'completa') : 'completa';
const pontos = x => x.am ? 'amistoso' : x.vale ? `${x.pr >= 0 ? '+' : '−'}${Math.abs(x.pr)} pontos${x.tokens ? ` e ${premio(x.tokens)}` : ''}` : 'não valeu pontos', premio = n => `${nf(n)} Boss Token${n > 1 ? 's' : ''}`;
async function terminou(id) {
  const eu = vez; if (aberta) carregar(); let x; try { x = await rpc('pvp_fita', {p_id: id}); } catch (e) { return; } if (eu !== vez) return;
  const m = x.am && modo() === 'nada' ? 'aviso' : modo(); if (m === 'nada') return;
  // não atrapalha quem está digitando, lendo outra janela ou com a aba escondida: aí vira aviso
  const livre = !document.hidden && !document.querySelector('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') && ['', 'hunt', '#hunt', '#pvp'].includes(location.hash) && !ed && !window.PvPVivo?.ocupado();
  if (m === 'completa' && livre) return assistir(x);
  const r = x.vence < 0 ? 0 : x.vence === x.lado ? 1 : -1, c = cartao(`<p class="${r > 0 ? 'v' : r < 0 ? 'd' : ''}"><b>${r > 0 ? 'Vitória' : r < 0 ? 'Derrota' : 'Empate'}</b> contra ${esc(x.nick || UM)}<span>${pontos(x)}</span></p><button class="b" data-as>Assistir</button>`, 15000);
  c.querySelector('[data-as]').onclick = () => { c.remove(); assistir(x); };
}
async function assistir(x) {
  if (typeof x === 'number') { try { x = await rpc('pvp_fita', {p_id: x}); } catch (e) { return aviso(erroDe(e)); } }
  if (!x.times) return aviso('Esta luta tem mais de 24 horas e não pode mais ser assistida.');
  if (location.hash !== '#pvp') { location.hash = 'pvp'; await new Promise(f => setTimeout(f, 60)); } if (!el) return;
  const por = window.DEX.por, t = x.times.map(l => M.daConta(por, l)), meu = x.lado, r = x.vence < 0 ? 0 : x.vence === meu ? 1 : -1, nick = x.nick || UM;
  mostra('fita'); fitaEl.innerHTML = `<button class="b off" data-volta>Voltar</button><p><b>${esc(window.Conta.nick)}</b> contra <b>${esc(nick)}</b></p><span>${x.am ? 'PvP amistoso' : 'PvP ranqueado'}</span>`;
  const certo = t[0].length && t[1].length && window.PvP.fita({times: [t[meu], t[1 - meu]], nomes: [window.Conta.nick, nick], semente: x.semente, gira: !!meu, vence: meu && x.vence >= 0 ? 1 - x.vence : x.vence, ms: x.ms, nota: x.am ? 'Amistoso, não vale pontos' : pontos(x)[0].toUpperCase() + pontos(x).slice(1)});
  if (!certo) { mostra('ranq'); aviso(`${r > 0 ? 'Você venceu' : r < 0 ? 'Você perdeu' : 'Empate'}: ${pontos(x)}. Esta luta não pode ser reassistida nesta versão do jogo.`); }
}

/* ---------- Janela ---------- */
let el = null, tela = null, abas = null, fitaEl = null, aberta = false, onde = 'ranq', D = null, erro = '', ed = null, carregado = 0;
/* Outros modos se registram aqui, antes de a janela abrir: {id, nome, sub, mostra(caixa), esconde()} (pvp/vivo.js) */
const EXTRAS = window.PvPAbas = [], caixas = {};
const abrir0 = window.PvP.abrir;
window.PvP.abrir = (e, dex) => { abrir0(e, dex); monta(e); };
function monta(e) {
  el = e; abas = document.createElement('nav'); abas.className = 'pr-ab'; abas.setAttribute('aria-label', 'Modos do PvP'); fitaEl = document.createElement('div'); fitaEl.className = 'pr-ft'; tela = document.createElement('div'); tela.className = 'pr'; el.prepend(abas, fitaEl); el.append(tela); for (const x of EXTRAS) { const c = caixas[x.id] = document.createElement('div'); c.className = 'pr pr-extra'; c.dataset.x = x.id; el.append(c); for (const t of ['click', 'pointerdown', 'input', 'change']) c.addEventListener(t, ev => ev.stopPropagation()); }
  // os cliques daqui não chegam ao simulador, que ouve o mesmo elemento
  for (const [x, f] of [[abas, clique], [fitaEl, clique], [tela, clique]]) { x.addEventListener('click', ev => { ev.stopPropagation(); f(ev); }); for (const t of ['pointerdown', 'input', 'change']) x.addEventListener(t, ev => ev.stopPropagation()); }
  tela.addEventListener('input', digitou); tela.addEventListener('change', digitou); tela.addEventListener('pointerdown', pega); tela.addEventListener('pointermove', move); tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
  mostra(dentro() ? 'ranq' : 'treino'); addEventListener('hashchange', visivel); visivel();
}
function visivel() { const a = location.hash === '#pvp' && !!el; if (a === aberta) return; aberta = a; if (a) { if (onde === 'fita') return; if (!ed) carregar(); } }
function mostra(o) {
  if (onde === 'fita' && o !== 'fita') window.PvP.sairFita(); const era = EXTRAS.find(x => x.id === onde && x.id !== o), novo = EXTRAS.find(x => x.id === o); onde = o; el.dataset.pr = novo ? 'extra' : o; era?.esconde(); for (const k in caixas) caixas[k].hidden = k !== o;
  abas.innerHTML = [['ranq', 'Ranqueado', 'Contra outros jogadores'], ...EXTRAS.map(x => [x.id, x.nome, x.sub]), ['treino', 'Treinamento', 'Simule sem valer pontos']].map(([k, t, s]) => `<button data-ab="${k}" aria-pressed="${o === k}"><b>${t}</b><small>${s}</small></button>`).join('');
  abas.style.setProperty('--n', EXTRAS.length + 2); novo?.mostra(caixas[o]); if (o === 'ranq') { pinta(); if (aberta && Date.now() - carregado > 3000) carregar(); } dispatchEvent(new Event('resize'));
}
async function carregar() {
  if (!dentro()) return; const eu = vez; carregado = Date.now(); try { const r = await rpc('pvp_tela'); if (eu !== vez) return; D = r; erro = ''; recebe(r); } catch (e) { if (eu !== vez) return; erro = erroDe(e); }
  if (el && onde === 'ranq' && !ed) pinta();
}
const aviso = (t, bom) => { const p = tela?.querySelector('.pr-m'); if (p) { p.textContent = t || ''; p.classList.toggle('bom', !!bom); } };
const sprite = p => window.DEX.sprite(window.DEX.por[p.n], p.shiny), meus = () => { const S = window.Conta.ligado?.J?.S || window.Conta.ligado?.S; return S ? [...S.time, ...S.depot].filter(p => p.cod && window.DEX.por[p.n]?.golpes.length) : []; };
const poder = p => M.ranking(window.DEX.por[p.n], p, H().nivel(p.xp)), nomeDe = p => (p.shiny ? '✨ ' : '') + window.DEX.por[p.n].nome, corDe = p => { const n = M.nota(window.DEX.por[p.n], p); return n == null ? '#ffb53d' : M.COR_NOTA[M.faixa(n)]; };
const casasMeu = f => { let h = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) if (M.existe(x, y + M.META)) h += f(y, x); return h; };
function mini(time, m) { const em = {}; for (const q of time) { const p = m.get(+q.c); if (p) em[q.f + ',' + q.k] = p; } return `<div class="pr-mi" aria-hidden="true">${casasMeu((f, k) => `<i style="grid-area:${f + 1}/${k + 1}">${em[f + ',' + k] ? `<span class="mini">${sprite(em[f + ',' + k])}</span>` : ''}</i>`)}</div>`; }
function linhaPk(p) { const e = window.DEX.por[p.n]; return `<div class="pr-pk" style="--n:${corDe(p)}"><span class="pr-sp">${sprite(p)}</span><span><strong>${esc(nomeDe(p))}</strong><small>Nv ${nf(H().nivel(p.xp))} · ⚔ ${nf(poder(p))}</small><span class="ty">${e.tipos.map(window.DEX.etiqueta).join('')}<em>${ALC[e.alcance]}</em></span></span></div>`; }
const conta = (v, d) => v + d ? `${Math.round(100 * v / (v + d))}% <small>${nf(v)} V · ${nf(d)} D</small>` : '<small>Ainda sem lutas</small>';

function pinta() {
  if (!tela || ed) return; if (!dentro()) { tela.innerHTML = '<p class="pr-n">Entre na sua conta para lutar contra outros jogadores.</p>'; return; }
  if (!D) { tela.innerHTML = erro ? `<p class="pr-n">${esc(erro)}</p><p class="pr-n"><button class="b" data-ler>Tentar de novo</button></p>` : '<p class="pr-n">Carregando…</p>'; return; }
  const y = tela.closest('.jc')?.scrollTop, u = D.eu, r = rank(u.pr, u.partidas, u.pos), m = new Map(meus().map(p => [+p.cod, p])), F = D.formacoes, uso = F.find(f => f.vaga === u.uso), livre = [1, 2, 3, 4, 5].find(v => !F.some(f => f.vaga === v));
  tela.innerHTML = `<div class="pr-g"><div class="pr-e">
    <section class="pr-c pr-rk">${emblema(r.t, 84)}<div><h3>${r.nome}</h3>${r.t < 0 ? `<p>Faltam ${r.falta} ${r.falta > 1 ? 'lutas' : 'luta'} para você entrar na tabela.</p>` : `<p>${r.barra == null ? `${nf(u.pos)}º lugar` : u.pr >= 1500 ? 'Esperando uma vaga de Mestre' : `Faltam ${100 - r.barra} pontos para subir`}</p>`}<div class="pr-ba" role="img" aria-label="${r.t < 0 ? `${u.partidas} de 5 lutas` : `${r.barra ?? 100} de 100 pontos`}"><i style="width:${r.t < 0 ? u.partidas * 20 : r.barra ?? 100}%"></i></div><p class="pr-ql">${conta(u.v, u.d)}</p></div><b class="pr-pt">${nf(u.pr)}<small>pontos</small></b>${u.cai ? '<p class="pr-cai">Lute em até <b data-cai></b> para não cair de 1.500 pontos.</p>' : ''}</section>
    <section class="pr-c pr-bu"></section><p class="pr-m" role="status"></p>
    <section class="pr-c"><header><h3>Sua equipe de PvP</h3>${uso ? `<button class="b" data-ed="${uso.vaga}">Editar</button>` : ''}</header>${uso ? `<p class="pr-s">Em uso: ${esc(uso.nome)}. Ela é separada da equipe da hunt.</p><div class="pr-eq">${mini(uso.time, m)}<div>${uso.time.map(q => m.get(+q.c)).filter(Boolean).map(linhaPk).join('') || '<p class="pr-s">Estes pokémons não estão mais com você. Monte a equipe de novo.</p>'}</div></div>` : '<p class="pr-s">Escolha até 5 pokémons seus e coloque cada um em uma casa do tabuleiro.</p><button class="b ouro" data-ed="1">Montar equipe</button>'}</section>
    ${uso ? `<section class="pr-c"><header><h3>Formações</h3>${livre ? `<button class="b off" data-ed="${livre}">Nova formação</button>` : ''}</header><p class="pr-s">Guarde até 5 equipes. O placar conta só as lutas daquela equipe, nas mesmas casas. Só você vê.</p>${F.map(f => `<div class="pr-fo" ${f.vaga === u.uso ? 'aria-current="true"' : ''}>${mini(f.time, m)}<div><strong>${esc(f.nome)}</strong><p class="pr-ql">${conta(f.v, f.d)}</p><div class="pr-bs">${f.vaga === u.uso ? '<em>Em uso</em>' : `<button class="b" data-usa="${f.vaga}">Usar</button>`}<button class="b off" data-ed="${f.vaga}">Editar</button></div></div></div>`).join('')}</section>` : ''}
  </div><div class="pr-d">
    <section class="pr-c"><header><h3>Tabela da semana</h3><span class="pr-s">Zera em <b data-fim></b></span></header>${D.tabela.length ? `<ol class="pr-tb" tabindex="0" aria-label="Tabela da semana">${D.tabela.map(x => { const k = rank(x.pr, 5, x.pos); return `<li ${x.nick === window.Conta.nick ? 'aria-current="true"' : ''}><b>${nf(x.pos)}</b>${emblema(k.t, 26)}<button data-pf="${esc(x.nick)}">${window.Conta.nickCor(x.nick, x.cor)}</button><small>${k.nome}</small><span title="${nf(x.v)} vitórias e ${nf(x.d)} derrotas">${nf(x.pr)}</span></li>`; }).join('')}</ol>${u.pos > 100 ? `<p class="pr-s">Você está em ${nf(u.pos)}º, de ${nf(D.total)}.</p>` : ''}` : '<p class="pr-s">Ninguém na tabela ainda. Quem fizer 5 lutas nesta semana entra aqui.</p>'}</section>
    <section class="pr-c"><h3>Suas últimas lutas</h3>${D.historico.length ? `<ul class="pr-hi">${D.historico.map(h => `<li><details><summary><i class="${h.r > 0 ? 'v' : h.r < 0 ? 'd' : ''}" title="${h.r > 0 ? 'Vitória' : h.r < 0 ? 'Derrota' : 'Empate'}">${h.r > 0 ? 'V' : h.r < 0 ? 'D' : 'E'}</i><span>${h.nick ? window.Conta.nickCor(h.nick, h.cor) : UM}</span><b class="${h.pr > 0 ? 'v' : h.pr < 0 ? 'd' : ''}">${h.am ? 'amistoso' : h.vale ? (h.pr > 0 ? '+' : h.pr < 0 ? '−' : '') + Math.abs(h.pr) : 'sem pontos'}</b><small>${ha(h.min)}</small></summary><div>${h.tokens ? `<p class="pr-s">Você ganhou <b>${premio(h.tokens)}</b>.</p>` : ''}${h.time ? `<p class="pr-s">Equipe do adversário</p><p class="pr-es">${h.time.filter(p => window.DEX.por[p.n]).map(p => `<span class="mini" title="${esc(nomeDe(p))}">${sprite(p)}</span>`).join('')}</p>` : ''}<p class="pr-s">Terminou com ${h.vivos[0]} seus e ${h.vivos[1]} do adversário de pé, em ${nf(Math.round(h.ms / 1000))}&nbsp;s.</p><div class="pr-bs">${h.time ? `<button class="b" data-ver="${+h.id}">Assistir</button>` : '<em>Dá para assistir por 24 horas</em>'}${h.nick ? `<button class="b off" data-pf="${esc(h.nick)}">Ver perfil</button>` : ''}</div></div></details></li>`).join('')}</ul>` : '<p class="pr-s">As suas lutas aparecem aqui.</p>'}</section>
    <details class="pr-c pr-cf"><summary>Como funciona</summary><ul><li>A luta é automática. O que você decide é a equipe e a casa de cada um.</li><li>Ganhar de alguém do seu nível vale 9 pontos, e perder tira 6. Ganhar de quem está muito acima vale mais.</li>${D.tokens ? `<li>Cada vitória ranqueada dá ${premio(D.tokens)}, a entrada para desafiar um boss. Com o jogo aberto, ele chega à sua Mochila em alguns minutos. Lutas que não valem pontos não dão prêmio.${D.tokens_dia ? ` O limite é de ${nf(D.tokens_dia)} por dia e recomeça à meia-noite de Brasília. Depois dele, vencer continua valendo pontos.` : ''}</li>` : ''}<li>Perder não tira XP, ouro nem pokémon.</li><li>As 5 primeiras lutas da semana servem para classificar você. Nelas, ninguém passa de 299 pontos.</li><li>Ao subir de rank, a primeira derrota não derruba você dele.</li><li>Quanto mais você espera na fila, maior a diferença de pontos aceita.</li><li>O mesmo adversário só volta depois de 10 minutos.</li><li>Todo sábado, às 23h59 de Brasília, a tabela zera e todos recomeçam.</li><li>Com 1.500 pontos ou mais, ficar 24 horas sem lutar derruba para menos de 1.500.</li><li>Quem luta contra você vê os pokémons que você usou. As casas do seu tabuleiro não aparecem no seu perfil.</li></ul></details>
  </div></div>`;
  pintaBusca(); contagens(); if (y) tela.closest('.jc').scrollTop = y;
}
function pintaBusca() {
  const s = tela?.querySelector('.pr-bu'); if (!s || !D || !P) return; const u = D.eu, nv = H().nivel(window.Conta.ligado?.J?.S.xp || 0), tem = D.formacoes.some(f => f.vaga === u.uso), baixo = nv < D.nivel;
  s.innerHTML = `${P.fila ? `<button class="b off pr-go" data-sai>Cancelar busca</button><p class="pr-te"><b data-rel>${relogio((Date.now() - desdeFila) / 1000)}</b>${P.fila.n > 1 ? `${nf(P.fila.n)} jogadores na fila` : 'Só você na fila por enquanto'}</p><p class="pr-s">Pode fechar esta janela e continuar caçando. A busca segue, e o aviso fica no alto da tela.</p>`
    : P.aberta ? '<p class="pr-te"><b>Lutando…</b>O resultado chega em instantes</p>'
    : `<button class="b ouro pr-go" data-busca ${tem && !baixo && !D.lotado ? '' : 'disabled'}>Procurar adversário</button>${baixo ? `<p class="pr-s">A fila abre no nível ${nf(D.nivel)} de treinador. Você está no ${nf(nv)}.</p>` : !tem ? '<p class="pr-s">Monte a sua equipe de PvP primeiro.</p>' : D.lotado ? '<p class="pr-s">A fila está fechada agora. Ela volta à meia-noite, no horário de Brasília.</p>' : ''}`}
    <label class="pr-sw"><input type="checkbox" data-auto ${u.auto ? 'checked' : ''} ${u.vip && tem && !baixo ? '' : 'disabled'}><span>Fila automática <i class="vip-selo">VIP</i><small>Volta para a fila sozinha depois de cada luta</small></span></label>
    ${D.tokens ? `<p class="pr-s">Cada vitória dá <b>${premio(D.tokens)}</b>.${D.tokens_dia ? ` Hoje você ganhou <b>${nf(D.tokens_hoje)} de ${nf(D.tokens_dia)}</b>.` : ''}</p>` : ''}<fieldset class="pr-mo"><legend>Quando a luta terminar</legend>${Object.entries(MODOS).map(([k, t]) => `<button data-mo="${k}" aria-pressed="${modo() === k}">${t}</button>`).join('')}</fieldset>`;
}
function contagens() { const f = (q, ate) => { const x = tela.querySelector(q); if (!x || !ate) return; const s = Math.max(0, (ate - Date.now()) / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); x.textContent = d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : relogio(s); }; f('[data-fim]', D.fim); f('[data-cai]', D.eu.cai); }

/* ---------- Editor da formação ---------- */
const igual = (a, b) => { const o = t => t.map(q => [+q.c, q.f, q.k].join()).join('|'); return o(a) === o(b); };
function editar(v) {
  if (P?.fila) return aviso('Saia da fila antes de mudar a equipe.'); const f = D.formacoes.find(x => x.vaga === v), todos = meus().sort((a, b) => poder(b) - poder(a)); if (!todos.length) return aviso('Os seus pokémons ainda estão sendo guardados. Tente de novo em instantes.');
  const m = new Map(todos.map(p => [+p.cod, p])); ed = {vaga: v, nome: f?.nome || `Formação ${v}`, era: f?.time || [], trava: f?.trava || 0, abriu: Date.now(), time: (f?.time || []).filter(q => m.has(+q.c)).map(q => ({c: +q.c, f: q.f, k: q.k})), todos, m, sel: null, busca: '', raca: ''};
  tela.innerHTML = `<div class="pr-ed"><header><button class="b off" data-volta>Voltar</button><label>Nome<input name="nome" maxlength="30" autocomplete="off"></label></header><p class="pr-s">Toque ou clique em um pokémon para colocar no tabuleiro e em uma casa para mudar ele de lugar. No tabuleiro, dá para arrastar. Depois de salvar, esta formação só pode mudar de novo em 30 minutos.</p>
    <div class="pr-eg"><div class="pr-tq"><div class="pr-ta pv-ed"><div class="pv-ar">${window.PvP.chao().replace(/pv-(mad|luz|ac)\b/g, 'pr-$1')}<div data-cs></div><div data-us></div></div><span>Lado do adversário</span></div></div>
    <div class="pr-li"><div class="pr-fi"><input name="busca" type="search" placeholder="Nome do pokémon" aria-label="Procurar pelo nome" autocomplete="off"><select name="raca" aria-label="Raça"><option value="">Todas as raças</option>${M.TIPOS.map(t => `<option>${t}</option>`).join('')}</select></div><div class="pr-ls"></div></div></div>
    <footer><div class="pr-es2"></div><p class="pr-m" role="status"></p><div class="pr-bs"><button class="b off" data-pos>Posicionar sozinho</button><button class="b off" data-limpa>Limpar</button><button class="b ouro" data-salva>Salvar</button></div></footer></div>`;
  tela.querySelector('[name=nome]').value = ed.nome; pintaEd(true); medir(); tela.closest('.jc').scrollTop = 0;
}
function medir() { const t = tela?.querySelector('.pr-ta'); if (t) { const c = Math.max(22, Math.min(46, Math.floor(t.parentElement.clientWidth / 12))); t.style.setProperty('--c', c + 'px'); t.style.setProperty('--e', c / 58); } }
addEventListener('resize', medir);
function pintaEd(lista) {
  const {time, m, sel} = ed, em = (f, k) => time.find(q => q.f === f && q.k === k), al = sel != null && time.find(q => q.c === sel), a = al && window.DEX.por[m.get(sel).n].alcance;
  tela.querySelector('[data-cs]').innerHTML = casasMeu((f, k) => { const q = em(f, k); return `<button class="pv-c${al && Math.max(Math.abs(al.f - f), Math.abs(al.k - k)) <= a ? ' r' : ''}" data-ca="${f}.${k}" style="--x:${k};--y:${f + 5}" aria-label="Fileira ${f + 1}, coluna ${k + 1}, ${q ? esc(nomeDe(m.get(q.c))) : 'vazia'}"></button>`; });
  tela.querySelector('[data-us]').innerHTML = time.map(q => `<div class="pv-u${q.c === sel ? ' sel' : ''}${m.get(q.c).shiny ? ' y' : ''}" data-un="${q.c}" style="--x:${q.k};--y:${q.f + 5};--s:var(--a)"><span class="bx">${sprite(m.get(q.c))}</span></div>`).join('');
  tela.querySelector('.pr-es2').innerHTML = `<b>${time.length} de 5</b><span>⚔ ${nf(time.reduce((s, q) => s + poder(m.get(q.c)), 0))}</span>${time.map(q => `<button data-tira="${q.c}" title="Tirar da equipe" aria-label="Tirar ${esc(nomeDe(m.get(q.c)))} da equipe"><span class="mini">${sprite(m.get(q.c))}</span>✕</button>`).join('')}`;
  const mudou = !igual(time, ed.era), resta = Math.ceil(ed.trava - (Date.now() - ed.abriu) / 60000), b = tela.querySelector('[data-salva]'); b.disabled = !time.length || mudou && ed.era.length > 0 && resta > 0; aviso(b.disabled && time.length ? `Esta formação mudou há pouco. Dá para salvar outra mudança daqui a ${resta} min.` : '');
  if (lista) {
    const l = ed.todos.filter(p => (!ed.busca || liso(window.DEX.por[p.n].nome).includes(ed.busca)) && (!ed.raca || window.DEX.por[p.n].tipos.includes(ed.raca)));
    tela.querySelector('.pr-ls').innerHTML = l.slice(0, 60).map(p => `<button data-pk="${+p.cod}">${linhaPk(p)}</button>`).join('') + (l.length > 60 ? `<p class="pr-s">Mostrando os 60 mais fortes, de ${nf(l.length)}. Procure pelo nome para achar os outros.</p>` : l.length ? '' : '<p class="pr-s">Nenhum pokémon encontrado.</p>');
  }
  for (const b of tela.querySelectorAll('[data-pk]')) b.setAttribute('aria-pressed', time.some(q => q.c === +b.dataset.pk));
}
/* casa vazia boa para o alcance dele: corpo a corpo na frente, quem ataca de longe atrás */
function vaga(c) { const a = window.DEX.por[ed.m.get(c).n].alcance; for (const f of [[0, 0, 1, 2, 3][a], 1, 2, 0, 3, 4]) { const ks = [3, 4, 2, 5, 1, 6, 0, 7].filter(k => M.existe(k, f + M.META)); for (const k of ks) if (!ed.time.some(q => q.f === f && q.k === k)) return {c, f, k}; } }
function porEm(c, f, k) { const q = ed.time.find(x => x.c === c), o = ed.time.find(x => x.f === f && x.k === k); if (!q) return; if (o && o !== q) { o.f = q.f; o.k = q.k; } q.f = f; q.k = k; }
let arr = null, arrastou = false;
function pega(ev) { arrastou = false; const u = ed && ev.target.closest('[data-un]'); if (!u || ev.button) return; arr = {c: +u.dataset.un, x: ev.clientX, y: ev.clientY, u}; u.setPointerCapture(ev.pointerId); }
function casaEm(ev) { const r = tela.querySelector('.pr-ta .pv-ar').getBoundingClientRect(), c = r.width / 12, x = Math.floor((ev.clientX - r.left) / c) - 2, y = Math.floor((ev.clientY - r.top) / c) - 1; return y >= M.META && M.existe(x, y) ? [y - M.META, x] : null; }
function move(ev) { if (!arr) return; if (!arr.g) { if (Math.hypot(ev.clientX - arr.x, ev.clientY - arr.y) < 6) return; arr.g = document.createElement('div'); arr.g.className = 'pv-gh'; arr.g.innerHTML = sprite(ed.m.get(arr.c)); el.append(arr.g); arr.u.style.opacity = .3; } arr.g.style.left = ev.clientX + 'px'; arr.g.style.top = ev.clientY + 'px'; }
function solta(ev) {
  if (!arr) return; const a = arr; arr = null; a.g?.remove(); if (ev.type === 'pointercancel') return pintaEd();
  if (!a.g) { const q = ed.time.find(x => x.c === a.c); if (ed.sel != null && !ed.novo && ed.sel !== a.c && ed.time.some(x => x.c === ed.sel)) { porEm(ed.sel, q.f, q.k); ed.sel = null; } else ed.sel = ed.sel === a.c ? null : a.c; ed.novo = false; return pintaEd(); }   // novo: veio da lista, e clicar em outro não troca os dois de lugar
  arrastou = true; setTimeout(() => { arrastou = false; }); const p = casaEm(ev), r = tela.querySelector('.pr-ta').getBoundingClientRect(), fora = ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
  if (p) porEm(a.c, ...p); else if (fora) ed.time = ed.time.filter(q => q.c !== a.c); pintaEd();
}
function digitou(ev) {
  const t = ev.target; if (ev.type === 'change' && 'auto' in t.dataset) return ligaAuto(t); if (!ed) return;
  if (t.name === 'nome') ed.nome = t.value; else if (t.name === 'busca') { ed.busca = liso(t.value.trim()); pintaEd(true); } else if (t.name === 'raca') { ed.raca = t.value; pintaEd(true); }
}
async function ligaAuto(t) { t.disabled = true; aviso(''); try { await rpc('pvp_auto', {p_ligar: t.checked}); D.eu.auto = t.checked; if (P) P.auto = t.checked; if (t.checked && !P?.fila && !P?.aberta) { clearTimeout(autoEm); autoEm = 0; recebe({...P, espera: P.espera || 0}); } else if (!t.checked) { clearTimeout(autoEm); autoEm = 0; } } catch (e) { t.checked = !t.checked; aviso(erroDe(e)); } t.disabled = false; }
async function clique(ev) {
  const b = ev.target.closest('button'); if (!b || b.disabled || arrastou) return; const d = b.dataset;
  if (d.ab) { ed = null; return mostra(d.ab); } if ('volta' in d) { ed = null; return mostra('ranq'); }
  if ('ler' in d) { erro = ''; pinta(); return carregar(); }
  if ('busca' in d) { b.disabled = true; await entrar(); if (b.isConnected) b.disabled = false; return; } if ('sai' in d) return sair();
  if (d.mo) { gravar('ps-pvp-tela', d.mo); return pintaBusca(); } if (d.pf) return window.Social?.perfil?.(d.pf); if (d.ver) return assistir(+d.ver);
  if (d.usa) { b.disabled = true; try { await rpc('pvp_usar', {p_vaga: +d.usa}); await carregar(); } catch (e) { aviso(erroDe(e)); b.disabled = false; } return; }
  if (d.ed) return editar(+d.ed); if (!ed) return;
  if (d.pk) { const c = +d.pk; if (ed.time.some(q => q.c === c)) ed.sel = ed.sel === c ? null : c; else if (ed.time.length >= 5) return aviso('A equipe já tem 5 pokémons. Tire um para colocar outro.'); else { ed.time.push(vaga(c)); ed.sel = c; } ed.novo = true; return pintaEd(); }
  if (d.ca) { const [f, k] = d.ca.split('.').map(Number); if (ed.sel == null || !ed.time.some(q => q.c === ed.sel)) return; porEm(ed.sel, f, k); ed.sel = null; return pintaEd(); }
  if (d.tira) { ed.time = ed.time.filter(q => q.c !== +d.tira); if (ed.sel === +d.tira) ed.sel = null; return pintaEd(); }
  if ('pos' in d) { const p = M.autoPosicao(ed.time.map(q => window.DEX.por[ed.m.get(q.c).n])); ed.time.forEach((q, i) => { [q.f, q.k] = p[i]; }); return pintaEd(); } if ('limpa' in d) { ed.time = []; ed.sel = null; return pintaEd(); }
  if ('salva' in d) { b.disabled = true; try { await rpc('pvp_salvar', {p_vaga: ed.vaga, p_nome: ed.nome.trim() || `Formação ${ed.vaga}`, p_time: ed.time}); ed = null; await carregar(); aviso('Equipe salva e pronta para lutar.', true); } catch (e) { b.disabled = false; aviso(erroDe(e)); } }
}

/* ---------- PvP amistoso: o convite chega pelo resumo dos amigos (social/amigos.js) ---------- */
const recusados = new Set();
addEventListener('desafio-pvp', ev => {
  const x = ev.detail.find(q => !recusados.has(q.nick)); if (!x || convite?.isConnected) return;
  const c = convite = cartao(`<p><b>${esc(x.nick)}</b> chamou você para um PvP amistoso<span>Não vale pontos. Usa a sua equipe de PvP ou, se você não montou uma, a da hunt.</span></p><p class="pr-m2" role="alert"></p><div class="pr-bs"><button class="b ouro" data-s>Aceitar</button><button class="b off" data-n>Recusar</button></div>`, x.s * 1000, 'gr');
  const some = () => { recusados.add(x.nick); setTimeout(() => recusados.delete(x.nick), 300000); };
  c.querySelector('.pr-x').addEventListener('click', some);
  const diz = async (b, sim) => { b.disabled = true; try { const r = await rpc('pvp_responder_desafio', {p_nick: x.nick, p_aceitar: sim}); c.remove(); if (r) recebe(r); } catch (e) { b.disabled = false; c.querySelector('.pr-m2').textContent = erroDe(e); } };
  c.querySelector('[data-s]').onclick = e => diz(e.currentTarget, true); c.querySelector('[data-n]').onclick = e => diz(e.currentTarget, false);
});

/* ---------- Entrou ou saiu da conta ---------- */
function troca() {
  if (dentro()) { if (!ouvindo) { ouvindo = true; pulso(); if (el && onde === 'treino') mostra('ranq'); } return; }
  ouvindo = false; vez++; clearTimeout(tempo); clearTimeout(autoEm); autoEm = 0; P = D = ed = vista = convite = null; pedindo = 0; cartoes.textContent = ''; mostraPilula(); if (el) mostra('treino');
}
addEventListener('conta', troca); troca();
window.Ranqueado = {fila: () => !!P.fila, rank, emblema, noPerfil, desafiou: pulso, mostra: o => { if (el) mostra(o); }, onde: () => aberta ? onde : '', cartao, meus, poder, nomeDe, linhaPk, liso, conta, relogio, esc, nf, UM};
})();
