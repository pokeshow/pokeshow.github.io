/* Contas do PokeShow: entrar, criar perfil, jogar com o progresso guardado no servidor, baixar os dados e excluir a conta.
   Só liga quando a página traz window.POKESHOW com o banco. A chave usada aqui é a pública; quem protege os dados é o banco. */
(function () {
'use strict';
const CFG = window.POKESHOW, alvo = document.getElementById('conta-botao'); if (!CFG || !CFG.supabaseUrl || !window.supabase || !alvo) return;
const DOC = '2026-12-30.4', CADA = 120000, MAX = 24000, base = location.origin + location.pathname, URLB = CFG.supabaseUrl;
const sb = window.supabase.createClient(URLB, CFG.supabaseChavePublicavel, {auth: {flowType: 'pkce'}});
const motor = ['pvp/motor.js', 'hunt/motor-hunt.js', 'conta/partida.js'].map(f => (document.querySelector(`script[src^="${f}"]`)?.src.split('?v=')[1]) || '').join('-');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), PROV = {discord: 'Discord', google: 'Google'};
let nova = false, renova = 0;             // nova: saiu uma versão mais nova que a desta página
let ses = null, nick = null, cor = '', tela = '', ligado = null, aceite = false, abertos = null, sinc = {t: 0, m: ''}, trocandoSenha = false, situacao = 'carregando', suspensao = '';
const muda = e => { if (e !== situacao) { situacao = e; dispatchEvent(new CustomEvent('conta')); } };

/* ---------- Mensagens de erro em português ---------- */
function traduz(e) {
  const m = String(e?.message || e || ''), t = [[/invalid login credentials/i, 'E-mail ou senha não conferem.'], [/invalid or has expired|otp_expired/i, 'Este link venceu ou já foi usado. Peça outro.'], [/captcha/i, 'A verificação contra robôs não passou. Tente de novo.'], [/email not confirmed/i, 'Falta confirmar o e-mail. Abra o link que enviamos para você.'], [/signups? not allowed|signup.*disabled/i, 'A criação de contas ainda não está aberta.'],
    [/rate limit|too many|security purposes/i, 'Muitas tentativas seguidas. Espere um pouco e tente de novo.'], [/password.*(characters|short|weak|contain)|weak.?password/i, 'Senha fraca. Use pelo menos 10 letras, com números no meio.'], [/different from the old/i, 'A senha nova precisa ser diferente da atual.'], [/check constraint/i, 'O nick aceita de 3 a 16 letras sem acento, números e _.'], [/failed to fetch|network|load failed/i, 'Sem conexão. Tente de novo.'], [/unable to validate email|invalid.*email|email.*invalid/i, 'Esse e-mail não parece válido.']].find(x => x[0].test(m));
  return t ? t[1] : /^[a-zà-úé][^{}<>]{4,140}$/i.test(m) && /[áéíóúãõç]|cadastro|nick|convite|conta/i.test(m) ? m[0].toUpperCase() + m.slice(1) + (/[.!?]$/.test(m) ? '' : '.') : 'Não deu certo agora. Tente de novo em instantes.';
}

/* ---------- Janela ---------- */
const jan = document.createElement('dialog'); jan.className = 'ct-d win'; jan.setAttribute('aria-labelledby', 'ct-t'); document.body.append(jan);
/* só fecha no ✕: selecionar um texto e soltar o mouse fora não pode apagar o que a pessoa digitou */
const escrito = () => [...jan.querySelectorAll('input:not([type=checkbox])')].some(i => i.value);
jan.addEventListener('cancel', e => { if (escrito()) e.preventDefault(); }); jan.addEventListener('keydown', e => { if (e.key === 'Escape' && escrito()) e.preventDefault(); });
function pinta(t, titulo, html) { tela = t; jan.innerHTML = `<div class="ct-c"><header><h2 id="ct-t">${titulo}</h2><button class="b off sq" data-x aria-label="Fechar">✕</button></header><p class="ct-m" id="ct-m" role="status" hidden></p>${html}</div>`; jan.querySelector('[data-x]').onclick = () => jan.close(); if (!jan.open) jan.showModal(); }
function diz(m, bom) { const p = jan.querySelector('#ct-m'); if (!p) return; p.hidden = !m; p.textContent = m || ''; p.classList.toggle('bom', !!bom); if (m) p.scrollIntoView({block: 'nearest'}); }
/* liga um formulário: trava o botão enquanto espera e mostra o erro na janela */
function form(id, f) { const el = jan.querySelector(id); el.onsubmit = async ev => { ev.preventDefault(); const b = el.querySelector('[type=submit]'); if (b.disabled) return; b.disabled = true; diz(''); try { await f(new FormData(el)); } catch (e) { diz(traduz(e)); } b.disabled = false; }; }
const certo = r => { if (r.error) throw r.error; return r.data; };
const campo = (n, rot, tipo, x) => `<label>${rot}<input name="${n}" type="${tipo}" ${x || ''} required></label>`;
const docs = '<a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a> e <a href="termos.html" target="_blank" rel="noopener">Termos de uso</a>';

/* ---------- Verificação contra robôs (Cloudflare Turnstile), só nos formulários com e-mail ---------- */
let ts = null, prova = '';
function robo() {
  const el = jan.querySelector('#ct-ts'); prova = ''; if (!el) return;
  ts ??= new Promise((ok, no) => { const c = document.createElement('script'); c.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; c.onload = () => ok(window.turnstile); c.onerror = () => { ts = null; no(Error()); }; document.head.append(c); });
  ts.then(w => { if (el.isConnected) el.dataset.w = w.render(el, {sitekey: CFG.turnstile, theme: 'dark', language: 'pt-br', size: 'flexible', callback: x => { prova = x; }, 'expired-callback': () => { prova = ''; }}); }).catch(() => { if (el.isConnected) el.textContent = 'A verificação contra robôs não abriu. Se você usa um bloqueador, libere esta página e tente de novo.'; });
}
/* cada prova vale para um pedido só */
function usarProva() { if (!CFG.turnstile) return undefined; if (!prova) throw Error('Espere a verificação contra robôs terminar.'); const x = prova, el = jan.querySelector('#ct-ts'); prova = ''; setTimeout(() => { if (el?.isConnected && el.dataset.w) window.turnstile.reset(el.dataset.w); }, 1500); return x; }

/* ---------- Google na própria página: a pessoa vê o endereço do PokeShow, e não o do banco ---------- */
let gsi = null;
async function google() {
  const el = jan.querySelector('#ct-g'); if (!el) return;
  try {
    const g = await (gsi ??= new Promise((ok, no) => { const c = document.createElement('script'); c.src = 'https://accounts.google.com/gsi/client'; c.onload = () => ok(window.google.accounts.id); c.onerror = () => { gsi = null; no(Error()); }; document.head.append(c); }));
    const nonce = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join(''), hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)))].map(x => x.toString(16).padStart(2, '0')).join('');
    if (!el.isConnected) return;
    g.initialize({client_id: CFG.google, nonce: hash, ux_mode: 'popup', use_fedcm_for_button: true, callback: async x => { diz(''); try { certo(await sb.auth.signInWithIdToken({provider: 'google', token: x.credential, nonce})); jan.close(); } catch (e) { await google(); diz(traduz(e)); } }});
    el.textContent = ''; g.renderButton(el, {type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', logo_alignment: 'center', locale: 'pt-BR', width: Math.min(400, Math.floor(el.clientWidth) || 300)});
  } catch (e) { if (el.isConnected) { el.outerHTML = '<button class="b ct-p google" data-p="google">Continuar com Google</button>'; ligaP(); } }   // bloqueador ou rede: segue pelo caminho antigo
}
const ligaP = () => jan.querySelectorAll('[data-p]').forEach(b => b.onclick = async () => { b.disabled = true; try { certo(await sb.auth.signInWithOAuth({provider: b.dataset.p, options: {redirectTo: base}})); } catch (e) { diz(traduz(e)); b.disabled = false; } });

async function entrar(modo) {
  modo = modo || 'entrar'; pinta('entrar', 'Entrar no PokeShow', '<p>Carregando…</p>');
  if (!abertos) try { const r = await fetch(URLB + '/auth/v1/settings', {headers: {apikey: CFG.supabaseChavePublicavel}}); abertos = await r.json(); } catch (e) { return pinta('entrar', 'Entrar no PokeShow', '<p>Sem conexão com o servidor. Tente de novo em instantes.</p>'); }
  const p = Object.keys(PROV).filter(k => abertos.external?.[k]), mail = abertos.external?.email, fechado = abertos.disable_signup, T = {entrar: 'Entrar', criar: 'Criar conta', senha: 'Receber link'}[modo];
  pinta('entrar', modo === 'criar' ? 'Criar conta no PokeShow' : modo === 'senha' ? 'Trocar a senha' : 'Entrar no PokeShow',
    `${modo === 'senha' ? '<p>Digite seu e-mail. Enviamos um link para escolher uma senha nova.</p>' : p.map(k => k === 'google' && CFG.google ? '<div id="ct-g">Abrindo o botão do Google…</div>' : `<button class="b ct-p ${k}" data-p="${k}">Continuar com ${PROV[k]}</button>`).join('') + (p.length && mail ? '<p class="ct-ou">ou com e-mail</p>' : '')}
    ${mail ? `<form id="ct-f">${campo('email', 'E-mail', 'email', 'autocomplete="email" maxlength="200"')}${modo === 'senha' ? '' : campo('senha', 'Senha', 'password', modo === 'criar' ? 'autocomplete="new-password" minlength="10" maxlength="72" aria-describedby="ct-h"' : 'autocomplete="current-password" maxlength="72"')}${modo === 'criar' ? '<small id="ct-h">Pelo menos 10 letras. Use uma senha que você não usa em outro site.</small>' : ''}${CFG.turnstile ? '<div id="ct-ts"></div>' : ''}<button class="b ouro" type="submit">${T}</button></form>
    <div class="ct-l">${modo === 'entrar' ? '<button data-m="criar">Criar conta</button><button data-m="senha">Esqueci a senha</button>' : '<button data-m="entrar">Já tenho conta</button>'}</div>` : ''}
    ${fechado ? '<p class="ct-n">A criação de contas novas ainda não está aberta. Quem já tem conta entra normalmente.</p>' : ''}
    <p class="ct-n">Para criar a conta é preciso ter 18 anos ou mais. Guardamos seu e-mail e o progresso do jogo: ${docs}. Com Discord ou Google, o PokeShow não recebe a sua senha.</p>`);
  jan.querySelectorAll('[data-m]').forEach(b => b.onclick = () => entrar(b.dataset.m));
  ligaP(); google();
  if (mail) robo();
  if (mail) form('#ct-f', async d => { const captchaToken = usarProva(), email = d.get('email').trim(), password = d.get('senha');
    if (modo === 'entrar') { certo(await sb.auth.signInWithPassword({email, password, options: {captchaToken}})); jan.close(); }
    else if (modo === 'criar') { certo(await sb.auth.signUp({email, password, options: {emailRedirectTo: base, captchaToken}})); jan.querySelector('#ct-f').reset(); diz('Enviamos um link para o seu e-mail. Abra o link neste mesmo navegador para confirmar a conta. Veja também a caixa de spam. Se não chegar, talvez você já tenha conta: tente Entrar ou Esqueci a senha.', true); }
    else { certo(await sb.auth.resetPasswordForEmail(email, {redirectTo: base, captchaToken})); diz('Se houver uma conta com esse e-mail, o link chega em instantes. Abra neste mesmo navegador.', true); } });
}
function senhaNova() {
  pinta('senha', 'Escolha a senha nova', `<form id="ct-f">${campo('senha', 'Senha nova', 'password', 'autocomplete="new-password" minlength="10" maxlength="72"')}<small>Pelo menos 10 letras.</small><button class="b ouro" type="submit">Salvar senha</button></form>`);
  form('#ct-f', async d => { certo(await sb.auth.updateUser({password: d.get('senha')})); trocandoSenha = false; certo(await sb.auth.signOut({scope: 'others'})); diz('Senha trocada. Os outros aparelhos foram desconectados.', true); if (!nick) await comConta(); });
}
function criarPerfil() {
  pinta('perfil', 'Falta só o seu perfil', `<form id="ct-f">${campo('nick', 'Nick no jogo', 'text', 'pattern="[A-Za-z0-9_]{3,16}" maxlength="16" autocomplete="nickname" title="De 3 a 16 letras sem acento, números ou _"')}<small>De 3 a 16 letras sem acento, números ou _. Não use seu nome completo. <b>Escolha com calma: depois de criado, o nick não pode ser trocado.</b></small>
    ${campo('nascimento', 'Data de nascimento', 'date', `min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}" autocomplete="bday"`)}<small>Serve só para conferir a idade. Não guardamos a data.</small>
    <label class="ct-k"><input type="checkbox" name="priv" required><span>Li a <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a></span></label><label class="ct-k"><input type="checkbox" name="termos" required><span>Aceito os <a href="termos.html" target="_blank" rel="noopener">Termos de uso</a></span></label>
    <button class="b ouro" type="submit">Criar perfil e jogar</button></form><div class="ct-l"><button data-sair>Sair desta conta</button></div><p class="ct-n">Sem perfil, este login é apagado em cerca de um dia.</p>`);
  jan.querySelector('[data-sair]').onclick = sair;
  let visto = '';   // o primeiro clique mostra o nick; o segundo confirma
  const ok = jan.querySelector('#ct-f [type=submit]'), rotulo = ok.textContent; jan.querySelector('[name=nick]').oninput = () => { visto = ''; ok.textContent = rotulo; diz(''); };
  form('#ct-f', async d => { const n = d.get('nick').trim(); if (visto !== n) { visto = n; ok.textContent = `Confirmar o nick ${n}`; diz(`Seu nick será ${n}. Ele não pode ser trocado depois. Se estiver certo, clique em confirmar.`); return; }
    certo(await sb.rpc('criar_perfil', {p_nick: n, p_nascimento: d.get('nascimento'), p_privacidade: DOC, p_termos: DOC})); jan.close(); await comConta(); });
}
const EXCLUI = `<details><summary>Excluir minha conta</summary><p>Apaga na hora o login, os pokémons, os itens e o ouro. Não tem volta. Por segurança, é preciso ter entrado na conta há menos de 15 minutos.</p><form id="ct-e">${campo('c', 'Digite EXCLUIR para confirmar', 'text', 'autocomplete="off" pattern="EXCLUIR"')}<button class="b off" type="submit">Excluir para sempre</button></form></details>`;
/* botões que toda conta tem: baixar os dados, sair e excluir */
function direitos() {
  jan.querySelector('[data-sair]').onclick = sair;
  jan.querySelector('[data-baixa]').onclick = async ev => { const b = ev.currentTarget; b.disabled = true; diz(''); try { await enviar(); const d = certo(await sb.rpc('exportar_meus_dados')), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], {type: 'application/json'})); a.download = 'meus-dados-pokeshow.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } catch (e) { diz(traduz(e)); } b.disabled = false; };
  form('#ct-e', async () => { certo(await sb.rpc('excluir_minha_conta')); desligar(); pinta('fim', 'Conta excluída', '<p>Seu login e todo o progresso foram apagados.</p>'); await sb.auth.signOut({scope: 'local'}); });
}
/* nick pronto para a tela. A cor vem sempre do banco, de uma lista fechada: só a conta de administração tem uma */
const CORES = ['ouro', 'vermelho', 'laranja', 'verde', 'azul', 'roxo', 'rosa', 'arcoiris'], nickCor = (n, c) => CORES.includes(c) ? `<span class="nk nk-${c}">${esc(n)}</span>` : esc(n);
function minha() {
  pinta('minha', nickCor(nick, cor) + (ligado?.J?.vip ? ' <i class="vip-selo g">VIP</i>' : ''), `<p id="ct-s">${esc(estado())}</p><p class="ct-n">${esc(ses?.user?.email || '')}</p>
    <div class="ct-b"><button class="b" data-perfil>Ver meu perfil</button><button class="b" data-baixa>Baixar meus dados</button><button class="b" data-rk hidden>Sair do ranking</button><button class="b off" data-sair>Sair</button></div>
    ${EXCLUI}<p class="ct-n">${docs}</p>`);
  direitos(); jan.querySelector('[data-perfil]').onclick = () => { jan.close(); window.Social?.meuPerfil?.(); };
  /* a pessoa escolhe se aparece no ranking; sem essa informação no banco, o botão nem aparece */
  const rk = jan.querySelector('[data-rk]'); sb.from('perfis').select('fora_do_ranking').maybeSingle().then(({data, error}) => {
    if (error || !data) return; let fora = !!data.fora_do_ranking; const mostrar = () => { rk.textContent = fora ? 'Aparecer no ranking' : 'Sair do ranking'; rk.hidden = false; }; mostrar();
    rk.onclick = async () => { rk.disabled = true; diz(''); try { certo(await sb.rpc('aparecer_no_ranking', {p_aparecer: fora})); fora = !fora; mostrar(); diz(fora ? 'Pronto. Os outros jogadores não veem mais você no ranking.' : 'Pronto. Você volta ao ranking em até 5 minutos.', true); } catch (e) { diz(traduz(e)); } rk.disabled = false; };
  });
}
/* texto novo: quem já tinha conta aceita antes de continuar; quem não quer pode levar os dados ou excluir a conta */
function aceitar() {
  pinta('aceite', 'Atualizamos nossos documentos', `<p>Para continuar jogando, leia e aceite a versão nova. O seu progresso está guardado.</p><form id="ct-f"><label class="ct-k"><input type="checkbox" name="priv" required><span>Li a <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a></span></label><label class="ct-k"><input type="checkbox" name="termos" required><span>Aceito os <a href="termos.html" target="_blank" rel="noopener">Termos de uso</a></span></label><button class="b ouro" type="submit">Aceitar e continuar</button></form>
    <p class="ct-n">Não concorda? Você pode sair, baixar seus dados ou excluir a conta.</p><div class="ct-b"><button class="b" data-baixa>Baixar meus dados</button><button class="b off" data-sair>Sair</button></div>
    ${EXCLUI}`);
  direitos(); form('#ct-f', async () => { certo(await sb.rpc('aceitar_documentos', {p_privacidade: DOC, p_termos: DOC})); jan.close(); await comConta(); });
}
/* conta suspensa pela equipe: o servidor do jogo recusa tudo; a pessoa ainda pode baixar os dados, sair ou excluir a conta */
function suspensa(m) {
  desligar(); suspensao = m; botao(); pinta('suspensa', 'Conta suspensa', `<p>${esc(m)}</p><p class="ct-n">O seu progresso continua guardado.</p><div class="ct-b"><button class="b" data-baixa>Baixar meus dados</button><button class="b off" data-sair>Sair</button></div>${EXCLUI}`); direitos();
}
async function sair() { try { await enviar(true); } catch (e) { /* sai mesmo sem conexão */ } desligar(); jan.close(); await sb.auth.signOut({scope: 'local'}); }

/* ---------- Jogo guardado no servidor ---------- */
class Recusa extends Error { constructor(r) { super(r.erro || ''); this.cod = r.cod; } }
async function chamar(corpo, fim) {
  const r = await fetch(URLB + '/functions/v1/jogo', {method: 'POST', keepalive: !!fim, headers: {'Content-Type': 'application/json', apikey: CFG.supabaseChavePublicavel, Authorization: 'Bearer ' + (ses?.access_token || '')}, body: JSON.stringify({motor, dados: CFG.dados, ...corpo})});
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Recusa({cod: j.cod || 'http' + r.status, erro: j.erro}); return j;
}
/* o Safari pergunta antes de fechar a aba; quando é a própria página que se recarrega, não */
const recarregar = () => { dispatchEvent(new Event('vai-recarregar')); location.reload(); };
const estado = () => !ligado ? 'Seu progresso fica guardado na conta.' : ligado.parou ? ligado.parou : sinc.m || (sinc.t ? `Progresso guardado às ${new Date(sinc.t).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})}.` : 'Seu progresso fica guardado na conta.');
function mostra(m) { sinc.m = m || ''; const s = jan.querySelector('#ct-s'); if (s && tela === 'minha') s.textContent = estado(); alvo.firstChild?.classList.toggle('ct-ruim', !!m); }
/* Ao recarregar, a página nova pode abrir a conta antes de o último envio da antiga chegar. Por isso a antiga deixa anotado, só nesta aba, o que faltava, e a nova manda primeiro. Se já tinha chegado, a versão não bate e o servidor ignora. */
const FALTA = 'ps-conta-falta';
function leva(pend, i) { let n = i, t = 0; while (n < pend.length && n - i < 60 && t + pend[n].ticks <= MAX) t += pend[n++].ticks; return pend.slice(i, n); }
function anotar() {
  const L = ligado; if (!L || !L.J || L.parou || L.espera) return; const indo = L.ocupado ? L.indo : 0, levas = indo ? [L.pend.slice(0, indo)] : []; if (L.J.gravados || L.pend.length <= indo) L.pend.push(L.J.fechar());
  for (let i = indo, l; (l = leva(L.pend, i)).length; i += l.length) levas.push(l);
  try { sessionStorage.setItem(FALTA, JSON.stringify({conta: ses?.user?.id, aba: L.aba, versao: L.versao, motor, dados: CFG.dados, levas})); } catch (e) { /* sem espaço: vale o envio de saída */ }
}
async function entregar() {
  let g = null; try { g = JSON.parse(sessionStorage.getItem(FALTA)); } catch (e) { /* nada anotado */ }
  if (g && g.conta === ses?.user?.id) for (const [i, trechos] of g.levas.entries()) try { if ((await chamar({op: 'jogar', versao: g.versao + i, aba: g.aba, trechos, ...(g.motor && {motor: g.motor, dados: g.dados})})).divergiu) break; } catch (e) { if (!(e instanceof Recusa)) throw e; if (e.cod !== 'desatualizado') break; }
  try { sessionStorage.removeItem(FALTA); } catch (e) { /* sem armazenamento */ }
}
/* gold enviado pela equipe: quem mostra o aviso é o equipe.js */
const chegou = v => { if (v > 0) dispatchEvent(new CustomEvent('gold-recebido', {detail: v})); };
/* a hunt seguiu por até 5 minutos sem conexão: mostra o que rendeu. No meio do jogo, ou por menos de 1 minuto, não precisa de aviso */
let recado = null;
function enquanto(a) {
  recado?.remove(); recado = null; if (a?.mistica) { recado = document.createElement('div'); recado.className = 'ct-au'; recado.setAttribute('role', 'status'); recado.hidden = true; recado.innerHTML = '<h2>A Arena Mística acabou</h2><p>Você ficou mais de 10 minutos sem conexão durante a luta. O Mystic Ticket não volta, mas ninguém perdeu XP.</p><button class="b ouro">Continuar jogando</button>'; recado.querySelector('button').onclick = () => { recado.remove(); recado = null; }; document.body.append(recado); return; }
  if (!a || a.ms < 60000) return; const n = v => Math.round(v).toLocaleString('pt-BR'), min = Math.round(a.ms / 60000);
  recado = document.createElement('div'); recado.className = 'ct-au'; recado.setAttribute('role', 'status'); recado.hidden = true;
  recado.innerHTML = `<h2>A sua hunt continuou sem você</h2><p>O seu pokémon caçou por ${min} ${min > 1 ? 'minutos' : 'minuto'} desde o último progresso guardado. Tudo já está na sua conta.</p><dl>${[['Derrotados', a.abates], ['XP de treinador', a.xp], ['Ouro', a.ouro], ['Capturas', a.caps]].map(([k, v]) => `<div><dt>${k}</dt><dd>${n(v)}</dd></div>`).join('')}</dl>${a.shinies.length ? `<p class="y">${a.shinies.map(x => '✨ Shiny ' + esc(x)).join('<br>')}</p>` : ''}<button class="b ouro">Continuar jogando</button>`;
  recado.querySelector('button').onclick = () => { recado.remove(); recado = null; }; document.body.append(recado);
}
setInterval(() => { if (recado) recado.hidden = !!document.querySelector('dialog[open], .to:popover-open, .eq-g:not([hidden])'); }, 400);   // espera o tour, as novidades e o aviso de gold
async function carregar() {
  await entregar();
  const primeira = !ligado, L = {versao: 0, aba: '', J: null, S: null, cena: null, pend: [], ocupado: null, ultimo: Date.now(), parou: ''}, poe = r => { L.S = r.S; L.cena = r.cena; L.recursos = r.recursos || null; L.versao = r.versao || 0; L.aba = r.aba || ''; L.J = null; L.pend = []; L.ultimo = Date.now(); chegou((r.presentes || []).reduce((a, x) => a + x.valor, 0)); };
  const r = await chamar({op: 'carregar'}); poe(r); if (primeira) enquanto(r.ausente); ligado = L; mostra(''); if (tela === 'abrindo' && jan.open) jan.close();
  window.Hunt.usar({
    get recursos() { return L.recursos; },
    carregar() { if (L.J) { L.pend.push(L.J.fechar()); L.cena = L.J.cena(); L.S = L.J.S; L.J = null; } return L.S; },
    guardar() { if (Date.now() - L.ultimo > CADA) queueMicrotask(() => { if (ligado === L) enviar(); }); },   // nunca no meio de um tique: a hunt chama isto de dentro da luta (captura com a aba escondida), e o trecho cortado ali não bateria com o do servidor
    criar(cat, S, emit) { L.J = new window.Partida(cat, S, o => { emit?.(o); if (o.k === 'bola' && o.ok || o.k === 'misticaFim' && o.p) pressa(); if (o.k === 'misticaPede') setTimeout(pedirSorteio, 0); }, L.cena); emPartes(L); setTimeout(pedirSorteio, 0); return L.J; },
    async novo(cat, n) { poe(await chamar({op: 'novo', n})); return L.S; }
  });
}
/* venda de milhares de uma vez: o servidor recusa trecho com mais de 5.000 ações, então a cada 1.000 vendas começa outro. Só a tela vende, nunca o meio de um tique; e o campo fica escondido, para não entrar na foto da luta */
function emPartes(L) { let q = 0; const vende = L.J.vender; Object.defineProperty(L.J, 'vender', {configurable: true, value(id) { if (++q % 1000 === 0) L.pend.push(this.fechar()); return vende.call(this, id); }}); }
function parar(m) { if (!ligado) return; ligado.parou = m; if (ligado.J) ligado.J.andar = () => {}; mostra(m); pinta('parou', 'Jogo pausado', `<p>${esc(m)}</p><button class="b ouro" id="ct-aq">Jogar aqui</button>`); jan.querySelector('#ct-aq').onclick = recarregar; }
/* ---------- Saiu versão nova: a hunt nunca para ----------
   O servidor continua aceitando esta página por alguns dias, com o motor dela, e avisa em "velha". A janela só informa; o jogo segue atrás. */
const temNova = async () => { try { const meu = document.querySelector('script[src^="ambiente.js"]')?.src.split('?v=')[1], h = await (await fetch(base, {cache: 'no-store'})).text(), v = h.match(/src="ambiente\.js\?v=(\w+)"/)?.[1]; return !!meu && !!v && v !== meu; } catch (e) { return false; } };
function avisarNova(prazo) {              // prazo: o servidor já tem outro motor, e esta página vai se atualizar sozinha
  if (nova) return; nova = true; botao();
  const abre = () => { if (document.querySelector('dialog[open]')) { setTimeout(abre, 3000); return; }   // espera a pessoa terminar o que está fazendo
    pinta('nova', 'Tem versão nova do PokeShow', '<p>A sua hunt continua rodando aqui atrás, e o progresso continua sendo guardado.</p><p>Atualize quando quiser: a caçada segue de onde estiver. ' + (prazo ? 'Se você estiver longe, pode deixar assim, porque o jogo se atualiza sozinho mais tarde.' : 'Se preferir, pode deixar para depois.') + '</p><div class="ct-b"><button class="b ouro" id="ct-aq">Atualizar agora</button><button class="b" id="ct-dp">Continuar jogando</button></div>');
    jan.querySelector('#ct-aq').focus(); jan.querySelector('#ct-dp').onclick = () => jan.close(); jan.querySelector('#ct-aq').onclick = ev => { ev.currentTarget.disabled = true; diz('Guardando a caçada e atualizando…', true); atualizar(); }; };
  abre();
}
/* mudança só de tela não passa pelo servidor do jogo: a página pergunta de tempos em tempos, pelo ambiente.js, que é pequeno. Um minuto depois confere na página inteira, porque logo após publicar o site pode responder com a versão anterior */
const outra = async () => { try { const v = (await (await fetch(new URL('ambiente.js', base), {cache: 'no-store'})).text()).match(/"versao": "(\w+)"/)?.[1]; return !!v && !!CFG.versao && v !== CFG.versao; } catch (e) { return false; } };
setInterval(async () => { if (nova || !ligado || !await outra()) return; setTimeout(async () => { if (!nova && ligado && await outra() && await temNova()) avisarNova(); }, 60000); }, 300000);
/* guarda o que falta e abre a versão nova */
async function atualizar() { if (!await temNova()) { setTimeout(atualizar, 30000); return; } await Promise.race([enviar(), new Promise(f => setTimeout(f, 6000))]); recarregar(); }
/* o servidor não aceita mais esta página: troca sozinha assim que a versão nova estiver no ar */
async function renovar() {
  if (ligado) { ligado.espera = true; mostra('Atualizando o jogo…'); } if (renova) return; renova = 1; let t = 0; const K = 'ps-conta-recarga';
  try { t = +sessionStorage.getItem(K) || 0; } catch (e) { /* sem armazenamento */ }
  if (Date.now() - t > 30000 && await temNova()) { try { sessionStorage.setItem(K, Date.now()); } catch (e) { /* sem armazenamento */ } recarregar(); return; }
  setTimeout(() => { renova = 0; if (!ligado) { if (ses) comConta(); } else carregar().catch(e => e.cod === 'suspensa' ? suspensa(e.message) : renovar()); }, 30000);
}
/* capturou: guarda na hora, para o código único chegar em seguida. Capturas coladas vão juntas, com 5 segundos entre um envio e outro. Sem internet, vale o envio de sempre */
let apressado = 0, ultimaPressa = 0;
function pressa() {
  if (apressado) return;
  apressado = setTimeout(async () => { apressado = 0; ultimaPressa = Date.now(); const L = ligado; if (!L) return; await L.ocupado; if (ligado === L) enviar(); }, Math.max(100, ultimaPressa + 5000 - Date.now()));
}
/* Arena Mística: o pedido (ticket usado ou bola jogada) vai na hora, e o servidor responde com o número do sorteio. Sem resposta, tenta de novo até ela chegar. Se a página foi recarregada no meio, o número já veio com o progresso */
async function pedirSorteio() {
  const L = ligado, J = L?.J; if (!J?.esperaSorteio || L.parou) return; if (Number.isInteger(J.mistica.sorte)) { J.revelarMistica(J.mistica.sorte); L.ultimo = 0; return; }
  await L.ocupado; if (ligado === L && L.J?.esperaSorteio) await enviar();
}
setInterval(pedirSorteio, 4000);
/* manda ao servidor o que foi jogado; um pedido por vez */
function enviar(fim) {
  const L = ligado; if (!L || !L.J || L.parou || L.espera) return Promise.resolve(); if (L.ocupado) return L.ocupado;
  L.ultimo = Date.now(); if (L.J.gravados || !L.pend.length) L.pend.push(L.J.fechar());
  const vai = leva(L.pend, 0), n = L.indo = vai.length;
  return L.ocupado = chamar({op: 'jogar', versao: L.versao, aba: L.aba, trechos: vai, ...(fim && {fim: true})}, fim).then(async r => {
    L.versao = r.versao; if (r.codigos) { const s = L.J ? L.J.S : L.S; if (s) for (const p of [...s.time, ...s.depot]) if (r.codigos[p.id]) p.cod = r.codigos[p.id]; } if (r.bonus) { if (L.J) L.J.porBonus(r.bonus); else if (L.cena) L.cena.bonus = r.bonus; } if (L.J && r.presentes?.length) { L.J.presentes = r.presentes; chegou(r.presentes.map(x => L.J.receber(x.id)).reduce((a, v) => a + v, 0)); L.ultimo = 0; } L.pend.splice(0, n); if (Number.isInteger(r.sorte) && L.J?.esperaSorteio) { L.J.revelarMistica(r.sorte); L.ultimo = 0; } sinc.t = Date.now(); mostra(''); if (r.divergiu && ligado === L) await carregar(); else if (L.pend.length) L.ultimo = 0;
    if (r.velha && ligado === L) { avisarNova(true); if (r.velha.resta < 600000 && !L.pend.length) atualizar(); }   // no fim do prazo troca sozinha, logo depois de guardar
  }).catch(async e => {
    if (ligado !== L) return; if (e.cod === 'suspensa') suspensa(e.message); else if (e.cod === 'outra_aba') parar('Sua conta foi aberta em outra aba ou aparelho.'); else if (e.cod === 'pagina_velha') renovar();
    else if (['desatualizado', 'invalido', 'tempo'].includes(e.cod)) await carregar().catch(x => x.cod === 'suspensa' ? suspensa(x.message) : x.cod === 'pagina_velha' ? renovar() : mostra('Sem conexão. Vamos tentar de novo.')); else if (e.cod === 'http401' || e.cod === 'login') { mostra('Entre de novo para guardar o progresso.'); sb.auth.getSession(); } else mostra('Sem conexão. O progresso será guardado quando ela voltar.');
  }).finally(() => { L.ocupado = null; });
}
function desligar() { enquanto(null); if (ligado) { ligado = null; window.Hunt?.usar?.(null); } nick = null; cor = ''; suspensao = ''; sinc = {t: 0, m: ''}; botao(); muda('fora'); }
addEventListener('pagehide', () => { anotar(); enviar(true); }); addEventListener('visibilitychange', () => { if (document.hidden) enviar(true); }); addEventListener('online', () => enviar());

/* ---------- Começo ---------- */
function botao() { alvo.innerHTML = '<button class="b off ct-e"></button>'; const b = alvo.firstChild; b.textContent = nick || (ses ? suspensao ? 'Conta suspensa' : aceite ? 'Aceitar os termos' : 'Terminar cadastro' : 'Entrar'); if (nick && cor) b.innerHTML = nickCor(nick, cor); b.onclick = () => nick ? minha() : ses ? comConta() : entrar();
  if (nova && nick) { const n = document.createElement('button'); n.className = 'b ct-e ct-nova'; n.textContent = 'Atualizar o jogo'; n.onclick = () => { n.disabled = true; atualizar(); }; alvo.append(n); } }
let andando = null;
function comConta() { return andando ??= (async () => {
  const d = certo(await sb.from('perfis').select('nick').maybeSingle()); aceite = false; if (!d) { nick = null; botao(); muda('perfil'); return criarPerfil(); }
  const ok = certo(await sb.from('consentimentos').select('documento').eq('versao', DOC)).map(x => x.documento); if (!ok.includes('privacidade') || !ok.includes('termos')) { nick = null; aceite = true; botao(); muda('perfil'); return aceitar(); }
  nick = d.nick; botao(); if (window.Hunt?.usar && window.Partida && !ligado) await carregar(); if (ses) muda('dentro');
})().catch(e => { muda('fora'); nick = null; botao(); if (e.cod === 'suspensa') suspensa(e.message); else if (e.cod === 'pagina_velha') { pinta('abrindo', 'Atualizando o jogo', '<p>A versão nova do PokeShow está entrando no ar. O jogo abre sozinho em instantes, e o seu progresso está guardado.</p>'); renovar(); } else { pinta('erro', 'Não consegui abrir a sua conta', `<p>${esc(traduz(e))}</p><button class="b ouro" id="ct-r">Tentar de novo</button>`); jan.querySelector('#ct-r').onclick = () => { jan.close(); comConta(); }; } }).finally(() => { andando = null; }); }
if (/^#convite-/.test(location.hash)) history.replaceState(null, '', location.pathname + '#inicio');   // links antigos de convite
const busca = new URLSearchParams(location.search), volta = busca.get('error_description'); if (volta) { history.replaceState(null, '', location.pathname + '#inicio'); entrar().then(() => diz(traduz(volta))); }
botao();
sb.auth.onAuthStateChange((ev, s) => { const antes = ses?.user?.id; ses = s; if (ev === 'PASSWORD_RECOVERY') { trocandoSenha = true; setTimeout(senhaNova, 0); return; }
  setTimeout(() => { if (!s) { if (antes) desligar(); else { botao(); muda('fora'); if (ev === 'INITIAL_SESSION' && busca.get('code')) { history.replaceState(null, '', location.pathname + '#inicio'); entrar().then(() => diz('Este link foi aberto em outro navegador ou aparelho. Se era para confirmar o e-mail, já deu certo: é só entrar. Se era para trocar a senha, peça outro em “Esqueci a senha”.', true)); } } } else if (s.user.id !== antes && !trocandoSenha) comConta(); }, 0); });   // o Supabase pede para não chamar o banco dentro deste aviso
setTimeout(() => { if (situacao === 'carregando') muda('fora'); }, 12000);   // servidor sem resposta: a página não fica presa
window.Conta = {get ligado() { return ligado; }, get estado() { return situacao; }, get nick() { return nick; }, get cor() { return cor; }, nickCor,
  /* a conta de administração mudou o nick ou a cor. O que este navegador lembra de cada nick (tour e novidades vistos) vai junto */
  visual(n, c) { if (!nick) return; if (n && n !== nick) { try { for (const k of ['ps-tour:', 'ps-novidades:']) { const v = localStorage.getItem(k + nick.toLowerCase()); if (v !== null) localStorage.setItem(k + n.toLowerCase(), v); } } catch (e) { /* sem armazenamento */ } nick = n; } cor = c || ''; botao(); }, entrar: m => nick ? minha() : ses ? comConta() : entrar(m), enviar, async acertar() { await enviar(); if (ligado && !ligado.parou && !ligado.espera && !ligado.pend.length) await carregar().catch(() => {}); }, rpc: async (n, a) => certo(await sb.rpc(n, a)), traduz, duelo: partida => chamar({op: 'pvp', partida}), julgar: partida => chamar({op: 'vivo', partida})};   // duelo: pede ao servidor o resultado de uma luta sorteada (pvp/ranqueado.js)
})();
