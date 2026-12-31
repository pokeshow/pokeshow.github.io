/* Ranking e jogadores online, para quem está na conta. Registra a janela #ranking (window.JANELAS, ver index.html) e coloca o contador de online ao lado da conta.
   Os dados vêm de ranking() e jogadores_online(), no banco. Carregar depois de conta/conta.js e antes do script principal.
   window.Social: naHunt(n) = quantos jogadores estão na hunt n (null enquanto não se sabe); selo(n) e frase(n) = o mesmo em HTML e em texto; atualizar() busca de novo, no máximo a cada 30 s; abrir(aba).
   Quando os números chegam, a página recebe o aviso 'online'. */
(function () {
'use strict';
const conta = document.getElementById('conta-botao'); if (!window.POKESHOW?.supabaseUrl || !conta) return;
const CADA = 120000, FOTO = 300000, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = v => Number(v).toLocaleString('pt-BR'), nivel = xp => window.HuntMotor.nivel(+xp);
const ABAS = {treinador: 'Treinadores', pokemon: 'Pokémons', ouro: 'Ouro', online: 'Online'}, MEDALHA = ['#ffd24a', '#cfd6e2', '#dd9a62'];
const dentro = () => window.Conta?.estado === 'dentro' && !!window.Conta.rpc, gente = n => n === 1 ? '1 jogador' : `${nf(n)} jogadores`;
let aba = 'treinador', on = null, onEm = 0, rk = null, rkEm = 0, erro = '', buscando = null, vez = 0;

/* ---------- Contador no topo ---------- */
const bO = document.createElement('button'); bO.type = 'button'; bO.className = 'so-on'; bO.dataset.tour = 'online'; bO.title = 'Ver em quais hunts os jogadores estão'; bO.hidden = true;
conta.before(bO); bO.onclick = () => abrir('online');

/* ---------- Janela ---------- */
let el = null, lista, pe, aberta = false;
(window.JANELAS ??= []).push({id: 'ranking', titulo: 'Ranking', nome: 'o Ranking',
  abrir(e) {
    el = e; el.classList.add('so-w'); el.innerHTML = `<div class="so-ab">${Object.entries(ABAS).map(([k, t]) => `<button class="b" data-ab="${k}">${t}</button>`).join('')}</div><div class="so-l" tabindex="0" role="region" aria-label="Lista"></div><footer></footer>`;
    lista = el.querySelector('.so-l'); pe = el.querySelector('footer');
    el.addEventListener('click', e => { const b = e.target.closest('[data-ab]'); const p = e.target.closest('[data-pe]'); if (b) mudar(b.dataset.ab); else if (p) window.Social.perfil?.(p.dataset.pe); else if (e.target.closest('[data-de-novo]')) mudar(aba); });
  },
  mostrar() { aberta = true; mudar(aba); }, fechar() { aberta = false; aba = 'treinador'; }});
addEventListener('DOMContentLoaded', () => { const a = document.querySelector('#nav [data-v=ranking]'); if (a) a.dataset.tour = 'ranking'; });
const figura = (n, sh) => { const d = window.DEX?.por[n]; return d ? `<span class="so-f">${window.DEX.sprite(d, sh)}</span>` : ''; }, especie = n => window.DEX?.por[n]?.nome || 'Pokémon';
const SELO = ' <i class="vip-selo" title="Este jogador é VIP">VIP</i>';
function linha(tag, cls, pos, nick, v, n, sh, vip, cor, av, voce) {
  const sv = (voce ? ' (você)' : '') + (vip ? SELO : ''), quem = window.Conta.nickCor?.(nick, cor) ?? esc(nick);
  const valor = aba === 'ouro' ? `<span class="so-v o">${nf(v)}</span>` : `<span class="so-v">Nv ${nf(nivel(v))}</span>`;
  const q = aba === 'pokemon' ? `${figura(n, sh)}<span><strong class="${sh ? 'y' : ''}">${sh ? '✨ Shiny ' : ''}${esc(especie(n))}</strong><small>de ${quem}${sv}</small></span>` : `${window.Social.avatar?.(av, 38) || ''}<span><strong>${quem}${sv}</strong></span>`;
  return `<${tag} class="${cls}"><span class="so-n">${pos <= 3 ? `<i style="--m:${MEDALHA[pos - 1]}">${pos}</i>` : nf(pos) + 'º'}</span><span class="so-q"><button class="so-pf" data-pe="${esc(nick)}" title="Ver o perfil de ${esc(nick)}">${q}</button></span>${valor}</${tag}>`;
}
function pinta() {
  for (const b of el.querySelectorAll('[data-ab]')) { const s = b.dataset.ab === aba; b.classList.toggle('off', !s); b.setAttribute('aria-pressed', s); }
  const tem = aba === 'online' ? on : rk;
  if (!tem) { lista.innerHTML = erro ? `<p class="so-m">${esc(erro)}</p><p class="so-m"><button class="b" data-de-novo>Tentar de novo</button></p>` : '<p class="so-m">Carregando…</p>'; pe.innerHTML = ''; return; }
  if (aba === 'online') {
    const h = Object.entries(on.hunts).map(([n, c]) => [+n, c]).sort((a, b) => b[1] - a[1] || a[0] - b[0]), fora = on.total - h.reduce((a, x) => a + x[1], 0);
    lista.innerHTML = `<p class="so-t"><b>${nf(on.total)}</b> ${on.total === 1 ? 'jogador online' : 'jogadores online'}</p><ul style="margin:0;padding:0;list-style:none">${h.map(([n, c]) => `<li><span>${figura(n)}</span><span class="so-q"><span><strong>${esc(especie(n))}</strong><small>Hunt Nv ${nf(window.DEX?.por[n]?.nv || 0)}</small></span></span><span class="so-v">${gente(c)}</span></li>`).join('')}${fora > 0 ? `<li><span></span><span class="so-q"><span><strong>Fora das hunts</strong></span></span><span class="so-v">${gente(fora)}</span></li>` : ''}</ul>`;
    pe.innerHTML = '<p>Conta quem jogou nos últimos 5 minutos. Ninguém vê o nick de quem está em cada hunt.</p>'; return;
  }
  const l = rk[aba], eu = rk.eu[aba], nick = window.Conta.nick || '';
  lista.innerHTML = l.length ? `<ol style="margin:0;padding:0;list-style:none">${l.map(([p, k, v, n, s, vip, cor, av]) => linha('li', k === nick ? 'eu' : '', p, k, v, n, s, vip, cor, av)).join('')}</ol>` : '<p class="so-m">O ranking ainda está vazio. Os jogadores aparecem aqui em poucos minutos.</p>';
  pe.innerHTML = (eu ? linha('div', 'so-eu', eu[0], nick, eu[1], eu[2], eu[3], eu[4], eu[5], window.HuntCenario?.visual, true) : '<p>Você ainda não está no ranking. Quem escolheu aparecer entra em até 5 minutos de jogo.</p>') + `<p>${aba === 'pokemon' ? 'Vale o pokémon de maior nível de cada jogador. ' : ''}Mostra os 100 primeiros. Atualizado às ${new Date(rk.em).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})}.</p>`;
}
async function mudar(a) {
  aba = a; erro = ''; pinta(); lista.scrollTop = 0; const quem = vez;
  try { if (a === 'online') await atualizar(); else if (!rk || Date.now() - rkEm > FOTO / 5) { const r = await window.Conta.rpc('ranking'); if (quem !== vez) return; rk = r; rkEm = Date.now(); } }
  catch (e) { erro = 'Não consegui carregar agora. Confira a internet e tente de novo.'; }
  if (aberta && quem === vez) pinta();
}
function abrir(a) { if (!dentro()) return; a = a || 'treinador'; if (aberta) mudar(a); else { aba = a; location.hash = 'ranking'; } }

/* ---------- Jogadores online ---------- */
function contador() { bO.hidden = !dentro() || !on; if (on) bO.innerHTML = `<span class="so-p"></span><span><b>${nf(on.total)}</b> online</span>`; }
function atualizar(ja) {
  if (!dentro() || !ja && on && Date.now() - onEm < 30000) return Promise.resolve(); const quem = vez;
  return buscando ??= window.Conta.rpc('jogadores_online').then(r => { if (quem !== vez) return; on = r; onEm = Date.now(); contador(); dispatchEvent(new CustomEvent('online')); if (aberta && aba === 'online') pinta(); }).finally(() => { buscando = null; });
}
const tentar = () => atualizar().catch(() => { /* sem conexão: fica o último número e tenta na próxima */ });
setInterval(() => { if (!document.hidden) tentar(); }, CADA);
addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - onEm > CADA) tentar(); });
function troca() { if (dentro()) { contador(); tentar(); } else { vez++; on = rk = null; onEm = rkEm = 0; contador(); } }
addEventListener('conta', troca); troca();
window.Social = {abrir, esquecer() { rk = null; rkEm = 0; }, atualizar: tentar, selo: n => on?.hunts[n] ? `<em class="so-g" title="${gente(on.hunts[n])} nesta hunt agora">${nf(on.hunts[n])}</em>` : '', frase: n => !on ? '' : on.hunts[n] ? `${gente(on.hunts[n])} nesta hunt agora.` : 'Ninguém nesta hunt agora.', naHunt: n => on ? on.hunts[n] || 0 : null, get total() { return on ? on.total : null; }};
})();

/* ---------- Alerta de shiny para o servidor todo ---------- */
/* A cada 30 s, com a aba visível, pergunta ao banco se alguém capturou um shiny (shinys_recentes). Só entra na lista a captura que o servidor já conferiu.
   Uma caixa só, no canto de baixo à esquerda: o que chega com ela aberta entra na mesma caixa, nunca vira fila. A hunt não para.
   Daqui abrem a ficha (ficha_do_shiny) e o perfil (perfil_publico), só para ver. Quem não aparece no ranking vem sem nick e sem perfil.
   window.Social.perfil(nick) e window.Social.fichaShiny(codigo) abrem as duas de qualquer lugar; fichaCaptura(p) monta a ficha só com o que a página já tem, sem perguntar ao banco. */
(function () {
'use strict';
if (!document.getElementById('conta-botao')) return;
const CADA = 30000, FICA = 15000, VISTO = 'ps-alerta-visto', LIGA = 'ps-alerta-shiny', ATR = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'], POT = ['#b7adb3', '#6ccb70', '#35a7f2', '#bd6cf7', '#f8bf3d'];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = (v, d) => Number(v).toLocaleString('pt-BR', {maximumFractionDigits: d || 0}), soma = l => (l || []).reduce((a, b) => a + b, 0);
const le = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, poe = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* navegador sem espaço ou em modo privado */ } };
const dentro = () => window.Conta?.estado === 'dentro' && !!window.Conta.rpc, ligado = () => le(LIGA) !== 'nao', por = n => window.DEX?.por[n];
const VIP = ' <i class="vip-selo" title="Este jogador é VIP">VIP</i>', BRILHO = '<span class="hu-ho" aria-hidden="true"><i></i><i></i><i></i></span>', FIGURA = (e, sh) => window.DEX.sprite(e, sh);
const nomeDe = (n, sh) => (sh ? '✨ Shiny ' : '') + (por(n)?.nome || 'Pokémon'), nivel = xp => window.HuntMotor.nivel(+xp), nickCor = x => window.Conta.nickCor?.(x.nick, x.cor) ?? esc(x.nick), dono = x => x.nick ? nickCor(x) + (x.vip ? VIP : '') : 'Um jogador';
const grau = (v, l) => POT[l.filter(x => v >= x).length], selo = (t, c) => `<i style="background:${c}">${t}</i>`;
const selos = p => `<span class="hu-sl">${selo('P' + p.pot, POT[p.pot - 1])}${selo('IV ' + soma(p.iv), grau(soma(p.iv), [96, 140, 165, 180]))}${selo('Q ' + nf(p.q, 3), grau(p.q, [1.1, 1.3, 1.5, 1.6]))}</span>`;

/* ---------- Caixa do alerta ---------- */
let cx = null, lista = [], mais = 0, resta = 0, sobre = false, vez = 0, falhas = 0, proxima = 0, lendo = false;
const ocupado = () => document.hidden || !window.DEX?.dados.length || !!document.querySelector('.to:popover-open, .in-cx[open], .al-d[open], .hu-fs');
function pintaCx() {
  const [p, ...l] = lista, e = por(p.n), n = l.length + mais;
  cx.innerHTML = `<header><b>${lista.length + mais > 1 ? `${nf(lista.length + mais)} shinys capturados` : 'Shiny capturado no servidor!'}</b><button class="b off sq" data-x aria-label="Fechar o alerta">✕</button></header>
    <div class="al-c hu-cd hu-ys" style="${window.DEX.cor(e)}"><span class="al-f">${FIGURA(e, true)}</span><div><strong>${esc(nomeDe(p.n, true))}</strong>${selos(p)}<small>Capturado por <b>${dono(p)}</b></small></div>${BRILHO}</div>
    <div class="al-b"><button class="b" data-fi="${+p.c}">Ver ficha</button>${p.nick ? `<button class="b" data-pe="${esc(p.nick)}">Ver perfil</button>` : ''}</div>
    ${n ? `<div class="al-l">${l.map(x => `<button data-fi="${+x.c}"><span class="al-m">${FIGURA(por(x.n), true)}</span><span><strong>${esc(nomeDe(x.n, true))}</strong><small>${dono(x)}</small></span></button>`).join('')}${mais ? `<p>e mais ${nf(mais)}</p>` : ''}</div>` : ''}`;
}
function some() { cx?.remove(); cx = null; sobre = false; }
function limpa() { some(); lista = []; mais = 0; }
/* a caixa mora dentro da janela que estiver aberta, senão não daria para clicar nela */
function mora() { const casa = [...document.querySelectorAll('dialog:modal')].pop() || document.body; if (cx.parentNode !== casa) casa.append(cx); if (cx.showPopover && !cx.matches(':popover-open')) try { cx.showPopover(); } catch (e) { /* fica como caixa comum, por cima da página */ } }
function mostra() {
  if (!lista.length || cx || ocupado()) return;
  cx = document.createElement('div'); cx.className = 'al-p win'; cx.setAttribute('role', 'status'); if (cx.showPopover) cx.popover = 'manual'; resta = FICA;
  cx.addEventListener('pointerenter', () => { sobre = true; }); cx.addEventListener('pointerleave', () => { sobre = false; });
  cx.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; const D = b.dataset;
    if ('x' in D) limpa(); else { const c = D.fi ? +D.fi : lista[0].c; lista = lista.filter(x => x.c !== c); if (!lista.length) mais = 0; some(); if (D.fi) abre('ficha', c); else abre('perfil', D.pe); } });
  pintaCx(); mora();
}
setInterval(() => { if (!cx) return mostra(); if (!dentro()) return limpa(); if (ocupado() && !document.hidden) return some(); mora(); if (sobre || cx.contains(document.activeElement) || document.hidden) return; resta -= 400; if (resta <= 0) limpa(); }, 400);

/* ---------- Leitura ---------- */
async function pergunta() {
  if (lendo || document.hidden || Date.now() < proxima || !dentro() || !ligado() || !window.DEX?.dados.length) return;
  lendo = true; proxima = Date.now() + CADA - 1000; const quem = vez, visto = +le(VISTO) || null;
  try {
    const r = await window.Conta.rpc('shinys_recentes', {p_desde: visto}); if (quem !== vez) return; falhas = 0; if (!r?.lista?.length) return;
    poe(VISTO, Math.max(visto || 0, ...r.lista.map(x => +x.c)));
    const ja = new Set(lista.map(x => x.c)), novos = r.lista.filter(x => !ja.has(x.c) && por(x.n) && !window.Hunt?.festejou?.(x.c));   // o meu shiny já teve a comemoração dele
    if (!novos.length) return; const tudo = [...novos, ...lista].sort((a, b) => b.c - a.c); mais += Math.max(0, r.total - r.lista.length) + Math.max(0, tudo.length - 5); lista = tudo.slice(0, 5);
    if (cx) { resta = FICA; pintaCx(); } else mostra();
  } catch (e) { proxima = Date.now() + CADA * Math.min(20, 2 ** ++falhas); }   // sem conexão: espera cada vez mais, até 10 minutos
  finally { lendo = false; }
}
setInterval(pergunta, 5000); addEventListener('visibilitychange', pergunta);
const troca = () => { if (dentro()) pergunta(); else { vez++; limpa(); jan?.close(); } };

/* ---------- Ficha e perfil, só para ver ---------- */
let jan = null, pilha = [], pedido = 0, ultimo = null, ultimoEm = 0, rolou = 0;   // ultimo: o perfil aberto por último, para o Voltar não buscar de novo
/* o que social/perfil.js usa desta janela */
const A = {nivel, nomeDe, dono, um: (p, k, cod) => um(p, k, cod), abre: (t, r) => abre(t, r), velho() { ultimoEm = 0; }, refaz() { ultimoEm = 0; busca(); }, voltar() { ultimoEm = 0; pilha.pop(); busca(); }, janela(t, c) { pintaJ(t, c); return jan.querySelector('.al-j'); }};
function abre(tipo, chave) {
  if (!dentro() || !window.DEX?.dados.length) return;
  if (!jan) {
    jan = document.createElement('dialog'); jan.className = 'al-d win'; jan.setAttribute('aria-labelledby', 'al-t'); document.body.append(jan);
    jan.addEventListener('close', () => { if (jan.open) return; pilha = []; pedido++; ultimo = null; }); jan.addEventListener('change', ev => { if (ev.target.matches('[data-pf-col]')) window.Perfil.muda(ev.target, A); }); jan.addEventListener('click', ev => { ev.stopPropagation(); if (ev.target === jan) return jan.close(); const b = ev.target.closest('button'), D = b?.dataset; if (!D) return; if (D.pf && ultimo) window.Perfil?.clique(b, ultimo, A); else if (D.lo && ultimo) abre('local', {...window.Perfil.achar(ultimo, D.lo), nick: ultimo.nick, cor: ultimo.cor, vip: ultimo.vip}); else if ('x' in D) jan.close(); else if ('vo' in D) { pilha.pop(); busca(); } else if ('dn' in D) busca(); else if (D.fi) abre('ficha', +D.fi); else if (D.pe) abre('perfil', D.pe); });
  }
  if (!jan.open) { pilha = []; ultimo = null; }   // fechou e abriu em seguida: o aviso de fechamento pode chegar atrasado
  if (pilha.at(-1)?.[0] === 'perfil') rolou = jan.querySelector('.al-j')?.scrollTop || 0; pilha.push([tipo, chave]); busca(); if (!jan.open) jan.showModal();
}
function pintaJ(titulo, corpo) { jan.innerHTML = `<header>${pilha.length > 1 ? '<button class="b off" data-vo>Voltar</button>' : ''}<h2 id="al-t">${titulo}</h2><button class="b off sq" data-x aria-label="Fechar">✕</button></header><div class="al-j" tabindex="0" role="region" aria-labelledby="al-t">${corpo}</div>`; }
async function busca() {
  const [tipo, chave] = pilha.at(-1), eu = ++pedido, fi = tipo === 'ficha', nada = t => `<p class="al-n">${t}</p>`;
  if (tipo === 'local') return pintaFicha(chave); if (window.Perfil?.telas[tipo]) return window.Perfil.telas[tipo](chave, A);
  if (!fi && ultimo && Date.now() - ultimoEm < 60000 && ultimo.nick.toLowerCase() === chave.toLowerCase()) { pintaPerfil(ultimo); jan.querySelector('.al-j').scrollTop = rolou; return; }
  pintaJ(fi ? 'Ficha do shiny' : esc(chave), nada('Carregando…'));
  try {
    const r = await window.Conta.rpc(fi ? 'ficha_do_shiny' : 'perfil_publico', fi ? {p_codigo: chave} : {p_nick: chave}); if (eu !== pedido) return;
    if (!r || fi && !por(r.n)) pintaJ(fi ? 'Ficha do shiny' : esc(chave), nada(fi ? 'Esta ficha não está mais disponível.' : 'Este perfil não está disponível. O jogador pode ter escolhido não aparecer.')); else if (fi) pintaFicha({...r, shiny: true}); else { ultimo = r; ultimoEm = Date.now(); pintaPerfil(r); }
  } catch (e) { if (eu === pedido) pintaJ(fi ? 'Ficha do shiny' : esc(chave), nada('Não consegui carregar agora. Confira a internet e tente de novo.') + '<p class="al-n"><button class="b" data-dn>Tentar de novo</button></p>'); }
}
function pintaFicha(f) {
  const e = por(f.n), p = f, sh = !!f.shiny, nv = nivel(f.xp), M = window.PvPMotor, st = M.stats(e, p, nv), alto = Math.max(...st), n = M.nota(e, p), k = n == null ? '#f5b52a' : M.COR_NOTA[M.faixa(n)], onde = f.hunt && por(f.hunt) ? `, na hunt de ${esc(por(f.hunt).nome)}` : f.origem === 'captura' && M.lendario(por(f.nasceu || f.n)) ? ', na Arena Mística' : '';
  const l = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`;
  pintaJ(esc(nomeDe(f.n, sh)), `<div class="al-t hu-cd ${sh ? 'hu-ys' : ''}" style="${window.DEX.cor(e)}"><span class="al-g">${FIGURA(e, sh)}</span><div><h3>${esc(nomeDe(f.n, sh))}</h3><p class="al-e">${e.tipos.map(window.DEX.etiqueta).join('')}</p><p>Nível <b>${nf(nv)}</b></p>${selos(p)}<p style="color:${k}"><b>${n == null ? 'GLITCH' : 'Nota ' + nf(n, 3)}</b> ${n == null ? 'INESTIMÁVEL' : esc(M.FAIXAS[M.faixa(n)])}</p></div>${sh ? BRILHO : ''}</div>
    <div class="al-2"><section><h3>Jogador</h3><p class="al-o"><span>${dono(f)}</span>${f.nick ? `<button class="b" data-pe="${esc(f.nick)}">Ver perfil</button>` : ''}</p>${f.saiu ? '<p class="al-s">Este pokémon não está mais com o jogador.</p>' : ''}<h3>Identidade</h3><dl>${f.c ? l('Código', '#' + nf(f.c)) : ''}${f.dia ? l(f.origem === 'captura' ? 'Capturado' : 'Chegou', esc(f.dia) + onde) : ''}${f.nasceu && f.nasceu !== f.n && por(f.nasceu) ? l('Era', esc(nomeDe(f.nasceu, true))) : ''}${l('IV', `${soma(f.iv)} de 192`)}${l('Qualidade', `${nf(f.q, 3)} (${M.rotuloQ(f.q)})`)}${l('Potência', 'P' + f.pot)}${f.naCaptura ? '' : l('Refino', soma(f.ref) ? '+' + nf(soma(f.ref)) : 'nenhum')}</dl>${f.naCaptura ? '<p class="al-s" style="color:var(--dim)">Esta ficha mostra o pokémon como ele era na captura. Ele pode ter subido de nível, evoluído ou sido vendido depois.</p>' : ''}</section>
    <section><h3>Atributos no nível ${nf(nv)}</h3><div class="al-a" style="--k:${k}">${st.map((v, i) => `<span>${ATR[i]}</span><i><u style="width:${(v / alto * 100).toFixed(1)}%"></u></i><b>${nf(v)}</b><small>IV ${f.iv[i]}${f.ref?.[i] ? ` +${f.ref[i]}` : ''}</small>`).join('')}</div></section></div>`);
}
/* cartão de pokémon. Com k, clicar abre a ficha (a do shiny vem do banco, com código e data; a dos outros usa o que já está no perfil); com cod, é uma escolha da vitrine */
function um(p, k, cod) {
  const e = por(p.n); if (!e) return ''; const sh = p.shiny, d = cod ? `data-vc="${+cod}"` : sh && p.c ? `data-fi="${+p.c}" title="Ver a ficha"` : `data-lo="${k}" title="Ver a ficha"`;
  return `<button class="al-k hu-cd ${sh ? 'hu-ys' : ''}" ${d} style="--k:${window.DEX.tipos[e.tipos[0]][1]}">${FIGURA(e, sh)}<strong>${esc(nomeDe(p.n, sh))}</strong><small>Nv ${nf(nivel(p.xp))}${soma(p.ref) ? ` · refino +${nf(soma(p.ref))}` : ''}</small>${selos(p)}${sh ? BRILHO : ''}</button>`;
}
function pintaPerfil(r) { pintaJ(r.mais?.eu ? 'Meu perfil' : 'Perfil do treinador', window.Perfil.corpo(r, A)); }
addEventListener('conta', troca); troca();
if (window.Social) { window.Social.perfil = nick => abre('perfil', nick); window.Social.fichaShiny = c => abre('ficha', +c); window.Social.fichaCaptura = f => abre('local', {...f, naCaptura: true, origem: 'captura'}); }
})();
