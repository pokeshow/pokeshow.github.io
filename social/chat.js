/* Chat global: o painel no pé da coluna da direita da hunt e a janela #moderacao, só da conta de administração.
   O texto dos jogadores entra na tela sempre como texto (textContent), nunca como HTML. Tamanho, intervalo, links, ofensas e quem pode escrever são conferidos no banco (migração 0035).
   Leitura leve por chat_ler, sem passar pela função "jogo". O ritmo vem do banco ("cada", 5 s): 4 vezes mais lento sem ninguém mexer, 12 vezes com o painel recolhido, nada com a aba escondida ou no Ultra econômico.
   Fica fora do canvas: a hunt nunca para nem é coberta. window.Chat = {abrir()}. */
(function () {
'use strict';
if (!window.POKESHOW?.supabaseUrl || !document.getElementById('conta-botao')) return;
const ABERTO = 'ps-chat-aberto', VISTO = 'ps-chat-visto:', PARADO = 120000, MAX = 200, TETO = 150;
const le = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, poe = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } };
const dentro = () => window.Conta?.estado === 'dentro' && !!window.Conta.rpc, rpc = (f, a) => window.Conta.rpc(f, a), nf = v => Number(v).toLocaleString('pt-BR');
const cria = (tag, cls, texto) => { const e = document.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; if (tag === 'button') e.type = 'button'; return e; };
const maiuscula = t => t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.');
const frase = e => e?.code === 'P0001' && e.message ? maiuscula(e.message) : window.Conta.traduz(e);   // P0001: recado escrito por nós no banco, já em português
let msgs = [], rev = null, cada = 5, aviso = '', fixada = '', denuncias = 0, adm = false, novas = 0, chamou = false, vez = 0, lendo = false, proxima = 0, falhas = 0, mexeu = Date.now(), livre = 0, menu = 0, leu = false;
let aberto = le(ABERTO) ? le(ABERTO) === 'sim' : innerHeight >= 900;

/* ---------- Painel ---------- */
const cx = cria('section', 'win ch'); cx.setAttribute('aria-label', 'Chat global'); cx.dataset.tour = 'chat';
cx.innerHTML = `<header><button type="button" class="ch-t"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.500h16v11.500h-9l-4.500 4v-4H4z"/><path d="M8 8.500h8M8 12h5"/></svg><b>Chat</b><em hidden></em><i aria-hidden="true"></i></button><button type="button" class="b off ch-md" hidden></button><button type="button" class="b off ch-bl" title="Jogadores que você bloqueou">Bloqueados</button></header>
  <div class="ch-c"><p class="ch-f" hidden></p><div class="ch-l" role="log" aria-live="off" aria-label="Mensagens" tabindex="0"></div><button type="button" class="b ch-n" hidden>Novas mensagens</button><div class="ch-q" hidden></div>
  <form novalidate><input maxlength="${MAX}" autocomplete="off" enterkeyhint="send" aria-label="Escreva no chat" placeholder="Escreva aqui"><button class="b" type="submit">Enviar</button></form><p class="ch-a" role="status" hidden></p></div>`;
const $ = s => cx.querySelector(s), lista = $('.ch-l'), campo = $('input'), envia = $('[type=submit]'), selo = $('em'), bN = $('.ch-n'), bloq = $('.ch-q');
for (const t of ['click', 'keydown', 'pointerdown']) cx.addEventListener(t, ev => { if (!(t === 'keydown' && ev.key === 'Escape')) ev.stopPropagation(); });   // a hunt escuta cliques e teclas da tela dela
const noFim = () => lista.scrollHeight - lista.scrollTop - lista.clientHeight < 40, fim = () => { lista.scrollTop = lista.scrollHeight; bN.hidden = true; };
const avisa = (t, bom) => { const p = $('.ch-a'); p.textContent = t || ''; p.hidden = !t; p.classList.toggle('bom', !!bom); };
/* visto: aberto, na tela e sem janela por cima */
const naTela = () => cx.isConnected && cx.offsetParent !== null, avista = () => naTela() && aberto && cx.offsetHeight > 1 && !document.body.classList.contains('com-janela');   // no celular, fora da aba Chat, ele fica com altura zero
function moldura() {
  cx.classList.toggle('fe', !aberto); $('.ch-t').setAttribute('aria-expanded', aberto); $('.ch-c').hidden = !aberto; $('.ch-bl').hidden = !aberto;
  const b = $('.ch-md'); b.hidden = !adm; b.textContent = denuncias ? `Moderar (${nf(denuncias)})` : 'Moderar'; b.classList.toggle('tem', !!denuncias);
  selo.hidden = !novas; selo.textContent = novas >= 50 ? '50+' : novas; selo.classList.toggle('ch-eu', chamou); selo.title = chamou ? 'Alguém chamou você' : 'Mensagens novas';
}
const hora = ms => { const d = new Date(ms), o = {timeZone: 'America/Sao_Paulo'}, h = d.toLocaleTimeString('pt-BR', {...o, hour: '2-digit', minute: '2-digit'}), dia = x => x.toLocaleDateString('pt-BR', {...o, day: '2-digit', month: '2-digit'}); return dia(d) === dia(new Date()) ? h : dia(d) + ' ' + h; };
const euMesmo = n => !!n && n.toLowerCase() === (window.Conta.nick || '').toLowerCase(), chamaEu = m => !m.eu && [...m.t.matchAll(/@([A-Za-z0-9_]{3,16})/g)].some(x => euMesmo(x[1]));
const nick = m => { const s = cria('span', 'ch-k'); s.innerHTML = window.Conta.nickCor(m.nick, m.cor); return s; };   // nickCor escapa o nick
function linha(m) {
  const d = cria('div', 'ch-i' + (chamaEu(m) ? ' eu' : '')); d.dataset.id = m.id;
  const b = cria('button', 'ch-u'); b.title = 'Ver opções de ' + m.nick; b.setAttribute('aria-expanded', menu === m.id); b.append(nick(m)); d.append(cria('time', '', hora(m.em)));
  if (m.adm) { const s = cria('i', 'ch-s', 'Equipe'); s.title = 'Equipe do PokeShow'; d.append(s); } if (m.vip) { const s = cria('i', 'vip-selo', 'VIP'); s.title = 'Este jogador é VIP'; d.append(s); }
  const t = cria('span', 'ch-x'); let i = 0; for (const x of m.t.matchAll(/@[A-Za-z0-9_]{3,16}/g)) { t.append(m.t.slice(i, x.index), cria('b', euMesmo(x[0].slice(1)) ? 'eu' : '', x[0])); i = x.index + x[0].length; } t.append(m.t.slice(i));
  d.append(b, t); if (menu === m.id) d.append(opcoes(m)); return d;
}
function opcoes(m) {
  const o = cria('div', 'ch-o'), poeB = (texto, f, certeza) => { const b = cria('button', 'b off', texto); b.onclick = async () => { if (certeza && b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = certeza; b.classList.add('ce'); return; } b.disabled = true; try { await f(); } catch (e) { avisa(frase(e)); } b.disabled = false; }; o.append(b); };
  const fecha = () => { menu = 0; pinta(); };
  if (window.Social?.perfil) poeB('Ver perfil', () => window.Social.perfil(m.nick));
  if (!m.eu) {
    poeB('Responder', () => { campo.value = `@${m.nick} ` + campo.value.replace(/^@\w+ /, ''); fecha(); campo.focus(); });
    if (window.Amigos?.adicionar) poeB('Adicionar amigo', () => window.Amigos.adicionar(m.nick));
    poeB('Denunciar', async () => { await rpc('chat_denunciar', {p_id: m.id}); fecha(); avisa('Denúncia enviada. A equipe vai analisar.', true); }, 'Confirmar denúncia');
    if (!m.adm) poeB('Bloquear', async () => { await rpc('bloquear_jogador', {p_nick: m.nick, p_sim: true}); menu = 0; rev = null; avisa(`Você não vê mais as mensagens de ${m.nick}. Para desfazer, clique em Bloqueados.`, true); await ler(true); }, 'Confirmar bloqueio');
  } else poeB('Apagar', async () => { await rpc('chat_apagar_minha', {p_id: m.id}); menu = 0; await ler(true); }, 'Confirmar: apagar');
  if (adm && !m.eu) { poeB('Apagar para todos', async () => { await rpc('admin_chat_apagar', {p_id: m.id}); menu = 0; await ler(true); }, 'Confirmar: apagar'); poeB('Silenciar', () => { alvo = m.nick; location.hash = 'moderacao'; }); }
  return o;
}
function pinta(desce) {
  const f = $('.ch-f'); f.hidden = !fixada; f.textContent = fixada || '';
  const embaixo = desce || noFim(), y = lista.scrollTop; lista.replaceChildren(...msgs.map(linha)); if (!msgs.length) lista.append(cria('p', 'ch-v', leu ? 'Ninguém escreveu ainda. A conversa recomeça do zero a cada 6 horas.' : falhas ? 'Sem conexão com o chat. Tentando de novo.' : 'Carregando…'));
  if (embaixo) fim(); else lista.scrollTop = y;
  campo.placeholder = aviso ? 'Só leitura por enquanto' : 'Escreva aqui'; if (aviso) avisa(maiuscula(aviso)); else if ($('.ch-a').dataset.av) avisa(''); $('.ch-a').dataset.av = aviso ? 1 : '';
}
/* o que chegou e a pessoa ainda não viu */
function contar() {
  const k = VISTO + (window.Conta.nick || '').toLowerCase(), ult = msgs.at(-1)?.id || 0;
  if (avista() && noFim() && !document.hidden) { if (ult && ult !== +le(k)) poe(k, ult); novas = 0; chamou = false; }
  else { const v = +le(k) || 0, l = msgs.filter(m => m.id > v && !m.eu); novas = l.length; chamou = l.some(chamaEu); }
  moldura();
}

/* ---------- Leitura ---------- */
async function ler(ja) {
  if (lendo) { if (ja) proxima = 0; return; }
  if (!dentro() || !naTela()) return;
  lendo = true; const quem = vez;
  try {
    const r = await rpc('chat_ler', {p_desde: msgs.at(-1)?.id ?? null, p_revisao: rev}); if (quem !== vez) return;
    falhas = 0; leu = true; cada = Math.max(2, r.cada || 5); if ('denuncias' in r) { adm = true; denuncias = r.denuncias; } const primeira = rev === null, embaixo = noFim(); rev = r.rev;
    if (r.tudo) { msgs = r.l; aviso = r.aviso || ''; fixada = r.fixada || ''; if (menu && !msgs.some(m => m.id === menu)) menu = 0; pinta(primeira); }
    else if (r.l.length) { msgs = [...msgs, ...r.l].slice(-TETO); mexeu = Math.max(mexeu, Date.now() - PARADO + 30000); pinta(); if (!embaixo) bN.hidden = !aberto; }   // chegou conversa: mais 30 s no ritmo rápido
    contar();
  } catch (e) { if (quem === vez) { falhas++; if (!leu) pinta(); } }
  finally { lendo = false; if (quem === vez && proxima) proxima = Date.now() + ritmo(); }
}
const ritmo = () => cada * 1000 * (!avista() ? 12 : Date.now() - mexeu > PARADO ? 4 : 1) * Math.min(12, 2 ** falhas);
for (const t of ['pointermove', 'keydown', 'pointerdown', 'wheel']) addEventListener(t, () => { if (Date.now() - mexeu > PARADO && avista()) proxima = Math.min(proxima, Date.now() + 1000); mexeu = Date.now(); }, {capture: true, passive: true});

/* ---------- Escrever ---------- */
$('form').addEventListener('submit', async ev => {
  ev.preventDefault(); const t = campo.value.trim(); if (!t || envia.disabled) return; const falta = Math.ceil((livre - Date.now()) / 1000);
  if (falta > 0) return avisa(`Espere ${falta} s para mandar outra mensagem.`);
  envia.disabled = true; const quem = vez;
  try { const s = await rpc('chat_enviar', {p_texto: t}); if (quem !== vez) return; livre = Date.now() + s * 1000; if (campo.value.trim() === t) campo.value = ''; avisa(''); await ler(true); fim(); contar(); }
  catch (e) { if (quem === vez) { const m = frase(e), s = m.match(/espere (\d+) s/i); if (s) livre = Date.now() + s[1] * 1000; avisa(m); } }
  finally { envia.disabled = false; relogio(); }
});
function relogio() { const s = Math.ceil((livre - Date.now()) / 1000), t = s > 0 ? s + ' s' : 'Enviar'; if (envia.textContent !== t) { envia.textContent = t; envia.classList.toggle('off', s > 0); if (s <= 0 && /^Espere/.test($('.ch-a').textContent)) avisa(''); } }

/* ---------- Cliques ---------- */
$('.ch-t').onclick = () => { aberto = !aberto; poe(ABERTO, aberto ? 'sim' : 'nao'); moldura(); if (aberto) { fim(); contar(); proxima = 0; } };
$('.ch-md').onclick = () => { location.hash = 'moderacao'; };
lista.addEventListener('click', ev => { const b = ev.target.closest('.ch-u'); if (!b) return; const id = +b.closest('.ch-i').dataset.id; menu = menu === id ? 0 : id; pinta(); const i = lista.querySelector(`[data-id="${id}"]`); i?.scrollIntoView({block: 'nearest'}); i?.querySelector('.ch-u').focus({preventScroll: true}); });
lista.addEventListener('scroll', () => { if (noFim() && (novas || !bN.hidden)) { bN.hidden = true; contar(); } }, {passive: true});
bN.onclick = () => { fim(); contar(); };
$('.ch-bl').onclick = async () => { bloq.hidden = !bloq.hidden; if (!bloq.hidden) await bloqueados(); };
async function bloqueados() {
  bloq.replaceChildren(cria('p', '', 'Carregando…'));
  try { const l = await rpc('meus_bloqueados'); bloq.replaceChildren(cria('p', '', l.length ? 'Você não vê as mensagens destes jogadores:' : 'Você não bloqueou ninguém. Para bloquear, clique no nick de alguém no chat.'), ...l.map(n => { const d = cria('div'), b = cria('button', 'b off', 'Desbloquear'); b.onclick = async () => { b.disabled = true; try { await rpc('bloquear_jogador', {p_nick: n, p_sim: false}); rev = null; await bloqueados(); ler(true); } catch (e) { avisa(frase(e)); b.disabled = false; } }; d.append(cria('span', '', n), b); return d; })); }
  catch (e) { bloq.replaceChildren(cria('p', '', frase(e))); }
}

/* ---------- Lugar na tela e ritmo ---------- */
function lugar() { const g = dentro() && document.querySelector('.hu.jg .hu-g'); if (!g) { if (cx.isConnected) cx.remove(); return; } if (cx.parentNode !== g) { g.append(cx); g.classList.add('com-ch'); moldura(); pinta(true); } }
setInterval(() => { lugar(); if (!naTela()) return; relogio(); if (document.hidden || Date.now() < proxima) return; proxima = Date.now() + ritmo(); ler(); }, 500);
addEventListener('visibilitychange', () => { if (!document.hidden) { mexeu = Date.now(); proxima = 0; } });
function troca() { vez++; msgs = []; rev = null; aviso = fixada = ''; denuncias = novas = menu = livre = 0; adm = chamou = leu = lendo = false; proxima = 0; campo.value = ''; avisa(''); bloq.hidden = true; lugar(); if (cx.isConnected) { moldura(); pinta(true); } }
let quemEra = null; addEventListener('conta', () => { const q = dentro() ? window.Conta.nick : null; if (q !== quemEra) { quemEra = q; troca(); } }); if (dentro()) { quemEra = window.Conta.nick; troca(); }
window.Chat = {abrir() { if (!aberto) $('.ch-t').click(); if (document.body.classList.contains('com-janela')) location.hash = 'hunt'; campo.focus(); }, atualizar() { rev = null; proxima = 0; }};

/* ---------- Moderação: só a conta de administração. Esconder a janela não protege nada, cada comando é conferido no banco ---------- */
const TEMPOS = [[10, '10 minutos'], [60, '1 hora'], [1440, '1 dia'], [10080, '7 dias'], [43200, '30 dias']]; let mo = null, alvo = '';
const dizM = (t, bom) => { const p = mo.querySelector('.ch-r'); if (!p) return; p.hidden = !t; p.textContent = t || ''; p.classList.toggle('bom', !!bom); if (t) p.scrollIntoView({block: 'nearest'}); };
async function moderar() {
  let d; try { d = await rpc('admin_chat'); } catch (e) { mo.replaceChildren(cria('p', 'ch-w', dentro() ? frase(e) : 'Entre na sua conta para abrir esta janela.')); return; }
  denuncias = d.denuncias.length; moldura(); const w = cria('div', 'ch-w'), acao = (b, f, texto) => { b.onclick = async () => { b.disabled = true; try { await f(); rev = null; proxima = 0; await moderar(); dizM(texto, true); } catch (e) { dizM(frase(e)); b.disabled = false; } }; return b; }, sec = (h, p) => { const s = cria('section'); s.append(cria('h3', '', h), cria('p', '', p)); w.append(s); return s; };
  const r = cria('p', 'ch-r'); r.setAttribute('role', 'status'); r.hidden = true; w.append(r);
  const a = sec('Denúncias', d.denuncias.length ? 'As mais denunciadas vêm primeiro. Ninguém vê quem denunciou.' : 'Nenhuma denúncia para analisar.');
  for (const x of d.denuncias) { const i = cria('div', 'ch-d'), t = cria('div'), bs = cria('div', 'ch-o'), si = cria('button', 'b off', 'Silenciar'); t.append(cria('b', '', x.nick), cria('small', '', `${hora(Date.parse(x.em))}, ${x.vezes === 1 ? '1 denúncia' : nf(x.vezes) + ' denúncias'}${x.no_ar ? '' : ', já apagada'}`), cria('p', '', x.texto)); si.onclick = () => { const n = mo.querySelector('[name=nick]'); n.value = x.nick; n.form.motivo.focus(); };
    bs.append(acao(cria('button', 'b', x.no_ar ? 'Apagar mensagem' : 'Encerrar'), () => rpc('admin_chat_apagar', {p_id: x.id}), 'Pronto, denúncia resolvida.')); if (x.no_ar) bs.append(acao(cria('button', 'b off', 'Manter no chat'), () => rpc('admin_chat_manter', {p_id: x.id}), 'A mensagem continua no chat.')); bs.append(si); i.append(t, bs); a.append(i); }
  const s = sec('Silenciar jogador', 'A pessoa continua jogando e lendo, mas não escreve no chat até o tempo acabar. Ela lê o motivo.'), f = cria('form', 'ch-g'); f.noValidate = true;
  f.innerHTML = `<label>Nick<input name="nick" maxlength="16" autocomplete="off" spellcheck="false"></label><label>Tempo<select name="tempo">${TEMPOS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label><label>Motivo (o jogador vai ler)<input name="motivo" maxlength="200" autocomplete="off"></label><label class="ch-ck"><input type="checkbox" name="apagar"> Apagar também as mensagens dele</label><button class="b" type="submit">Silenciar</button>`; f.nick.value = alvo; alvo = '';
  f.onsubmit = async ev => { ev.preventDefault(); const b = f.querySelector('[type=submit]'), n = f.nick.value.trim(); if (!n) return dizM('Digite o nick do jogador.'); if (f.motivo.value.trim().length < 3) return dizM('Escreva o motivo, com 3 letras ou mais.'); b.disabled = true; try { const q = await rpc('admin_chat_silenciar', {p_nick: n, p_minutos: +f.tempo.value, p_motivo: f.motivo.value.trim(), p_apagar: f.apagar.checked}); rev = null; proxima = 0; await moderar(); dizM(`${q} não escreve mais no chat até o tempo acabar.`, true); } catch (e) { dizM(frase(e)); b.disabled = false; } }; s.append(f);
  for (const x of d.silenciados) { const i = cria('div', 'ch-d'), t = cria('div'); t.append(cria('b', '', x.nick), cria('small', '', `Até ${hora(Date.parse(x.ate))}. Motivo: ${x.motivo}`)); i.append(t, acao(cria('button', 'b off', 'Liberar'), () => rpc('admin_chat_liberar', {p_nick: x.nick}), `${x.nick} pode escrever de novo.`)); s.append(i); }
  const av = sec('Aviso no topo do chat', 'Todos veem este texto por cima da conversa. Deixe vazio para tirar.'), g = cria('form', 'ch-g um'); g.innerHTML = '<label>Aviso<input name="texto" maxlength="200" autocomplete="off"></label><button class="b" type="submit">Salvar aviso</button>'; g.texto.value = d.fixada || '';
  g.onsubmit = async ev => { ev.preventDefault(); try { await rpc('admin_chat_fixar', {p_texto: g.texto.value}); rev = null; proxima = 0; dizM(g.texto.value.trim() ? 'Aviso no ar.' : 'Aviso retirado.', true); } catch (e) { dizM(frase(e)); } }; av.append(g);
  sec('Fechar o chat', d.ligado ? 'Para uma emergência: ninguém lê nem escreve até você abrir de novo. As mensagens ficam guardadas.' : 'O chat está fechado agora.').append(acao(cria('button', 'b off', d.ligado ? 'Fechar o chat' : 'Abrir o chat'), () => rpc('admin_chat_ligar', {p_ligado: !d.ligado}), d.ligado ? 'Chat fechado.' : 'Chat aberto.'));
  mo.replaceChildren(w);
}
(window.JANELAS ??= []).push({id: 'moderacao', titulo: 'Moderar o chat', nome: 'a moderação', menu: false, abrir(e) { mo = e; }, mostrar() { mo.replaceChildren(cria('p', 'ch-w', 'Carregando…')); moderar(); }, fechar() { mo.replaceChildren(); }});
})();
