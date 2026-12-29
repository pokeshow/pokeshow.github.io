/* Bônus do servidor inteiro: a faixa que todos veem na hunt e a janela Administração (#admin).
   Mostrar ou esconder a janela não protege nada: cada comando é conferido no banco, pela conta logada. */
(function () {
'use strict';
const TIPOS = {
  xp: {nome: 'XP', longo: 'Bônus de XP', diz: 'Treinador e pokémons ganham mais XP por derrotado.', cor: '#56b6ff', i: '<path d="M12 3 20 11h-5v9H9v-9H4z"/>'},
  captura: {nome: 'Captura', longo: 'Bônus de captura', diz: 'Aumenta a chance de cada pokébola. O teto do jogo, 10% por bola, continua valendo.', cor: '#ff8a7a', i: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h5M15.500 12h5"/><circle cx="12" cy="12" r="3"/>'},
  shiny: {nome: 'Shiny Lure', longo: 'Shiny Lure', diz: 'Aumenta a chance de vir shiny em cada pokébola. Sem bônus, é 1 em 24.000.', cor: '#ffd84a', i: '<path d="M12 2.500 14.500 9.500 21.500 12l-7 2.500L12 21.500l-2.500-7L2.500 12l7-2.500z"/>'}
};
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = v => Number(v).toLocaleString('pt-BR');
const ico = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${TIPOS[t].i}</svg>`;
const dura = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), d = s / 86400 | 0, h = s % 86400 / 3600 | 0, m = s % 3600 / 60 | 0; const e = (a, b, u) => a + (b ? ` ${b} ${u}` : ''); return d ? e(d + ' d', h, 'h') : h ? e(h + ' h', m, 'min') : m >= 10 ? `${m} min` : `${m}:${String(s % 60).padStart(2, '0')}`; };
const hora = ms => new Date(ms).toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});
document.head.appendChild(document.createElement('style')).textContent = `
.eq-f{position:absolute;left:10px;top:92px;display:grid;gap:5px;justify-items:start;pointer-events:none;z-index:1}.eq-f:empty{display:none}
.eq-f span{display:flex;align-items:center;gap:6px;background:#1a1018d9;border:1px solid var(--c);border-radius:9px;padding:4px 10px 4px 7px;font-size:13px;line-height:1.3;font-variant-numeric:tabular-nums}.eq-f svg,.eq-b svg{width:17px;height:17px;fill:none;stroke:var(--c);stroke-width:2;stroke-linejoin:round;stroke-linecap:round;flex:none}.eq-f b{color:var(--c);font-weight:600}.eq-f em{font-style:normal;color:#e6cfd0}.eq-f .vem{opacity:.8;border-style:dashed}
.eq{display:grid;gap:22px;padding:18px;max-width:1000px;margin:0 auto}.eq h3{font-size:18px;line-height:1.3}.eq p{color:var(--dim);font-size:14px}.eq section{display:grid;gap:12px}
.eq-l{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(265px,1fr))}.eq-b,.eq-s{background:#0000002e;border-radius:11px;padding:14px;display:grid;gap:10px;align-content:start}.eq-b h4{margin:0;display:flex;width:auto;justify-content:flex-start;gap:8px;align-items:center;font-size:16px;font-weight:600}.eq .eq-b h4 svg{width:22px;height:22px;margin:0}
.eq label{display:grid;gap:4px;font-size:13px;color:var(--dim)}.eq input,.eq select{height:42px;width:100%;background:var(--well);border:2px solid #59343f;border-radius:8px;padding:0 11px;font-size:15px;color:var(--ink)}.eq :is(input,select):focus{border-color:var(--pink);outline:0}
.eq .ouro{background:linear-gradient(#ffd877,#d9962a);color:#2a1520;border-color:#ffe9b0;font-weight:700}.eq form{display:grid;gap:10px}.eq-d{display:grid;gap:8px;grid-template-columns:1fr 1fr 1.2fr}.eq .liga{color:var(--ink);background:#1f4a35;border-radius:8px;padding:9px 11px}.eq .liga small{display:block;font-size:13px;color:#c9e8d6}
.eq-m{border-radius:8px;padding:10px 12px;background:#5b1f2a;color:var(--ink)!important}.eq-m.bom{background:#1f4a35}.eq-n{display:grid;gap:10px;grid-template-columns:200px minmax(0,1fr) auto;align-items:end}.eq-s{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;padding:10px 14px}.eq-s div{flex:1 1 240px;overflow-wrap:anywhere}.eq-s small{display:block;color:var(--dim);font-size:13px}.eq .b:disabled{opacity:.55;cursor:wait}
@media(max-width:700px){.eq-n{grid-template-columns:1fr}}`;

/* ---------- Faixa na hunt, para todos. Lê o que o servidor mandou e o relógio do jogo da própria conta ---------- */
function faixa() {
  const pal = document.querySelector('.hu-pal'), J = window.Conta?.ligado?.J; if (!pal) return;
  let f = pal.querySelector('.eq-f'); if (!f) { f = document.createElement('div'); f.className = 'eq-f'; pal.append(f); }
  const t = J?.relogio || 0, l = J && J.S?.hunt !== undefined ? Object.keys(TIPOS).map(k => (J.bonus || []).filter(b => b.tipo === k && b.fim > t).sort((a, b) => a.ini - b.ini)[0]).filter(Boolean) : [];
  const h = l.map(b => { const T = TIPOS[b.tipo], ja = b.ini <= t; return `<span class="${ja ? '' : 'vem'}" style="--c:${T.cor}">${ico(b.tipo)}<b>${T.nome} +${nf(b.pct)}%</b><em>${ja ? 'por mais' : 'começa em'} ${dura((ja ? b.fim : b.ini) - t)}</em></span>`; }).join('');
  if (f._h !== h) { f._h = h; f.innerHTML = h; if (h) f.dataset.tour = 'bonus'; else delete f.dataset.tour; }
}
setInterval(() => { if (!document.hidden) faixa(); }, 1000);

/* ---------- Administração ---------- */
let el = null, D = null, dif = 0, sou = false;
const $ = s => el.querySelector(s), rpc = (f, a) => window.Conta.rpc(f, a);
function diz(m, bom) { const p = $('#eq-m'); if (!p) return; p.hidden = !m; p.textContent = m || ''; p.classList.toggle('bom', !!bom); if (m) p.scrollIntoView({block: 'nearest'}); }
/* o primeiro clique mostra o que vai acontecer; o segundo faz. Mudou algum campo ou passaram 8 segundos: começa de novo */
function confirma(b, texto, chave) { if (b.dataset.certo === chave) { delete b.dataset.certo; return true; } b._r ??= b.textContent; b.dataset.certo = chave; b.textContent = texto; clearTimeout(b._t); b._t = setTimeout(() => { delete b.dataset.certo; b.textContent = b._r; }, 8000); return false; }
async function faz(b, f, args, m) { b.disabled = true; diz(''); try { const r = await rpc(f, args); await ler(); diz(typeof m === 'function' ? m(r) : m, true); window.Conta.enviar?.(); } catch (e) { diz(window.Conta.traduz(e)); } if (b.isConnected) { b.disabled = false; if (b._r) b.textContent = b._r; } }
async function ler() { D = await rpc('admin_painel'); dif = D.agora - Date.now(); pinta(); }
const agora = () => Date.now() + dif, situacao = b => { const t = agora(); return b.ini > t ? `começa em ${dura(b.ini - t)}` : `falta ${dura(b.fim - t)}`; };
function pinta() {
  const antes = {}; for (const i of el.querySelectorAll('[data-g]')) antes[i.dataset.g] = i.value;
  el.innerHTML = `<div class="eq"><p id="eq-m" class="eq-m" role="status" hidden></p>
  <section><div><h3>Bônus do servidor</h3><p>Valem para todos os jogadores. Ligar ou encerrar leva 5 minutos para valer, para dar tempo de o aviso chegar a quem está jogando.</p></div><div class="eq-l">${Object.entries(TIPOS).map(([k, T]) => {
    const l = D.bonus.filter(b => b.tipo === k), aberto = l.some(b => !b.encerrado);
    return `<div class="eq-b" style="--c:${T.cor}"><h4>${ico(k)}${T.longo}</h4><p>${T.diz}</p>${l.map(b => `<p class="liga"><b>+${nf(b.pct)}%</b>, <span data-ini="${b.ini}" data-fim="${b.fim}">${situacao(b)}</span><small>De ${hora(b.ini)} até ${hora(b.fim)}, horário de Brasília${b.encerrado ? '. Já mandado encerrar' : ''}</small></p>`).join('')}
    ${aberto ? `<button class="b off" data-enc="${l.find(b => !b.encerrado).id}">Encerrar</button>` : `<form data-lig="${k}" novalidate><div class="eq-d"><label>Bônus (%)<input data-g="${k}-p" name="p" inputmode="numeric" maxlength="4" placeholder="50"></label><label>Duração<input data-g="${k}-n" name="n" inputmode="numeric" maxlength="5" placeholder="2"></label><label>Unidade<select data-g="${k}-u" name="u"><option value="60">horas</option><option value="1">minutos</option><option value="1440">dias</option></select></label></div><button class="b ouro" type="submit">Ligar</button></form>`}</div>`; }).join('')}</div></section>
  <section><div><h3>Suspender jogador</h3><p>A pessoa para de jogar em até 2 minutos e some do ranking. O progresso fica guardado, e ela ainda pode entrar para baixar os dados ou excluir a conta.</p></div>
  <form id="eq-ban" class="eq-n" novalidate><label>Nick<input data-g="nick" name="nick" maxlength="16" autocomplete="off" spellcheck="false"></label><label>Motivo (o jogador vai ler)<input data-g="motivo" name="motivo" maxlength="200" autocomplete="off"></label><button class="b" type="submit">Suspender</button></form>
  ${D.suspensos.length ? D.suspensos.map(s => `<div class="eq-s"><div><b>${esc(s.nick)}</b><small>Desde ${hora(Date.parse(s.desde))}. Motivo: ${esc(s.motivo)}</small></div><button class="b off" data-lib="${esc(s.nick)}">Liberar</button></div>`).join('') : '<p>Nenhum jogador suspenso.</p>'}</section></div>`;
  for (const i of el.querySelectorAll('[data-g]')) if (antes[i.dataset.g]) i.value = antes[i.dataset.g];
}
function enviarForm(ev) {
  ev.preventDefault(); const f = ev.target, b = f.querySelector('[type=submit]'); if (b.disabled) return;
  if (f.id === 'eq-ban') { const nick = f.nick.value.trim(), motivo = f.motivo.value.trim(); if (!nick) return diz('Digite o nick do jogador.'); if (motivo.length < 3) return diz('Escreva o motivo da suspensão. O jogador vai ler.');
    if (confirma(b, `Confirmar: ${nick}`, nick + '|' + motivo)) faz(b, 'admin_banir', {p_nick: nick, p_motivo: motivo}, n => { f.nick.value = f.motivo.value = ''; for (const i of el.querySelectorAll('#eq-ban input')) i.value = ''; return `${n} foi suspenso.`; }); return; }
  const k = f.dataset.lig, T = TIPOS[k], p = +f.p.value.replace('%', '').trim(), n = +f.n.value.trim(), min = n * f.u.value;
  if (!Number.isInteger(p) || p < 1 || p > 1000) return diz('Escolha um bônus de 1 a 1000, sem vírgula.'); if (!Number.isInteger(n) || min < 5 || min > 43200) return diz('A duração vai de 5 minutos a 30 dias, sem vírgula.');
  if (confirma(b, `Confirmar +${nf(p)}% por ${dura(min * 60000)}`, p + '|' + min)) faz(b, 'admin_ligar_bonus', {p_tipo: k, p_pct: p, p_minutos: min}, `${T.longo} de +${nf(p)}% marcado. Começa em 5 minutos.`);
}
function clique(ev) { const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.enc && confirma(b, 'Confirmar: encerrar', 'x')) faz(b, 'admin_encerrar_bonus', {p_id: +b.dataset.enc}, 'Bônus encerrado. Quem está jogando deixa de receber em até 5 minutos.');
  if (b.dataset.lib && confirma(b, 'Confirmar: liberar', 'x')) faz(b, 'admin_desbanir', {p_nick: b.dataset.lib}, n => `${n} pode jogar de novo.`); }
async function abrir() { el.innerHTML = '<div class="eq"><p>Carregando…</p></div>'; try { await ler(); } catch (e) { el.innerHTML = `<div class="eq"><p>${esc(window.Conta?.rpc ? window.Conta.traduz(e) : 'Entre na sua conta para abrir esta janela.')}</p></div>`; } }
(window.JANELAS ??= []).push({id: 'admin', titulo: 'Administração', menu: false, abrir(e) { el = e; el.addEventListener('submit', enviarForm); el.addEventListener('click', clique); }, mostrar() { abrir(); }, fechar() {}});
setInterval(() => { if (!el || !el.offsetWidth || !D) return; let velho = false; for (const s of el.querySelectorAll('[data-fim]')) { const b = {ini: +s.dataset.ini, fim: +s.dataset.fim}; if (b.fim <= agora()) velho = true; s.textContent = situacao(b); } if (velho && !el.contains(document.activeElement)) { D.bonus = D.bonus.filter(b => b.fim > agora()); pinta(); } }, 1000);
/* o botão no menu só nasce depois que o banco confirma a conta */
addEventListener('conta', async () => { const nav = document.getElementById('nav'); let a = nav?.querySelector('[data-v=admin]'); sou = window.Conta?.estado === 'dentro' && await rpc('sou_admin').catch(() => false) === true;
  a = nav?.querySelector('[data-v=admin]'); if (!sou) { a?.remove(); D = null; if (el) el.innerHTML = ''; } else if (nav && !a) { a = document.createElement('a'); a.href = '#admin'; a.dataset.v = 'admin'; a.textContent = 'Admin'; nav.append(a); } });
})();
