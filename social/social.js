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
    el.addEventListener('click', e => { const b = e.target.closest('[data-ab]'); if (b) mudar(b.dataset.ab); else if (e.target.closest('[data-de-novo]')) mudar(aba); });
  },
  mostrar() { aberta = true; mudar(aba); }, fechar() { aberta = false; aba = 'treinador'; }});
addEventListener('DOMContentLoaded', () => { const a = document.querySelector('#nav [data-v=ranking]'); if (a) a.dataset.tour = 'ranking'; });
const figura = (n, sh) => { const d = window.DEX?.por[n]; return d ? `<span class="so-f">${window.DEX.sprite(d, sh)}</span>` : ''; }, especie = n => window.DEX?.por[n]?.nome || 'Pokémon';
const SELO = ' <i class="vip-selo" title="Este jogador é VIP">VIP</i>';
function linha(tag, cls, pos, nick, v, n, sh, vip) {
  const sv = vip ? SELO : '';
  const valor = aba === 'ouro' ? `<span class="so-v o">${nf(v)}</span>` : `<span class="so-v">Nv ${nf(nivel(v))}</span>`;
  const q = aba === 'pokemon' ? `${figura(n, sh)}<span><strong class="${sh ? 'y' : ''}">${sh ? 'Shiny ' : ''}${esc(especie(n))}</strong><small>de ${esc(nick)}${sv}</small></span>` : `<span><strong>${esc(nick)}${sv}</strong></span>`;
  return `<${tag} class="${cls}"><span class="so-n">${pos <= 3 ? `<i style="--m:${MEDALHA[pos - 1]}">${pos}</i>` : nf(pos) + 'º'}</span><span class="so-q">${q}</span>${valor}</${tag}>`;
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
  lista.innerHTML = l.length ? `<ol style="margin:0;padding:0;list-style:none">${l.map(([p, k, v, n, s, vip]) => linha('li', k === nick ? 'eu' : '', p, k, v, n, s, vip)).join('')}</ol>` : '<p class="so-m">O ranking ainda está vazio. Os jogadores aparecem aqui em poucos minutos.</p>';
  pe.innerHTML = (eu ? linha('div', 'so-eu', eu[0], nick + ' (você)', eu[1], eu[2], eu[3], eu[4]) : '<p>Você ainda não está no ranking. Quem escolheu aparecer entra em até 5 minutos de jogo.</p>') + `<p>${aba === 'pokemon' ? 'Vale o pokémon de maior nível de cada jogador. ' : ''}Mostra os 100 primeiros. Atualizado às ${new Date(rk.em).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})}.</p>`;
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
window.Social = {abrir, atualizar: tentar, selo: n => on?.hunts[n] ? `<em class="so-g" title="${gente(on.hunts[n])} nesta hunt agora">${nf(on.hunts[n])}</em>` : '', frase: n => !on ? '' : on.hunts[n] ? `${gente(on.hunts[n])} nesta hunt agora.` : 'Ninguém nesta hunt agora.', naHunt: n => on ? on.hunts[n] || 0 : null, get total() { return on ? on.total : null; }};
})();
