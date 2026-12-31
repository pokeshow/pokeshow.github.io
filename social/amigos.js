/* Lista de amigos, para quem está na conta: janela #amigos (window.JANELAS, ver index.html), com pedidos, busca, bloqueio e mensagens privadas.
   Tudo vem do banco (0034): amigos_resumo a cada minuto; com a janela aberta, amigos_lista a cada minuto e amigos_conversa a cada 5 s. A hunt não passa por aqui.
   Só amigo aceito mostra online e "visto há". O texto de outro jogador entra sempre como texto puro (esc).
   window.Amigos: abrir(nick) abre a janela, já na conversa se forem amigos; adicionar(nick) abre a caixa do pedido; bloquear(nick) pergunta e bloqueia. */
(function () {
'use strict';
if (!window.POKESHOW?.supabaseUrl || !document.getElementById('conta-botao')) return;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = v => Number(v).toLocaleString('pt-BR');
const dentro = () => window.Conta?.estado === 'dentro' && !!window.Conta.rpc, rpc = (f, a) => window.Conta.rpc(f, a), erroDe = e => window.Conta.traduz?.(e) || 'Não deu certo agora. Tente de novo em instantes.';
const nivel = xp => window.HuntMotor.nivel(+xp), VIP = ' <i class="vip-selo" title="Este jogador é VIP">VIP</i>', nome = x => (window.Conta.nickCor?.(x.nick, x.cor) ?? esc(x.nick)) + (x.vip ? VIP : '');
const avatar = (x, t) => window.Social?.avatar ? `<span class="am-av" aria-hidden="true">${window.Social.avatar(x.av, t || 36)}</span>` : `<span class="am-av am-le" aria-hidden="true">${esc(x.nick[0].toUpperCase())}</span>`;
const ha = m => m < 60 ? `${Math.max(5, m)} min` : m < 1440 ? `${Math.floor(m / 60)} h` : m < 2880 ? '1 dia' : `${Math.floor(m / 1440)} dias`;
const visto = a => a.on ? '<em class="on">online</em>' : a.visto == null ? '' : `<em class="${a.visto >= 10080 ? 'velho' : ''}">visto há ${ha(a.visto)}</em>`, dados = a => [`Nv ${nf(nivel(a.xp))}`, visto(a)].filter(Boolean).join(' · ');
const PRONTAS = ['Bora caçar juntos?', 'Vi você no ranking!', 'Parabéns pelo shiny!'];
let el = null, esq, dir, aberta = false, admin = false, D = null, resumo = {pedidos: 0, novas: 0}, aba = 'amigos', tela = '', com = '', filtro = '', erro = '', vez = 0, msgs = [], lida = 0, lendo = false, achados = null, termo = '', marcados = new Set(), rascunho = {}, proximo = 0, listaEm = 0;

/* ---------- Aviso no menu ---------- */
function marca() {
  const a = document.querySelector('#nav [data-v=amigos]'); if (!a) return; const n = dentro() ? resumo.pedidos + resumo.novas : 0; let b = a.querySelector('.am-n');
  if (!n) { b?.remove(); a.removeAttribute('title'); return; } if (!b) { b = document.createElement('span'); b.className = 'am-n'; a.append(b); }
  b.textContent = n > 99 ? '99+' : n; a.title = [resumo.pedidos && `${resumo.pedidos} ${resumo.pedidos > 1 ? 'pedidos' : 'pedido'} de amizade`, resumo.novas && `${resumo.novas} ${resumo.novas > 1 ? 'mensagens novas' : 'mensagem nova'}`].filter(Boolean).join(' e ');
}
async function perguntar() { if (!dentro() || document.hidden) return; const quem = vez; try { const r = await rpc('amigos_resumo'); if (quem !== vez) return; const mudou = r.pedidos !== resumo.pedidos || r.novas !== resumo.novas; resumo = r; marca(); if (r.desafios?.length) dispatchEvent(new CustomEvent('desafio-pvp', {detail: r.desafios})); if (r.ao_vivo?.length) dispatchEvent(new CustomEvent('desafio-vivo', {detail: r.ao_vivo})); if (aberta && mudou) ler(); } catch (e) { /* sem conexão: tenta na próxima */ } }

/* ---------- Janela ---------- */
(window.JANELAS ??= []).push({id: 'amigos', titulo: 'Amigos', nome: 'a lista de amigos',
  abrir(e) {
    el = e; el.classList.add('am-w'); el.innerHTML = '<aside class="am-e"></aside><button type="button" class="b off cel-so am-vo" data-volta>Voltar à lista</button><section class="am-d" aria-live="off"></section>'; esq = el.firstChild; dir = el.lastChild;
    el.addEventListener('click', clique); el.addEventListener('submit', envia);
    el.addEventListener('input', ev => { const t = ev.target; if (t.name === 'filtro') { filtro = t.value; pintaLista(); } else if (t.name === 'msg') { rascunho[com] = t.value; } else if (t.name === 'sai') { t.checked ? marcados.add(t.value) : marcados.delete(t.value); contaSai(); } });
  },
  mostrar() { aberta = true; pintaEsq(); pintaDir(); ler(); rpc('sou_admin').then(s => { if (!!s !== admin) { admin = !!s; pintaEsq(); } }).catch(() => {}); if (tela === 'conversa') conversa(true); }, fechar() { aberta = false; }});
async function ler() {
  const quem = vez; listaEm = Date.now();
  try { const r = await rpc('amigos_lista'); if (quem !== vez) return; D = r; erro = ''; const peso = a => a.nl ? 0 : a.conv != null ? 1 : a.on ? 2 : 3;
    D.amigos.sort((a, b) => peso(a) - peso(b) || (a.conv ?? 0) - (b.conv ?? 0) || (a.visto ?? 1e9) - (b.visto ?? 1e9) || a.nick.localeCompare(b.nick));
    resumo = {pedidos: D.recebidos.length, novas: D.amigos.reduce((s, a) => s + (a.nick === com && tela === 'conversa' && aberta ? 0 : a.nl), 0)}; marca(); }
  catch (e) { if (quem !== vez) return; erro = erroDe(e); }
  if (!aberta) return; pintaEsq(); if (tela === 'conversa') { const a = amigo(com); if (D && !a) { tela = ''; pintaDir(); } else cabeca(); } else if (tela === 'pedido' && D && !D.recebidos.some(x => x.nick === com)) { tela = ''; pintaDir(); } else if (tela === '' || tela === 'adicionar' && !dir.contains(document.activeElement)) pintaDir();
}
const amigo = n => D?.amigos.find(a => a.nick === n);
function pintaEsq() {
  const foco = document.activeElement?.name === 'filtro', b = (k, t, n) => `<button class="b ${aba === k ? '' : 'off'}" data-ab="${k}" aria-pressed="${aba === k}">${t}${n ? ` <span class="am-n">${n}</span>` : ''}</button>`;
  esq.innerHTML = `<div class="am-ab">${b('amigos', 'Amigos')}${b('pendentes', 'Pendentes', D?.recebidos.length)}</div><button class="b am-ad" data-t="adicionar">+ Adicionar amigo</button>
    ${aba === 'amigos' ? '<input name="filtro" type="search" placeholder="Buscar na lista…" aria-label="Buscar na sua lista de amigos" autocomplete="off" maxlength="16">' : ''}<div class="am-l" tabindex="0" role="region" aria-label="Lista"></div>
    <footer>${D?.amigos.length ? `<button data-t="remover">Remover amigos</button>` : ''}<button data-t="bloqueados">Bloqueados</button>${admin ? '<button data-t="denuncias">Denúncias</button>' : ''}</footer>`;
  const i = esq.querySelector('[name=filtro]'); if (i) { i.value = filtro; if (foco) i.focus(); } pintaLista();
}
function pintaLista() {
  const l = esq.querySelector('.am-l'), y = l.scrollTop; if (!D) { l.innerHTML = erro ? `<p class="am-m">${esc(erro)}</p><p class="am-m"><button class="b" data-ler>Tentar de novo</button></p>` : '<p class="am-m">Carregando…</p>'; return; }
  const f = filtro.trim().toLowerCase(), v = aba === 'pendentes' ? D.recebidos : D.amigos.filter(a => a.nick.toLowerCase().includes(f));
  l.innerHTML = v.map(a => `<button class="am-i" data-${aba === 'pendentes' ? 'ped' : 'con'}="${esc(a.nick)}" ${com === a.nick && /conversa|pedido/.test(tela) ? 'aria-current="true"' : ''}>${avatar(a)}<span><strong>${nome(a)}</strong><small>${aba === 'pendentes' ? a.recado ? esc(a.recado) : `Nv ${nf(nivel(a.xp))}` : dados(a)}</small></span>${a.nl && !(tela === 'conversa' && com === a.nick) ? `<span class="am-n" title="Mensagens novas">${a.nl}</span>` : ''}</button>`).join('')
    || `<p class="am-m">${aba === 'pendentes' ? 'Nenhum pedido esperando.' : f ? 'Ninguém com esse nick na lista.' : 'A sua lista está vazia.'}</p>`; l.scrollTop = y;
}
const aviso = (t, bom) => { const p = dir.querySelector('.am-av2'); if (p) { p.textContent = t || ''; p.className = 'am-av2' + (bom ? ' bom' : ''); } }, AVISO = '<p class="am-av2" role="status"></p>';
function linha(x, botoes) { return `<li>${x.xp != null ? avatar(x) : ''}<span><strong>${nome(x)}</strong>${x.xp != null ? `<small>Nv ${nf(nivel(x.xp))}</small>` : ''}</span><span class="am-bs">${botoes}</span></li>`; }
const bt = (k, n, t, c) => `<button class="b ${c || 'off'}" data-${k}="${esc(n)}">${t}</button>`;
function pintaDir() {
  el.classList.toggle('am-ve', !!tela);   // no celular cabe um lado por vez: a lista ou o que foi aberto
  if (tela === 'conversa') return pintaConversa();
  if (tela === 'pedido') { const x = D?.recebidos.find(r => r.nick === com); if (!x) { tela = ''; return pintaDir(); }
    dir.innerHTML = `<div class="am-p">${avatar(x, 64)}<h3>${nome(x)}</h3><p>Nível de treinador ${nf(nivel(x.xp))}</p><p>quer entrar na sua lista de amigos${x.dias ? `, desde ${x.dias > 1 ? `${x.dias} dias` : 'ontem'}` : ''}.</p>${x.recado ? `<blockquote>${esc(x.recado)}</blockquote>` : ''}<div class="am-bs">${bt('sim', x.nick, 'Aceitar', 'ouro')}${bt('nao', x.nick, 'Recusar')}${bt('pf', x.nick, 'Ver perfil')}</div><p class="am-m">Aceitando, vocês veem quando o outro está online e podem trocar mensagens.</p><div class="am-bs">${x.recado ? `<button class="am-tx" data-den="">Denunciar o recado</button>` : ''}<button class="am-tx" data-blo="${esc(x.nick)}">Bloquear</button></div>${AVISO}</div>`; return; }
  if (tela === 'adicionar') {
    dir.innerHTML = `<div class="am-r"><h3>Adicionar amigo</h3><p class="am-s">Digite 3 letras ou mais do nick. Quem saiu do ranking não aparece na busca, mas continua na lista de quem já é amigo.</p><form class="am-f" data-f="busca"><input name="q" placeholder="Nick do treinador" aria-label="Nick do treinador" maxlength="16" autocomplete="off" required minlength="3"><button class="b" type="submit">Pesquisar</button></form>${AVISO}
      ${achados ? achados.length ? `<ul>${achados.map(x => linha(x, bt('pf', x.nick, 'Ver perfil') + (x.sit === 'amigo' ? '<em>Já é amigo</em>' : D?.enviados.some(e => e.nick === x.nick) || x.sit === 'enviado' ? '<em>Pedido enviado</em>' : bt('add', x.nick, x.sit === 'recebido' ? 'Aceitar pedido' : 'Adicionar amigo', ' ')) + bt('blo', x.nick, 'Bloquear'))).join('')}</ul>` : '<p class="am-m">Nenhum treinador com esse começo de nick.</p>' : ''}
      ${D?.enviados.length ? `<h3>Pedidos que você enviou</h3><ul>${D.enviados.map(x => linha(x, '<em>aguardando</em>' + bt('can', x.nick, 'Cancelar'))).join('')}</ul><p class="am-s">Sem resposta, o pedido some em 30 dias.</p>` : ''}</div>`;
    dir.querySelector('[name=q]').value = termo; return; }
  if (tela === 'remover') { marcados = new Set([...marcados].filter(amigo)); const velhos = D.amigos.filter(a => a.visto >= 10080).length;
    dir.innerHTML = `<div class="am-r"><h3>Remover amigos</h3><p class="am-s">Marque quem sai da lista. A pessoa não recebe aviso.</p>${velhos ? `<p><button class="b off" data-velhos>Marcar quem não joga há 7 dias ou mais (${velhos})</button></p>` : ''}<ul>${D.amigos.map(a => `<li><label><input type="checkbox" name="sai" value="${esc(a.nick)}" ${marcados.has(a.nick) ? 'checked' : ''}>${avatar(a)}<span><strong>${nome(a)}</strong><small>${dados(a)}</small></span></label></li>`).join('')}</ul>${AVISO}<p class="am-fx"><button class="b" data-sair></button></p></div>`; contaSai(); return; }
  if (tela === 'bloqueados') { const l = D?.bloqueados || []; dir.innerHTML = `<div class="am-r"><h3>Jogadores bloqueados</h3><p class="am-s">Eles não acham você na busca, não mandam pedido nem mensagem, e não são avisados do bloqueio.</p>${l.length ? `<ul>${l.map(n => linha({nick: n}, bt('des', n, 'Desbloquear'))).join('')}</ul>` : '<p class="am-m">Você não bloqueou ninguém.</p>'}${AVISO}</div>`; return; }
  if (tela === 'denuncias') { dir.innerHTML = '<div class="am-r"><h3>Denúncias de mensagens privadas</h3><div class="am-dn"><p class="am-m">Carregando…</p></div></div>'; denuncias(); return; }
  dir.innerHTML = D && !D.amigos.length ? '<div class="am-p"><h3>Chame alguém para jogar</h3><p>Procure um treinador pelo nick e envie um pedido. Quando ele aceitar, vocês veem quando o outro está online e trocam mensagens.</p><button class="b ouro" data-t="adicionar">Adicionar amigo</button></div>' : '<div class="am-p"><p>Escolha um amigo na lista para conversar.</p></div>';
}
function contaSai() { const b = dir.querySelector('[data-sair]'), n = marcados.size; if (b) { b.disabled = !n; delete b.dataset.certeza; b.textContent = n ? `Remover ${n} ${n > 1 ? 'amigos' : 'amigo'}` : 'Ninguém marcado'; } }
async function denuncias() {
  const c = dir.querySelector('.am-dn'); try { const l = await rpc('admin_denuncias_amigos'); if (!c.isConnected) return;
    c.innerHTML = l.length ? `<ul>${l.map(x => `<li class="am-de"><span><strong>${esc(x.contra)}</strong>${x.suspensa ? ' (suspensa)' : ''}<small>${x.recado ? 'Recado de pedido' : 'Mensagem privada'}, denunciada ${x.de ? 'por ' + esc(x.de) : 'por uma conta excluída'} em ${new Date(x.q).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'})}</small><blockquote>${esc(x.texto)}</blockquote></span><span class="am-bs"><button class="b off" data-vista="${+x.id}">Já analisei</button></span></li>`).join('')}</ul><p class="am-s">Para suspender uma conta, use a janela Administração. Só as mensagens denunciadas aparecem aqui, por até 90 dias.</p>` : '<p class="am-m">Nenhuma denúncia para analisar.</p>'; }
  catch (e) { if (c.isConnected) c.innerHTML = `<p class="am-m">${esc(erroDe(e))}</p>`; }
}

/* ---------- Conversa ---------- */
function cabeca() { const a = amigo(com), h = dir.querySelector('.am-h'); if (a && h) h.innerHTML = `${avatar(a, 40)}<span><strong>${nome(a)}</strong><small>${dados(a)}</small></span>`; }
function pintaConversa() {
  dir.innerHTML = `<div class="am-c"><header><div class="am-h"></div><div class="am-bs">${window.Ranqueado ? bt('duelo', com, 'PvP amistoso', ' ') : ''}${bt('pf', com, 'Ver perfil')}${bt('blo', com, 'Bloquear')}</div></header><div class="am-ms" tabindex="0" role="log" aria-label="Conversa"></div>${AVISO}<form class="am-f" data-f="msg"><input name="msg" maxlength="300" placeholder="Escreva uma mensagem…" aria-label="Mensagem" autocomplete="off"><button class="b" type="submit">Enviar</button></form></div>`;
  dir.querySelector('[name=msg]').value = rascunho[com] || ''; cabeca(); pintaMsgs(true);
}
function pintaMsgs(fim) {
  const c = dir.querySelector('.am-ms'); if (!c) return; const colado = fim || c.scrollHeight - c.scrollTop - c.clientHeight < 60; let dia = '';
  c.innerHTML = (msgs.length ? msgs.map(m => { const q = new Date(m.q), d = q.toLocaleDateString('pt-BR', {day: '2-digit', month: 'long'}), s = d !== dia ? `<p class="am-dia">${dia = d}</p>` : '';
    return `${s}<div class="am-b ${m.eu ? 'eu' : ''}"><p>${esc(m.t)}</p><small>${q.toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})}${m.eu ? `<i class="${m.id <= lida ? 'li' : ''}" title="${m.id <= lida ? 'Lida' : 'Enviada'}">✓✓</i>` : m.den ? ' · denunciada' : `<button class="am-tx" data-den="${+m.id}">Denunciar</button>`}</small></div>`; }).join('') : `<p class="am-m">${lendo ? 'Carregando…' : 'Nenhuma mensagem ainda.'}</p>`) + '<p class="am-m am-g">As conversas ficam guardadas por 7 dias. Nunca passe senha ou dados pessoais.</p>';
  if (colado) c.scrollTop = c.scrollHeight;
}
async function conversa(inicio) {
  if (lendo && !inicio) return; const quem = com, eu = vez; lendo = true; if (inicio) { msgs = []; lida = 0; pintaMsgs(true); }
  try { const r = await rpc('amigos_conversa', {p_nick: quem, p_desde: inicio ? null : msgs.at(-1)?.id ?? null}); if (eu !== vez || quem !== com || tela !== 'conversa') return;
    const ja = new Set(msgs.map(m => m.id)), novas = r.msgs.filter(m => !ja.has(m.id)), li = r.lida || 0; lendo = false; if (inicio || novas.length || li !== lida) { msgs.push(...novas); lida = li; pintaMsgs(inicio); }
    const a = amigo(quem); if (a?.nl) { a.nl = 0; resumo.novas = D.amigos.reduce((s, x) => s + x.nl, 0); marca(); pintaLista(); } if (inicio) aviso(''); }
  catch (e) { if (quem === com && tela === 'conversa') { lendo = false; if (inicio) { pintaMsgs(); aviso(erroDe(e)); } if (/lista de amigos/.test(e?.message)) ler(); } }
  finally { if (quem === com) lendo = false; }
}
function abreConversa(n) { aba = 'amigos'; tela = 'conversa'; com = n; pintaEsq(); pintaDir(); conversa(true); dir.querySelector('[name=msg]')?.focus(); }

/* ---------- Ações ---------- */
/* ação que não volta atrás com um clique só: o primeiro pergunta, o segundo confirma */
const certeza = (b, t) => { if (b.dataset.certeza) return true; b.dataset.certeza = 1; const era = b.textContent; b.textContent = t; setTimeout(() => { if (b.isConnected && b.dataset.certeza) { delete b.dataset.certeza; b.textContent = era; } }, 4000); return false; };
async function faz(b, f, a, depois) { if (b.disabled) return; b.disabled = true; aviso(''); try { const r = await rpc(f, a); await depois?.(r); } catch (e) { aviso(erroDe(e)); } if (b.isConnected) b.disabled = false; }
function clique(ev) {
  const b = ev.target.closest('button'); if (!b) return; const D_ = b.dataset;
  if ('volta' in D_) { tela = com = ''; pintaLista(); pintaDir(); }
  else if (D_.ab) { aba = D_.ab; pintaEsq(); } else if ('ler' in D_) { erro = ''; pintaLista(); ler(); }
  else if (D_.t) { tela = D_.t; com = ''; if (tela === 'remover') marcados.clear(); if (tela === 'adicionar') { achados = null; termo = ''; } pintaLista(); pintaDir(); dir.querySelector('[name=q]')?.focus(); }
  else if (D_.con) abreConversa(D_.con); else if (D_.ped) { tela = 'pedido'; com = D_.ped; pintaLista(); pintaDir(); }
  else if (D_.pf) window.Social?.perfil?.(D_.pf); else if (D_.duelo) faz(b, 'pvp_desafiar', {p_nick: D_.duelo}, () => { window.Ranqueado.desafiou(); aviso(`Desafio enviado. ${D_.duelo} tem 5 minutos para aceitar.`, true); }); else if (D_.add) adicionar(D_.add); else if (D_.blo) bloquear(D_.blo);
  else if (D_.sim) faz(b, 'amigos_responder', {p_nick: D_.sim, p_aceitar: true}, async () => { tela = ''; await ler(); if (amigo(D_.sim)) abreConversa(D_.sim); });
  else if (D_.nao) faz(b, 'amigos_responder', {p_nick: D_.nao, p_aceitar: false}, () => { tela = ''; return ler(); });
  else if (D_.can) faz(b, 'amigos_cancelar', {p_nick: D_.can}, async () => { for (const x of achados || []) if (x.nick === D_.can) x.sit = ''; await ler(); pintaDir(); });
  else if (D_.des) faz(b, 'bloquear_jogador', {p_nick: D_.des, p_sim: false}, async () => { await ler(); pintaDir(); });
  else if ('velhos' in D_) { for (const a of D.amigos) if (a.visto >= 10080) marcados.add(a.nick); pintaDir(); }
  else if ('sair' in D_) { if (certeza(b, `Confirmar: remover ${marcados.size}`)) faz(b, 'amigos_remover', {p_nicks: [...marcados]}, async n => { marcados.clear(); tela = ''; await ler(); pintaDir(); }); }
  else if ('den' in D_) { if (certeza(b, 'Confirmar denúncia')) faz(b, 'amigos_denunciar', {p_nick: com, p_id: D_.den ? +D_.den : null}, () => { const m = msgs.find(x => x.id === +D_.den); if (m) { m.den = true; pintaMsgs(); } else b.remove(); aviso('Denúncia enviada. A equipe vai analisar. Se quiser, bloqueie o jogador também.', true); }); }
  else if (D_.vista) faz(b, 'admin_denuncia_vista', {p_id: +D_.vista}, denuncias);
}
async function envia(ev) {
  ev.preventDefault(); const f = ev.target, b = f.querySelector('[type=submit]'); if (b.disabled) return;
  if (f.dataset.f === 'busca') { termo = f.q.value.trim(); return faz(b, 'amigos_buscar', {p_texto: termo}, r => { achados = r; pintaDir(); dir.querySelector('[name=q]').focus(); }); }
  const t = f.msg.value.trim(), quem = com; if (!t) return;
  await faz(b, 'amigos_mensagem', {p_nick: quem, p_texto: t}, async () => { delete rascunho[quem]; if (com === quem && f.isConnected) f.msg.value = ''; proximo = Date.now() + 5000; const a = amigo(quem); if (a) a.conv = 0; lendo = false; await conversa(); const c = dir.querySelector('.am-ms'); if (c) c.scrollTop = c.scrollHeight; });
  if (b.isConnected && Date.now() < proximo) { b.disabled = true; setTimeout(() => { b.disabled = false; }, proximo - Date.now()); }   // a mesma espera do banco
}

/* ---------- Caixas que abrem de qualquer lugar: pedido e bloqueio ---------- */
function caixa(titulo, corpo, botao, acao) {
  if (!dentro()) return; const d = document.createElement('dialog'); d.className = 'am-x win'; d.setAttribute('aria-labelledby', 'am-x-t');
  d.innerHTML = `<form><header><h2 id="am-x-t">${titulo}</h2><button class="b off sq" type="button" data-x aria-label="Fechar">✕</button></header>${corpo}<p class="am-av2" role="status"></p><div class="am-bs"><button class="b ouro" type="submit">${botao}</button><button class="b off" type="button" data-x>Cancelar</button></div></form>`;
  const f = d.firstChild, p = f.querySelector('.am-av2'), ok = f.querySelector('[type=submit]'); d.addEventListener('close', () => d.remove());
  d.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; if ('x' in b.dataset) d.close(); else if (b.dataset.pr) { f.recado.value = b.dataset.pr; f.recado.focus(); } });
  f.addEventListener('submit', async ev => { ev.preventDefault(); if (ok.disabled) return; ok.disabled = true; p.textContent = ''; try { const m = await acao(f); f.querySelector('.am-bs').innerHTML = '<button class="b ouro" type="button" data-x>Pronto</button>'; for (const x of f.querySelectorAll('.am-so')) x.remove(); p.className = 'am-av2 bom'; p.textContent = m; f.querySelector('.am-bs .b').focus(); } catch (e) { p.textContent = erroDe(e); ok.disabled = false; } if (aberta) { ler().then(() => { if (aberta && tela !== 'conversa') pintaDir(); }); } else perguntar(); });
  document.body.append(d); d.showModal();
}
function adicionar(nick) {
  nick = String(nick || ''); if (!nick) return;
  caixa(`Adicionar ${esc(nick)}`, `<div class="am-so"><label>Recado, se quiser<textarea name="recado" maxlength="100" rows="2"></textarea></label><div class="am-pr">${PRONTAS.map(t => `<button type="button" data-pr="${t}">${t}</button>`).join('')}</div><p class="am-s">O pedido fica nos Pendentes do outro jogador. Se ele aceitar, vocês veem quando o outro está online e podem trocar mensagens.</p></div>`, 'Enviar pedido', async f => {
    const r = await rpc('amigos_pedir', {p_nick: nick, p_recado: f.recado.value}); for (const x of achados || []) if (x.nick === nick) x.sit = r === 'amigos' ? 'amigo' : 'enviado'; return r === 'amigos' ? `${nick} já tinha pedido também. Agora vocês são amigos!` : 'Pedido enviado.'; });
}
function bloquear(nick) {
  nick = String(nick || ''); if (!nick) return;
  caixa(`Bloquear ${esc(nick)}?`, '<p class="am-so">A amizade e os pedidos entre vocês são desfeitos, e esse jogador não consegue mais mandar mensagem para você. Ele não recebe aviso. Dá para desfazer em Amigos, no botão Bloqueados.</p>', 'Bloquear', async () => { await rpc('bloquear_jogador', {p_nick: nick, p_sim: true}); if (achados) achados = achados.filter(x => x.nick !== nick); return 'Jogador bloqueado.'; });
}

/* ---------- Relógio ---------- */
setInterval(() => { if (!dentro() || document.hidden) return; if (aberta && tela === 'conversa') conversa(); if (aberta && Date.now() - listaEm > 60000) ler(); }, 5000);
setInterval(perguntar, 60000); addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - listaEm > 60000) { listaEm = Date.now(); perguntar(); } });
function troca() { if (dentro()) perguntar(); else { vez++; D = achados = null; msgs = []; resumo = {pedidos: 0, novas: 0}; tela = com = filtro = termo = erro = ''; aba = 'amigos'; admin = false; rascunho = {}; marcados.clear(); for (const d of document.querySelectorAll('.am-x')) d.close(); if (el) { esq.innerHTML = dir.innerHTML = ''; } marca(); } }
addEventListener('conta', troca); addEventListener('DOMContentLoaded', () => { marca(); }); troca();
window.Amigos = {adicionar, bloquear, async abrir(nick) { if (!dentro()) return; location.hash = 'amigos'; if (nick) { if (!D) await ler(); if (amigo(nick) && el) abreConversa(nick); } }};
})();
