/* Tela do Safari: entrada pela Mochila, faixa do tempo, saída e resumo. As regras ficam em hunt/motor-hunt.js (SAFARI e métodos *Safari).
   Recebe de hunt.js só o que usa, em ligar(). Classes com prefixo sf-. */
(function () {
'use strict';
let X = null, qt = 1, livre = false, sono = false;
const M60 = 60000, tempo = ms => { const m = Math.round(ms / M60), h = m / 60 | 0; return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; }, dois = v => String(v).padStart(2, '0');
const relogio = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = s / 3600 | 0; return `${h ? h + ':' : ''}${h ? dois((s / 60 | 0) % 60) : s / 60 | 0}:${dois(s % 60)}`; };
const pct = v => (v * 100).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '%';
/* linha do ticket na Mochila */
function mochila() {
  const q = X.S.itens.safari || 0; if (!q) return '';
  return `<h3>Safari</h3><div class="hu-ds">${X.icone('safari')}<span><strong>Safari Ticket</strong><small>Você tem ${X.nf(q)}. Cada um abre o Safari por ${X.H.SAFARI.minutos} minutos: selvagens de espécies sorteadas, para capturar.</small></span><button class="b ouro" data-sf>${X.J.safari ? 'Você já está lá' : 'Usar'}</button></div>`;
}
function abrir() {
  const {J, S, H, nf} = X, T = H.SAFARI, tem = S.itens.safari || 0, max = Math.min(T.max, tem); if (J.safari) { X.fechar(); return; } if (!max) { X.aviso('Falta 1 Safari Ticket. Ele cai dos bosses.', '#ff9a3c'); return; } qt = Math.max(1, Math.min(max, qt));
  const bolas = H.doTipo('bola').filter(k => S.itens[k] > 0), soma = bolas.reduce((a, k) => a + S.itens[k], 0), usa = S.auto.bolas.some(k => S.itens[k] > 0), gr = Math.floor(qt / T.cada) * T.gratis * M60, mult = [1, T.cada, 12, T.max].filter((v, i, l) => v <= max && l.indexOf(v) === i);
  const alerta = !soma ? 'Você não tem pokébolas. Compre no Market antes de entrar.' : !S.auto.bola ? 'A Pokébola automática está desligada. Sem ela, nada é capturado.' : !usa ? 'As pokébolas marcadas em Automações acabaram. Marque outra ou compre mais.' : S.auto.parar ? '“Parar ao capturar” está ligado: a captura desliga no primeiro pokémon.' : '';
  const c = X.abrirJ('Safari', `<div class="sf-j"><div class="sf-to">${X.icone('safari')}<p>Um mapa em que <b>cada selvagem é de uma espécie sorteada</b> entre ${nf(X.cat.safari.length)}. Eles vêm no nível ${T.nv} e caem fácil: aqui o que vale é capturar.</p></div>
    <section class="sf-qt"><h3>Quantos tickets usar? <small>Você tem ${nf(tem)}</small></h3><div class="sf-pm"><button class="b sq" data-m="-1" aria-label="Um a menos" ${qt > 1 ? '' : 'disabled'}>−</button><output aria-live="polite">${qt}</output><button class="b sq" data-m="1" aria-label="Um a mais" ${qt < max ? '' : 'disabled'}>+</button><span class="sf-at">${mult.length > 1 ? mult.map(v => `<button class="b ${v === qt ? '' : 'off'}" data-q="${v}">${v}</button>`).join('') : ''}</span></div>
      <p class="sf-tp"><b>${tempo(H.tempoSafari(qt))}</b> de Safari${gr ? `, já com <em>${tempo(gr)} grátis</em>` : ''}</p>${max >= T.cada || tem > 1 ? `<p class="hu-nt">A cada ${T.cada} tickets usados juntos, ${T.gratis} minutos de graça. Até ${T.max} por entrada.</p>` : ''}</section>
    <ul class="sf-re"><li class="sf-mais"><b>+${pct(T.bonus - 1)}</b> de chance de captura e de shiny, multiplicando com os seus bônus</li><li class="sf-mais">O capturado nasce no <b>dobro do nível de captura</b> da espécie, até o ${T.teto}</li><li>Derrotar não dá XP, ouro nem itens. Conta para a Pokedex e para a Jornada do inicial</li><li>O tempo <b>não pausa</b>, nem com o jogo fechado. Se a conexão cair, você volta para o mesmo ponto</li><li class="sf-ruim">Se você sair ou o time cair, <b>acaba</b>, e o ticket não volta</li></ul>
    ${alerta ? `<div class="sf-al"><p>${alerta}</p>${!soma || !usa && S.auto.bola ? '<button class="b" data-lo>Abrir o Market</button>' : !S.auto.bola ? '<button class="b" data-lb>Ligar a Pokébola</button>' : '<button class="b" data-pr>Desligar essa opção</button>'}</div>` : `<p class="hu-nt">Você leva ${nf(soma)} pokébolas. Uma hora costuma gastar de 1.000 a 3.000, conforme a sua velocidade.</p>`}
    <button class="b ouro sf-en" data-en ${soma ? '' : 'disabled'}>Entrar no Safari, gastando ${qt} ${qt > 1 ? 'tickets' : 'ticket'}</button></div>`, true);
  c.onclick = ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; const D = b.dataset;
    if (D.m) { qt += +D.m; abrir(); } else if (D.q) { qt = +D.q; abrir(); } else if ('lo' in D) X.market(); else if ('lb' in D) { S.auto.bola = true; if (!S.auto.bolas.some(k => S.itens[k] > 0)) S.auto.bolas = [...S.auto.bolas, ...H.doTipo('bola').filter(k => S.itens[k] > 0).slice(0, 1)]; X.auto(); X.salvar(); abrir(); } else if ('pr' in D) { S.auto.parar = false; X.auto(); X.salvar(); abrir(); }
    else if ('en' in D) { b.disabled = true; if (X.faz(J.entrarSafari(qt))) X.salvar(); else abrir(); } };
}
/* faixa no alto da cena: tempo que falta e o que já rendeu */
function faixa() {
  const s = X.J.safari, f = s.fim - X.J.relogio, q = Math.max(0, Math.min(1, f / (s.fim - s.ini)));
  return `<div class="no sf-no"><b>Safari</b><span>${X.nf(s.caps)} ${s.caps === 1 ? 'captura' : 'capturas'}</span><span>${X.nf(s.abates)} ${s.abates === 1 ? 'derrotado' : 'derrotados'}</span>${s.shC ? `<em>✨ ${s.shC}</em>` : ''}</div><div class="ba sf-ba ${f < 5 * M60 ? 'fim' : ''}"><i style="transform:scaleX(${q.toFixed(3)})"></i><small>Faltam ${relogio(f)}</small></div>`;
}
function sair(depois) {
  const s = X.J.safari; if (!s) { depois?.(); return; }
  X.perguntar('Sair do Safari?', `<p>Ainda faltam <b>${tempo(Math.max(M60, s.fim - X.J.relogio))}</b>. Se você sair, esse tempo se perde e o ticket não volta. O que você capturou continua seu.</p>`, 'Sair do Safari', 'Continuar no Safari', () => { if (X.J.safari) { X.faz(X.J.sairSafari()); X.salvar(); } depois?.(); });
}
const PORQUE = {tempo: 'O tempo acabou.', saiu: 'Você saiu antes do fim.', caiu: 'O time inteiro caiu. Ninguém perdeu XP.', depot: 'O Depot encheu, e sem espaço não dá para capturar.'};
function fim(o) {
  const {nf} = X, s = o.s; X.diz(`Fim do Safari. ${PORQUE[o.como]} <span class="o">${nf(s.caps)} ${s.caps === 1 ? 'captura' : 'capturas'}</span> em ${tempo(s.dura)}`); setTimeout(X.salvar, 0);
  setTimeout(() => { if (!X.J || X.J.safari) return; const l = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`, tem = X.S.itens.safari || 0;
    const c = X.abrirJ('Fim do Safari', `<div class="sf-j"><p class="sf-pq">${PORQUE[o.como]}</p><p class="sf-gr"><b>${nf(s.caps)}</b> ${s.caps === 1 ? 'pokémon capturado' : 'pokémons capturados'}</p><dl class="sf-dl">${l('Espécies novas para você', nf(s.novas))}${l('Shinys capturados', nf(s.shC))}${s.shV > s.shC ? l('Shinys que escaparam', nf(s.shV - s.shC)) : ''}${l('Selvagens derrotados', nf(s.abates))}${l('Pokébolas usadas', nf(s.bolas))}${l('Tempo lá dentro', tempo(s.dura))}</dl>${o.volta ? `<p class="hu-nt">${nf(o.volta)} ${o.volta > 1 ? 'tickets voltaram' : 'ticket voltou'} para a Mochila, pelas horas que ainda não tinham começado.</p>` : ''}<div class="hu-l">${tem ? '<button class="b" data-ma>Usar mais um ticket</button>' : ''}<button class="b ouro" data-hu>Escolher hunt</button><button class="b off" data-ok>Fechar</button></div></div>`, true);
    c.onclick = ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; if ('ma' in b.dataset) { X.fechar(); setTimeout(abrir, 0); } else if ('hu' in b.dataset) { X.fechar(); setTimeout(X.mapa, 0); } else X.fechar(); }; }, 0);
}
/* recebe os avisos do motor. Devolve true quando o aviso é só do Safari */
function evento(o) {
  if (o.k === 'safariEntrou') { X.limpaCena(); X.fechar(); X.diz(`Você entrou no <b>Safari</b> por ${tempo(o.ms)}. ${o.q > 1 ? `${o.q} tickets usados` : '1 ticket usado'}`); X.aviso(`Safari aberto por ${tempo(o.ms)}. Boa captura!`, '#8dff9a'); setTimeout(X.salvar, 0); return true; }
  if (o.k === 'safariFim') { X.limpaCena(); fim(o); return true; }
  if (o.k === 'cai' && o.n) { X.diz(`<b>${X.esc(X.cat.por[o.n].nome)}</b> derrotado`); if (!X.quieto()) X.queda(o.em); return true; }
  return false;
}
/* celular ou computador que dormiu muito: o motor recupera no máximo 5 minutos, mas o tempo do Safari é o do relógio. Reabre a conta para acertar */
function dormiu(ms) { if (ms < 300000 || sono || !X.J.safari || !window.Conta?.acertar) return; sono = true; window.Conta.acertar().finally(() => { sono = false; }); }
addEventListener('vai-recarregar', () => { livre = true; });          // a própria página vai se atualizar: não perguntar nada
addEventListener('beforeunload', ev => { if (!livre && X?.J?.safari) { ev.preventDefault(); ev.returnValue = ''; } });
window.Safari = {ligar(x) { X = x; }, mochila, abrir, faixa, sair, evento, dormiu, tempo};
})();
