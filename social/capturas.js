/* Abas Shinies e P5 na janela da Pokedex: todos os que os jogadores capturaram, com dia, hora e quem capturou.
   Os dados vêm de capturas_raras(), no banco (0036), 30 por vez. Carregar depois de social.js e antes do script principal.
   Usa window.Social.perfil(nick) e window.Social.fichaShiny(codigo), de social.js. A lista das espécies continua no index.html; aqui só se troca o que aparece na janela. */
(function () {
'use strict';
const jan = document.getElementById('w-dex'); if (!window.POKESHOW?.supabaseUrl || !jan) return;
const ABAS = {especies: 'Espécies', shiny: '✨ Shinies', p5: 'Potência P5'}, POT = ['#b7adb3', '#6ccb70', '#35a7f2', '#bd6cf7', '#f8bf3d'], GUARDA = 30000;
const VAZIO = {shiny: 'Ninguém capturou um shiny ainda. O primeiro aparece aqui!', p5: 'Ninguém capturou um P5 ainda. O primeiro aparece aqui!'};
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = (v, d) => Number(v).toLocaleString('pt-BR', {maximumFractionDigits: d || 0}), soma = l => l.reduce((a, b) => a + b, 0), por = n => window.DEX?.por[n];
const grau = (v, l) => POT[l.filter(x => v >= x).length], selo = (t, c) => `<i style="background:${c}">${t}</i>`;
let aba = 'especies', dados = {}, vez = 0, erro = '', lendo = false;

const barra = document.createElement('div'); barra.className = 'cr-ab'; barra.setAttribute('role', 'group'); barra.setAttribute('aria-label', 'Partes da Pokedex'); barra.dataset.tour = 'raros';
barra.innerHTML = Object.entries(ABAS).map(([k, t]) => `<button data-cr="${k}">${t}</button>`).join('');
const painel = document.createElement('div'); painel.className = 'cr-p'; painel.tabIndex = 0; painel.setAttribute('role', 'region'); painel.hidden = true;
jan.querySelector('.jb').after(barra); jan.append(painel);

function linha(x, i) {
  const e = por(x.n); if (!e) return '';
  const nome = `<strong class="${x.shiny ? 'y' : ''}">${x.shiny ? '✨ Shiny ' : ''}${esc(e.nome)}</strong>`, iv = soma(x.iv);
  const selos = `<span class="hu-sl">${selo('P' + x.pot, POT[x.pot - 1])}${selo('IV ' + iv, grau(iv, [96, 140, 165, 180]))}${selo('Q ' + nf(x.q, 3), grau(x.q, [1.1, 1.3, 1.5, 1.6]))}</span>`;
  const quem = x.nick ? `<button class="cr-n" data-pe="${esc(x.nick)}" title="Ver o perfil">${window.Conta.nickCor?.(x.nick, x.cor) ?? esc(x.nick)}</button>${x.vip ? ' <i class="vip-selo" title="Este jogador é VIP">VIP</i>' : ''}` : 'Um jogador';
  const quando = x.antes ? '<small>Antes de 30/12/2026</small>' : `<b>${esc(x.dia)}</b>${x.hora ? `<small>às ${esc(x.hora)}</small>` : ''}`;
  return `<li><span class="cr-f" style="${window.DEX.cor(e)}">${window.DEX.sprite(e, x.shiny)}</span><span class="cr-q">${nome}${selos}</span><span class="cr-d"><small>Capturado por</small><span>${quem}</span>${por(x.hunt) ? `<small>na hunt de ${esc(por(x.hunt).nome)}</small>` : !x.antes && window.PvPMotor.lendario(e) ? '<small>na Arena Mística</small>' : ''}</span><span class="cr-t">${quando}</span><button class="b off cr-v" ${x.c ? `data-fi="${+x.c}"` : `data-lo="${i}"`}>Ver ficha</button></li>`;
}
// Sem ficha no banco (P5 comum, ou captura sem nick): mostra o que a linha já traz, no nível em que a espécie é capturada
function captura(x) { const e = x && por(x.n); if (e) window.Social?.fichaCaptura?.({...x, c: null, ref: [0, 0, 0, 0, 0, 0], xp: window.HuntMotor.xpTotal(Math.min(window.Hunt?._j?.cat.nascer?.(e) || e.nvcap || 1, e.nv || Infinity)), dia: x.antes ? 'antes de 30/12/2026' : x.dia + (x.hora ? ` às ${x.hora}` : '')}); }
function pinta() {
  const lista = aba !== 'especies'; jan.classList.toggle('cr-on', lista); painel.hidden = !lista; for (const b of barra.children) b.setAttribute('aria-pressed', b.dataset.cr === aba);
  if (!lista) return; painel.setAttribute('aria-label', ABAS[aba]); const d = dados[aba], falha = erro ? `<p class="cr-m" role="alert">${esc(erro)}</p><p class="cr-m"><button class="b" data-mais>Tentar de novo</button></p>` : '';
  if (!d) { painel.innerHTML = falha || '<p class="cr-m" role="status">Carregando…</p>'; return; }
  const tipo = aba === 'shiny' ? (d.total === 1 ? 'shiny capturado' : 'shinies capturados') : (d.total === 1 ? 'P5 capturado' : 'P5 capturados');
  painel.innerHTML = `<p class="cr-c"><b>${nf(d.total)}</b> ${tipo} no servidor</p>${d.lista.length ? `<ul class="cr-${aba}">${d.lista.map(linha).join('')}</ul>` : `<p class="cr-m">${VAZIO[aba]}</p>`}${falha || (d.prox ? `<p class="cr-m"><button class="b" data-mais ${lendo ? 'disabled' : ''}>${lendo ? 'Carregando…' : 'Mostrar mais'}</button></p>` : '')}
    <p class="cr-r">Horário de Brasília, do mais novo para o mais antigo. Mostra o pokémon como ele era na captura, mesmo que já tenha evoluído ou sido vendido. “Um jogador” é quem saiu do ranking ou ainda não aceitou os textos novos do jogo. A data e a hora são anotadas desde 30/12/2026.</p>`;
}
async function busca(mais) {
  const qual = aba, eu = ++vez, d = dados[qual]; erro = ''; lendo = true; pinta();
  try {
    const r = await window.Conta.rpc('capturas_raras', {p_tipo: qual, p_antes: mais && d ? d.prox : null}); if (eu !== vez) return;
    dados[qual] = {total: r.total, prox: r.prox, lista: mais && d ? [...d.lista, ...r.lista] : r.lista, em: Date.now()};
  } catch (e) { if (eu !== vez) return; erro = 'Não consegui carregar agora. Confira a internet e tente de novo.'; }
  lendo = false; const topo = painel.scrollTop; pinta(); painel.scrollTop = mais ? topo : 0;
}
function mudar(a) {
  if (a === aba) return; aba = a; vez++; erro = ''; lendo = false;
  if (a !== 'especies') { if (/^#p-/.test(location.hash)) location.hash = 'lista'; if (!dados[a] || Date.now() - dados[a].em > GUARDA) { delete dados[a]; busca(); return; } }
  pinta(); painel.scrollTop = 0;
}
barra.addEventListener('click', e => { const b = e.target.closest('[data-cr]'); if (b) mudar(b.dataset.cr); });
painel.addEventListener('click', e => { const D = e.target.closest('button')?.dataset; if (!D) return; if (D.pe) window.Social?.perfil?.(D.pe); else if (D.fi) window.Social?.fichaShiny?.(+D.fi); else if (D.lo) captura(dados[aba]?.lista[+D.lo]); else if ('mais' in D && !lendo) busca(!!dados[aba]); });
// Ficha de espécie aberta por um link, ou janela fechada: volta para as espécies.
addEventListener('hashchange', () => { if (location.hash !== '#lista') mudar('especies'); });
addEventListener('conta', () => { if (window.Conta?.estado !== 'dentro') { dados = {}; mudar('especies'); } });
pinta();
})();
