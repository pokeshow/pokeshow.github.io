/* Bônus do servidor inteiro: a faixa que todos veem na hunt e a janela Administração (#admin).
   Mostrar ou esconder a janela não protege nada: cada comando é conferido no banco, pela conta logada. */
(function () {
'use strict';
const TIPOS = {
  xp: {nome: 'XP', longo: 'Bônus de XP', diz: 'Treinador e pokémons ganham mais XP por derrotado.', cor: '#56b6ff', i: '<path d="M12 3 20 11h-5v9H9v-9H4z"/>'},
  captura: {nome: 'Captura', longo: 'Bônus de captura', diz: 'Aumenta a chance de cada pokébola. O teto do jogo, 10% por bola, continua valendo.', cor: '#ff6d60', i: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h5M15.500 12h5"/><circle cx="12" cy="12" r="3"/>'},
  shiny: {nome: 'Shiny Lure', longo: 'Shiny Lure', diz: 'Aumenta a chance de vir shiny em cada pokébola. Sem bônus, é 1 em 24.000.', cor: '#ff7de9', i: '<path d="M12 2.500 14.500 9.500 21.500 12l-7 2.500L12 21.500l-2.500-7L2.500 12l7-2.500z"/>'}
};
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = v => Number(v).toLocaleString('pt-BR');
const ico = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${TIPOS[t].i}</svg>`;
const dura = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), d = s / 86400 | 0, h = s % 86400 / 3600 | 0, m = s % 3600 / 60 | 0; const e = (a, b, u) => a + (b ? ` ${b} ${u}` : ''); return d ? e(d + ' d', h, 'h') : h ? e(h + ' h', m, 'min') : m >= 10 ? `${m} min` : `${m}:${String(s % 60).padStart(2, '0')}`; };
const hora = ms => new Date(ms).toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});
document.head.appendChild(document.createElement('style')).textContent = `
.eq-b svg{width:17px;height:17px;fill:none;stroke:var(--c);stroke-width:2;stroke-linejoin:round;stroke-linecap:round;flex:none}
.eq{display:grid;gap:22px;padding:18px;max-width:1000px;margin:0 auto}.eq h3{font-size:18px;line-height:1.3}.eq p{color:var(--dim);font-size:14px}.eq section{display:grid;gap:12px}
.eq-l{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(265px,1fr))}.eq-b,.eq-s{background:#0000002e;border-radius:11px;padding:14px;display:grid;gap:10px;align-content:start}.eq-b h4{margin:0;display:flex;width:auto;justify-content:flex-start;gap:8px;align-items:center;font-size:16px;font-weight:600}.eq .eq-b h4 svg{width:22px;height:22px;margin:0}
.eq label{display:grid;gap:4px;font-size:13px;color:var(--dim)}.eq input,.eq select{height:42px;width:100%;background:var(--well);border:2px solid #59343f;border-radius:8px;padding:0 11px;font-size:15px;color:var(--ink)}.eq :is(input,select):focus{border-color:var(--pink);outline:0}
.eq .ouro{background:linear-gradient(#ffd877,#d9962a);color:#2a1520;border-color:#ffe9b0;font-weight:700}.eq form{display:grid;gap:10px}.eq-d{display:grid;gap:8px;grid-template-columns:1fr 1fr 1.2fr}.eq .liga{color:var(--ink);background:#1f4a35;border-radius:8px;padding:9px 11px}.eq .liga small{display:block;font-size:13px;color:#c9e8d6}
.eq-m{border-radius:8px;padding:10px 12px;background:#5b1f2a;color:var(--ink)!important}.eq-m.bom{background:#1f4a35}.eq-g{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;display:grid;gap:12px;justify-items:center;text-align:center;width:min(380px,calc(100vw - 36px));padding:22px;border-radius:14px;border:2px solid var(--gold);background:#2b1720;box-shadow:0 16px 40px #000c;color:var(--ink)}.eq-g :is(p,h2){margin:0}.eq-g h2{font-size:20px}.eq-g b{color:var(--gold)}.eq-g .b{min-width:130px}.eq-ok{display:grid;gap:10px;background:#0000002e;border:2px solid var(--gold);border-radius:11px;padding:14px}.eq-ok p{color:var(--ink);font-size:15px}.eq-ok div{display:flex;flex-wrap:wrap;gap:10px}.eq-n{display:grid;gap:10px;grid-template-columns:200px minmax(0,1fr) auto;align-items:end}.eq-s{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;padding:10px 14px}.eq-s div{flex:1 1 240px;overflow-wrap:anywhere}.eq-s small{display:block;color:var(--dim);font-size:13px}.eq .b:disabled{opacity:.55;cursor:wait}
#eq-nk{align-items:center}.eq-c{display:flex;flex-wrap:wrap;gap:8px}.eq-c .b[aria-pressed=true]{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)}
#eq-pks{display:grid;gap:12px}.eq-s .saiu{color:#ffb4a8}
@media(max-width:700px){.eq-n{grid-template-columns:1fr}}`;

/* ---------- Faixa na hunt, para todos. Lê o que o servidor mandou e o relógio do jogo da própria conta ---------- */
const fimDe = b => Math.min(b.fim, b.corte || Infinity);
function faixa() {
  const pal = document.querySelector('.hu-ind'), J = window.Conta?.ligado?.J; if (!pal) return;
  let f = pal.querySelector('.eq-f'); if (!f) { f = document.createElement('div'); f.className = 'eq-f'; pal.append(f); }
  const t = J?.relogio || 0, l = J && J.S?.hunt !== undefined ? Object.keys(TIPOS).map(k => (J.bonus || []).filter(b => b.tipo === k && fimDe(b) > t).sort((a, b) => a.ini - b.ini)[0]).filter(Boolean) : [];
  // VIP: o selo de metal e quanto falta, junto dos bônus do servidor
  const v = J?.vip ? `<button data-j="bonus" title="Ver os bônus ativos" style="--c:#ffd25a"><i class="vip-selo">VIP</i><b>XP +${nf((window.HuntMotor.VIP.xp - 1) * 100)}%</b><em>${dura(J.S.vip - t)}</em></button>` : '';
  const h = v + l.map(b => { const T = TIPOS[b.tipo], ja = b.ini <= t; return `<button data-j="bonus" title="Ver os bônus ativos" class="${ja ? '' : 'vem'}" style="--c:${T.cor}">${ico(b.tipo)}<b>${T.nome} +${nf(b.pct)}%</b><em>${ja ? '' : 'em '}${dura((ja ? fimDe(b) : b.ini) - t)}</em></button>`; }).join('');
  if (f._h !== h) { f._h = h; f.innerHTML = h; if (l.length) f.dataset.tour = 'bonus'; else delete f.dataset.tour; }
}
setInterval(() => { if (!document.hidden) faixa(); encerrar(); }, 1000);
/* Bônus encerrado acaba em 30 segundos. Enquanto há bônus na lista, pergunta ao banco a cada 20 segundos se algum foi encerrado, e corta na hora marcada, pelo relógio do jogo.
   Se esse relógio estiver muito atrás (computador que dormiu), corta 15 segundos depois pelo relógio de verdade. */
let perguntou = 0;
function encerrar() {
  const J = window.Conta?.ligado?.J; if (!J?.cortar || window.Conta.estado !== 'dentro') return;
  for (const b of J.bonus) if (b.id && b.corte && J.cortes[b.id] === undefined && b.fim > J.relogio) { b._ate ??= Date.now() + b.falta; if (J.relogio >= b.corte || Date.now() > b._ate + 15000) { J.cortar(b.id); return; } }
  if (Date.now() - perguntou < 20000 || !J.bonus.some(b => b.id && !b.corte && b.fim > J.relogio)) return; perguntou = Date.now();
  window.Conta.rpc('bonus_encerrados').then(l => { const L = window.Conta.ligado?.J; if (L && l.length) L.bonus = L.bonus.map(b => { const x = l.find(y => y.id === b.id); return x && !b.corte ? {...b, ...x} : b; }); }).catch(() => { /* sem conexão: tenta de novo, e o próximo envio também traz */ });
}

/* ---------- Gold enviado pela equipe: fica na tela até a pessoa fechar, sem parar a hunt ---------- */
const AVISO = 'ps-gold-recebido', lerAviso = () => { try { return +sessionStorage.getItem(AVISO) || 0; } catch (e) { return 0; } }, guardaAviso = v => { try { if (v) sessionStorage.setItem(AVISO, v); else sessionStorage.removeItem(AVISO); } catch (e) { /* sem armazenamento */ } };
function avisoGold(v) { if (!v) return; let c = document.querySelector('.eq-g'); if (!c) { c = document.createElement('div'); c.className = 'eq-g'; c.setAttribute('role', 'status'); document.body.append(c); }
  c.innerHTML = `<h2>Você recebeu gold!</h2><p>O Admin enviou <b>${nf(v)} de gold</b> para você. Já está na sua conta.</p><button class="b">OK</button>`; c.querySelector('button').onclick = () => { guardaAviso(0); c.remove(); }; }
setInterval(() => { const c = document.querySelector('.eq-g'); if (c) c.hidden = !!document.querySelector('dialog[open], .to:popover-open'); }, 400);   // espera a pessoa fechar o tour ou outra janela que fica por cima de tudo
addEventListener('gold-recebido', ev => { const v = lerAviso() + ev.detail; guardaAviso(v); avisoGold(v); });
addEventListener('conta', () => { if (window.Conta?.estado === 'dentro') avisoGold(lerAviso()); else { guardaAviso(0); document.querySelector('.eq-g')?.remove(); } });   // recarregou antes do OK: o aviso volta

/* ---------- Administração ---------- */
const CORES = {'': 'Sem cor', ouro: 'Ouro', vermelho: 'Vermelho', laranja: 'Laranja', verde: 'Verde', azul: 'Azul', roxo: 'Roxo', rosa: 'Rosa', arcoiris: 'Arco-íris'};
let el = null, D = null, vai = null, R = null, dif = 0, sou = false;
const $ = s => el.querySelector(s), rpc = (f, a) => window.Conta.rpc(f, a);
function diz(m, bom) { const p = $('#eq-m'); if (!p) return; p.hidden = !m; p.textContent = m || ''; p.classList.toggle('bom', !!bom); if (m) p.scrollIntoView({block: 'nearest'}); }
/* o primeiro clique mostra o que vai acontecer; o segundo faz. Mudou algum campo ou passaram 8 segundos: começa de novo */
function confirma(b, texto, chave) { if (b.dataset.certo === chave) { delete b.dataset.certo; return true; } b._r ??= b.textContent; b.dataset.certo = chave; b.textContent = texto; clearTimeout(b._t); b._t = setTimeout(() => { delete b.dataset.certo; b.textContent = b._r; }, 8000); return false; }
async function faz(b, f, args, m) { b.disabled = true; diz(''); try { const r = await rpc(f, args); await ler(); diz(typeof m === 'function' ? m(r) : m, true); window.Conta.enviar?.(); } catch (e) { diz(window.Conta.traduz(e)); } if (b.isConnected) { b.disabled = false; if (b._r) b.textContent = b._r; } }
async function ler() { const [p, e] = await Promise.all([rpc('admin_painel'), rpc('admin_envios')]); D = {...p, envios: e}; dif = D.agora - Date.now(); pinta(); }
/* Rastreio: a história de qualquer pokémon, por código ou por nick */
const FILTROS = {todos: 'Todos', shiny: 'Só shiny', tem: 'Ainda com o jogador', saiu: 'Vendidos'}, POR = {};
const nomePk = n => { if (!POR.ok && window.Hunt?._j) { Object.assign(POR, window.Hunt._j.cat.por); POR.ok = true; } return POR[n]?.nome || 'Pokémon nº ' + n; }, dia = v => hora(Date.parse(v));
const linhaPk = x => { const ev = (x.evolucoes || []).map(([n, t]) => `Virou ${esc(nomePk(n))} em ${hora(t)}. `).join(''), fim = x.saiu ? x.n_fim : x.agora;
  const veio = {inicial: 'Escolhido como inicial em ', antes: 'Já era do jogador quando o registro começou. Guardado em ', teste: 'Criado no modo de teste em ', captura: 'Capturado em '}[x.origem] + dia(x.quando) + (x.hunt ? `, na hunt de ${esc(nomePk(x.hunt))}` : x.origem === 'captura' ? x.quando >= '2026-12-31' ? ', fora das hunts (Safari ou Arena Mística)' : ', em hunt não anotada' : '') + '.';
  const onde = x.saiu ? {venda: 'Vendido', 'restauração': 'Desfeito por uma cópia restaurada', teste: 'Removido no modo de teste'}[x.motivo] + ' em ' + dia(x.saiu) + (x.ouro != null ? ` por ${nf(x.ouro)} de ouro` : x.motivo === 'venda' ? ' (valor não anotado)' : '') : x.vaga != null ? 'Na equipe' : x.col != null ? 'Na Coleção' : 'No Depot';
  return `<div class="eq-s"><div><b>#${nf(x.codigo)} ${x.shiny ? '✨ Shiny ' : ''}${esc(nomePk(fim || x.n))}</b><small>${veio} ${ev}</small><small>De ${esc(x.nick)}. IV ${x.iv.reduce((a, b) => a + b, 0)}/192, qualidade ${nf(x.q)}, P${x.pot}</small></div><span class="${x.saiu ? 'saiu' : ''}">${onde}</span></div>`; };
const listaPk = () => !R ? '' : `<p>${R.total ? `${nf(R.total)} ${R.total === 1 ? 'pokémon encontrado' : 'pokémons encontrados'}. Os mais novos vêm primeiro.` : 'Nenhum pokémon encontrado com essa busca.'}</p>${R.lista.map(linhaPk).join('')}${R.lista.length < R.total ? '<p><button class="b off" data-mais>Mostrar mais</button></p>' : ''}`;
async function rastrear(b, busca, filtro, mais) {
  const cod = busca.replace(/[#.\s]/g, ''), num = /^\d{1,15}$/.test(cod); if (busca && !num && !/^[A-Za-z0-9_]{3,16}$/.test(busca)) return diz('Digite um código, como #1.234, ou o nick de um jogador.');
  b.disabled = true; diz(''); try { const r = await rpc('admin_rastrear', {p_codigo: num ? +cod : null, p_nick: busca && !num || /^\d{3,16}$/.test(busca) ? busca : null, p_filtro: filtro, p_pula: mais ? R.lista.length : 0}); R = {busca, filtro, total: r.total, lista: mais ? [...R.lista, ...r.lista] : r.lista}; $('#eq-pks').innerHTML = listaPk(); } catch (e) { diz(window.Conta.traduz(e)); } if (b.isConnected) b.disabled = false; }
const agora = () => Date.now() + dif, situacao = b => { const t = agora(); return b.ini > t ? `começa em ${dura(b.ini - t)}` : `falta ${dura(b.fim - t)}`; };
function pinta() {
  const antes = {}; for (const i of el.querySelectorAll('[data-g]')) antes[i.dataset.g] = i.value;
  el.innerHTML = `<div class="eq"><p id="eq-m" class="eq-m" role="status" hidden></p>
  <section><div><h3>Bônus do servidor</h3><p>Valem para todos os jogadores. Ligar leva 5 minutos para valer, para dar tempo de o aviso chegar a quem está jogando. Encerrar leva 30 segundos.</p></div><div class="eq-l">${Object.entries(TIPOS).map(([k, T]) => {
    const l = D.bonus.filter(b => b.tipo === k), aberto = l.some(b => !b.encerrado);
    return `<div class="eq-b" style="--c:${T.cor}"><h4>${ico(k)}${T.longo}</h4><p>${T.diz}</p>${l.map(b => `<p class="liga"><b>+${nf(b.pct)}%</b>, <span data-ini="${b.ini}" data-fim="${b.fim}">${situacao(b)}</span><small>De ${hora(b.ini)} até ${hora(b.fim)}, horário de Brasília${b.encerrado ? '. Já mandado encerrar' : ''}</small></p>`).join('')}
    ${aberto ? `<button class="b off" data-enc="${l.find(b => !b.encerrado).id}">Encerrar</button>` : `<form data-lig="${k}" novalidate><div class="eq-d"><label>Bônus (%)<input data-g="${k}-p" name="p" inputmode="numeric" maxlength="4" placeholder="50"></label><label>Duração<input data-g="${k}-n" name="n" inputmode="numeric" maxlength="5" placeholder="2"></label><label>Unidade<select data-g="${k}-u" name="u"><option value="60">horas</option><option value="1">minutos</option><option value="1440">dias</option></select></label></div><button class="b ouro" type="submit">Ligar</button></form>`}</div>`; }).join('')}</div></section>
  <section><div><h3>Seu nick</h3><p>Só esta conta pode trocar de nick e ter uma cor. Os outros jogadores veem a cor no ranking. Ninguém consegue criar conta com um nick parecido com o seu, nem com um que você já usou.</p></div>
  <form id="eq-nk" class="eq-n" novalidate><label>Nick novo<input data-g="nk" name="novo" maxlength="16" autocomplete="off" spellcheck="false" placeholder="${esc(window.Conta.nick || '')}"></label><p>De 3 a 16 letras sem acento, números ou _.</p><button class="b" type="submit">Trocar nick</button></form>
  <div class="eq-c" role="group" aria-label="Cor do nick">${Object.entries(CORES).map(([k, t]) => `<button class="b off" data-cor="${k}" aria-pressed="${k === (D.cor || '')}">${window.Conta.nickCor(t, k)}</button>`).join('')}</div></section>
  <section><div><h3>Enviar gold</h3><p>Quem está jogando recebe em até 5 minutos, sem parar a hunt. Quem está fora recebe quando entrar. Depois de confirmado, não dá para desfazer.</p></div>
  ${vai ? `<div class="eq-ok"><p>Enviar <b>${nf(vai.valor)} de gold</b> para <b>${esc(vai.nick)}</b>${vai.nick === window.Conta.nick ? ' (você)' : ''}?<br>Saldo guardado agora: ${nf(vai.ouro)}.${vai.a_caminho ? ` Já a caminho: ${nf(vai.a_caminho)}.` : ''} Vai ficar com cerca de ${nf(+vai.ouro + +vai.a_caminho + vai.valor)}.</p><div><button class="b ouro" data-gold="sim">Confirmar envio</button><button class="b off" data-gold="nao">Cancelar</button></div></div>`
    : `<form id="eq-gold" class="eq-n" novalidate><label>Nick<input data-g="gn" name="nick" maxlength="16" autocomplete="off" spellcheck="false"></label><label>Quanto de gold<input data-g="gv" name="valor" inputmode="numeric" maxlength="17" autocomplete="off" placeholder="1.000.000"></label><button class="b ouro" type="submit">Continuar</button></form><p><button class="b off" data-gold="eu">Enviar para mim</button></p>`}
  ${D.envios.map(e => `<div class="eq-s"><div><b>${esc(e.nick)}</b><small>${hora(Date.parse(e.quando))}</small></div><span>${nf(e.valor)} de gold, ${e.chegou ? 'já recebido' : 'a caminho'}</span></div>`).join('')}</section>
  <section><div><h3>Rastrear pokémon</h3><p>Cada pokémon do jogo tem um código único. Procure pelo código ou pelo nick do jogador, ou deixe vazio para ver os últimos de todos. Vendidos comuns ficam guardados por 90 dias; os shinys ficam sempre.</p></div>
  <form id="eq-pk" class="eq-n" novalidate><label>Código ou nick<input data-g="pkb" name="busca" maxlength="22" autocomplete="off" spellcheck="false" placeholder="#123"></label><label>Mostrar<select data-g="pkf" name="filtro">${Object.entries(FILTROS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label><button class="b ouro" type="submit">Procurar</button></form><div id="eq-pks">${listaPk()}</div></section>
  <section><div><h3>Suspender jogador</h3><p>A pessoa para de jogar em até 2 minutos e some do ranking. O progresso fica guardado, e ela ainda pode entrar para baixar os dados ou excluir a conta.</p></div>
  <form id="eq-ban" class="eq-n" novalidate><label>Nick<input data-g="nick" name="nick" maxlength="16" autocomplete="off" spellcheck="false"></label><label>Motivo (o jogador vai ler)<input data-g="motivo" name="motivo" maxlength="200" autocomplete="off"></label><button class="b" type="submit">Suspender</button></form>
  ${D.suspensos.length ? D.suspensos.map(s => `<div class="eq-s"><div><b>${esc(s.nick)}</b><small>Desde ${hora(Date.parse(s.desde))}. Motivo: ${esc(s.motivo)}</small></div><button class="b off" data-lib="${esc(s.nick)}">Liberar</button></div>`).join('') : '<p>Nenhum jogador suspenso.</p>'}</section></div>`;
  for (const i of el.querySelectorAll('[data-g]')) if (antes[i.dataset.g]) i.value = antes[i.dataset.g];
}
function enviarForm(ev) {
  ev.preventDefault(); const f = ev.target, b = f.querySelector('[type=submit]'); if (b.disabled) return;
  if (f.id === 'eq-gold') { const nick = f.nick.value.trim(), t = f.valor.value.trim(), valor = /^\d{1,3}(\.\d{3})+$|^\d+$/.test(t) ? +t.replace(/\./g, '') : 0; if (!nick) return diz('Digite o nick do jogador.'); if (valor < 1 || valor > 1e12) return diz('Digite um valor inteiro, de 1 até 1.000.000.000.000.');
    b.disabled = true; diz(''); rpc('admin_ver_jogador', {p_nick: nick}).then(r => { if (r.suspensa) { diz('Essa conta está suspensa e não pode receber.'); b.disabled = false; return; } vai = {...r, valor, chave: crypto.randomUUID()}; pinta(); $('[data-gold=sim]').scrollIntoView({block: 'nearest'}); }).catch(e => { diz(window.Conta.traduz(e)); b.disabled = false; }); return; }
  if (f.id === 'eq-pk') return rastrear(b, f.busca.value.trim(), f.filtro.value);
  if (f.id === 'eq-nk') { const n = f.novo.value.trim(); if (!/^[A-Za-z0-9_]{3,16}$/.test(n)) return diz('O nick tem de 3 a 16 letras sem acento, números ou _.');
    if (confirma(b, `Confirmar: ${n}`, n)) faz(b, 'admin_trocar_nick', {p_nick: n}, x => { for (const i of el.querySelectorAll('#eq-nk input')) i.value = ''; window.Conta.visual(x, D.cor); window.Social?.esquecer?.(); pinta(); return `Pronto. Agora o seu nick é ${x}.`; }); return; }
  if (f.id === 'eq-ban') { const nick = f.nick.value.trim(), motivo = f.motivo.value.trim(); if (!nick) return diz('Digite o nick do jogador.'); if (motivo.length < 3) return diz('Escreva o motivo da suspensão. O jogador vai ler.');
    if (confirma(b, `Confirmar: ${nick}`, nick + '|' + motivo)) faz(b, 'admin_banir', {p_nick: nick, p_motivo: motivo}, n => { f.nick.value = f.motivo.value = ''; for (const i of el.querySelectorAll('#eq-ban input')) i.value = ''; return `${n} foi suspenso.`; }); return; }
  const k = f.dataset.lig, T = TIPOS[k], p = +f.p.value.replace('%', '').trim(), n = +f.n.value.trim(), min = n * f.u.value;
  if (!Number.isInteger(p) || p < 1 || p > 1000) return diz('Escolha um bônus de 1 a 1000, sem vírgula.'); if (!Number.isInteger(n) || min < 5 || min > 43200) return diz('A duração vai de 5 minutos a 30 dias, sem vírgula.');
  if (confirma(b, `Confirmar +${nf(p)}% por ${dura(min * 60000)}`, p + '|' + min)) faz(b, 'admin_ligar_bonus', {p_tipo: k, p_pct: p, p_minutos: min}, `${T.longo} de +${nf(p)}% marcado. Começa em 5 minutos.`);
}
/* a chave nasce com a confirmação: repetir o clique, ou tentar de novo depois de uma queda da internet, não envia duas vezes */
async function mandar(b) { const v = vai; b.disabled = true; diz(''); try { await rpc('admin_enviar_gold', {p_nick: v.nick, p_valor: v.valor, p_chave: v.chave}); vai = null; await window.Conta.enviar?.(); await ler(); diz(`${nf(v.valor)} de gold enviados para ${v.nick}.`, true); } catch (e) { diz(window.Conta.traduz(e)); b.disabled = false; } }
function clique(ev) { const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.gold === 'eu') { $('#eq-gold').nick.value = window.Conta.nick || ''; $('#eq-gold').valor.focus(); } if (b.dataset.gold === 'nao') { vai = null; pinta(); } if (b.dataset.gold === 'sim') mandar(b);
  if ('cor' in b.dataset) return faz(b, 'admin_cor_do_nick', {p_cor: b.dataset.cor || null}, () => { window.Conta.visual(null, D.cor); window.Social?.esquecer?.(); return D.cor ? `Pronto. A cor do seu nick agora é ${CORES[D.cor].toLowerCase()}.` : 'Pronto. O seu nick ficou sem cor.'; });
  if ('mais' in b.dataset) return rastrear(b, R.busca, R.filtro, true);
  if (b.dataset.enc && confirma(b, 'Confirmar: encerrar', 'x')) faz(b, 'admin_encerrar_bonus', {p_id: +b.dataset.enc}, 'Bônus encerrado. Ele acaba em 30 segundos para quem está jogando.');
  if (b.dataset.lib && confirma(b, 'Confirmar: liberar', 'x')) faz(b, 'admin_desbanir', {p_nick: b.dataset.lib}, n => `${n} pode jogar de novo.`); }
async function abrir() { el.innerHTML = '<div class="eq"><p>Carregando…</p></div>'; try { await ler(); } catch (e) { el.innerHTML = `<div class="eq"><p>${esc(window.Conta?.rpc ? window.Conta.traduz(e) : 'Entre na sua conta para abrir esta janela.')}</p></div>`; } }
(window.JANELAS ??= []).push({id: 'admin', titulo: 'Administração', menu: false, abrir(e) { el = e; el.addEventListener('submit', enviarForm); el.addEventListener('click', clique); }, mostrar() { vai = R = null; abrir(); }, fechar() {}});
setInterval(() => { if (!el || !el.offsetWidth || !D) return; let velho = false; for (const s of el.querySelectorAll('[data-fim]')) { const b = {ini: +s.dataset.ini, fim: +s.dataset.fim}; if (b.fim <= agora()) velho = true; s.textContent = situacao(b); } if (velho && !el.contains(document.activeElement)) { D.bonus = D.bonus.filter(b => b.fim > agora()); pinta(); } }, 1000);
/* o botão no menu só nasce depois que o banco confirma a conta */
addEventListener('conta', async () => { const nav = document.getElementById('nav'); let a = nav?.querySelector('[data-v=admin]'); sou = window.Conta?.estado === 'dentro' && await rpc('sou_admin').catch(() => false) === true;
  a = nav?.querySelector('[data-v=admin]'); if (!sou) { a?.remove(); D = vai = R = null; if (el) el.innerHTML = ''; } else if (nav && !a) { a = document.createElement('a'); a.href = '#admin'; a.dataset.v = 'admin'; a.textContent = 'Admin'; nav.append(a); } if (sou) rpc('admin_painel').then(p => window.Conta.visual(null, p.cor)).catch(() => { /* fica sem cor até a próxima vez */ }); });
})();
