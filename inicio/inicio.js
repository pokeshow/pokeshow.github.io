/* Página inicial do PokeShow para quem ainda não entrou: abertura com os 15 iniciais, o que dá para fazer e as novidades.
   Também abre a caixa de novidades, uma vez por atualização, para quem está na conta. A lista das duas fica em inicio/novidades.js. Os textos das telas do jogo ficam em TELAS, aqui embaixo. */
(function () {
'use strict';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dia = d => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric'});
let atual = 4;
const INI = () => window.HuntMotor?.INICIAIS || [1, 4, 7, 25];
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1);

/* ---------- O que dá para fazer: um bloco por tela do jogo. Tela nova entra aqui. ---------- */
const TELAS = [
  {titulo: 'Hunt', texto: 'Escolha onde caçar e veja o seu pokémon lutar em tempo real. Derrotou, jogou a pokébola, pode ser seu.',
    itens: D => ['Onze regiões no mapa, de Kanto a Paldea.'.replace('Onze', {10: 'Dez'}[window.HuntMotor?.REGIOES.length] || 'Várias'), 'Até sete pokémons na equipe, com captura, refino e evolução.', 'O mapa avisa quando a hunt é perigosa para o seu pokémon.'],
    cena: (D, x) => `<span class="in-cena" style="--env:var(--e-GRASS)">${D.ambiente('GRASS')}</span>${x.tr ? `<span class="in-w" style="--l:18%;--y:86%;--z:1.9"><img alt="" src="${x.tr}"></span>` : ''}${x.p(1, 38, 88, 2)}${x.p(43, 63, 74, 1.5)}${x.p(46, 80, 90, 1.7)}${x.p(10, 90, 68, 1.3)}`},
  {titulo: 'PvP', texto: 'Lute contra outros jogadores com os seus próprios pokémons, ou teste times no simulador.',
    itens: () => ['Monte uma equipe de até cinco, escolha as casas e entre na fila.', 'Suba de rank e apareça na tabela da semana, ou chame um amigo.', 'No Treinamento, monte dois times com qualquer pokémon e assista à luta.'],
    cena: (D, x) => `<span class="half" style="--env:var(--e-FIRE)">${D.ambiente('FIRE')}</span><span class="half" style="--env:var(--e-WATER)">${D.ambiente('WATER')}</span><span class="cut"></span>${x.p(59, 13, 72, 1.4)}${x.p(6, 31, 90, 2.3)}${x.p(38, 42, 62, 1.2)}${x.p(131, 86, 70, 1.6)}${x.p(9, 68, 90, 2.3)}${x.p(130, 63, 56, 1.3)}`},
  {titulo: 'Pokedex', texto: 'Tudo sobre cada pokémon do jogo, para decidir quem caçar e quem levar para a luta.',
    itens: D => [`${D.numero(D.dados.length)} pokémons, com megas, formas e variantes da Outland.`, 'Filtre por raça, alcance no PvP e nível de hunt.', 'Na ficha: golpes, chance de captura, evolução e raças fortes e fracas.'],
    cena: (D, x) => `<span class="in-cena" style="--env:var(--e-DRAGON)">${D.ambiente('DRAGON')}</span><div class="in-lq">${[[94, -9, 12], [149, -3, -4], [150, 3, -4], [448, 9, 12]].map(([n, r, t]) => D.cartao(D.por[n]).replace('<button', '<div').replace('</button>', '</div>').replace('style="', `style="--r:${r}deg;--t:${t}px;`)).join('')}</div>`}
];

function novidades(D, n) {
  return (window.NOVIDADES || []).slice(0, n).map(v => { const d = D.por[v.pokemon]; return `<li><div class="in-ft" style="--env:var(--e-${esc(v.raca)})">${d ? D.sprite(d) : ''}</div><div><time datetime="${esc(v.data)}">${dia(v.data)}</time><strong>${esc(v.titulo)}</strong><p>${esc(v.texto)}</p></div></li>`; }).join('');
}
function escolher(el, D, n) {
  atual = n; const d = D.por[n]; if (!d) return; const t = d.tipos[0], forte = Object.keys(D.tipos).filter(k => d.tipos.some(a => D.mult(a, [k]) === 2));
  el.querySelector('#in-c').innerHTML = `<span class="in-cena" style="--env:var(--e-${t})">${D.ambiente(t)}</span>`;
  const filhos = m => D.dados.filter(e => e.pai === m), f1 = filhos(n), f2 = f1.length ? filhos(f1[0].n) : [], evo = [f1[0], f2[0] || f1[1]].filter(Boolean);
  el.querySelector('#in-p').innerHTML = (el.dataset.tr ? `<span style="--z:2"><img alt="" src="${el.dataset.tr}"></span>` : '') + [d, ...evo].map((e, i) => `<span style="--z:${i ? 1.9 : 2.5}"><b style="--d:${i * .12}s">${D.sprite(e)}</b></span>`).join('');
  el.querySelector('#in-q').innerHTML = `<b>${esc(d.nome)}</b><div class="ty">${d.tipos.map(D.etiqueta).join('')}</div><small>${forte.length ? 'Bate forte em ' + lista(forte.map(k => D.tipos[k][0])) + '.' : 'Não bate forte em nenhuma raça.'}</small>`;
  for (const b of el.querySelectorAll('.in-bo')) b.setAttribute('aria-pressed', +b.dataset.i === n);
}
/* conta: estado do login. aviso: tela que a pessoa tentou abrir sem entrar */
function abrir(el, D, {estado, aviso, entrar}) {
  if (estado === 'carregando') { el.innerHTML = '<div class="in-ab" role="status"><span class="ball"></span>Abrindo a sua conta…</div>'; return; }
  if (!D.dados.length) { el.innerHTML = '<div class="in-ab" role="status"><span class="ball"></span>Carregando o PokeShow…</div>'; return; }
  const tr = window.HuntCenario ? window.HuntCenario.treinador(2, 0).toDataURL() : '', x = {tr, p: (n, l, y, z) => `<span class="in-w" style="--l:${l}%;--y:${y}%;--z:${z}">${D.sprite(D.por[n])}</span>`};
  const bot = estado === 'perfil' ? '<button class="b ouro" data-in="criar">Terminar meu cadastro</button>' : '<button class="b ouro" data-in="criar">Criar conta grátis</button><button class="b" data-in="entrar">Já tenho conta</button>';
  el.innerHTML = `<div class="in"><section class="in-h win"><div id="in-c"></div><div class="in-tx">${aviso ? `<p class="in-av" role="status">Entre na sua conta para abrir ${esc(aviso)}.</p>` : ''}<h1>Comece com um pokémon. Volte com um time.</h1><p>O PokeShow é um jogo grátis, direto no navegador. Cace, capture, evolua e monte o seu time para a arena.</p><div class="in-b">${bot}</div><small>Para maiores de 18 anos. Para jogar no computador ou no celular.</small></div><div class="in-pk" id="in-p"></div><div class="in-qm" id="in-q" aria-live="polite"></div>
    <div class="in-es"><p>Abra uma pokébola e conheça os ${INI().length} iniciais</p><div class="in-bs">${INI().map(n => `<button class="in-bo" data-i="${n}" aria-pressed="false" aria-label="${esc(D.por[n].nome)}"><i></i><i></i>${D.sprite(D.por[n])}</button>`).join('')}</div></div></section>
    ${TELAS.map(t => `<section class="in-f win"><div class="in-v" aria-hidden="true">${t.cena(D, x)}</div><div class="in-d"><h2>${t.titulo}</h2><p>${t.texto}</p><ul>${t.itens(D).map(i => `<li><span>${i}</span></li>`).join('')}</ul></div></section>`).join('')}
    <section class="in-n win"><h2>Novidades do jogo</h2><ul class="in-l">${novidades(D, 9)}</ul><button class="b in-tn" data-nov>Ver todas, dia a dia</button></section>
    <section class="in-z win"><h2>Seu primeiro pokémon está esperando</h2><div class="in-b">${bot}</div></section>
    <footer class="in-fo"><p><a href="privacidade.html">Política de privacidade</a> e <a href="termos.html">Termos de uso</a></p><p>Projeto de fã, sem ligação com as empresas donas da marca. Pokémon © Nintendo, Game Freak, Creatures e The Pokémon Company. Sprites dos projetos pokeemerald-expansion (megas por princess-phoenix, larryturbo e kidkatt) e PokeAPI.</p></footer></div>`;
  el.dataset.tr = tr; escolher(el, D, atual); el.scrollTop = 0;
  el.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.i) escolher(el, D, +b.dataset.i); else if (b.dataset.in) entrar(b.dataset.in); };
}
const faixa = () => { const v = (window.NOVIDADES || [])[0]; return v ? `<section class="in-m win"><b>Novidade</b><span>${esc(v.titulo)}. ${esc(v.texto)}</span><button class="b off" data-nov>Ver tudo o que mudou</button></section>` : ''; };

/* ---------- Caixa de novidades: abre sozinha uma vez por atualização e pelo botão Novidades, no menu ---------- */
const ICONES = {
  livro: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v14C7 18.500 10 19 12 20.500c2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14"/>',
  nota: '<path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/>',
  raio: '<path d="M13.5 2.5 5 13.5h6L10.5 21.5 19 10.5h-6z"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 8v5M8 10.5h5"/>',
  vida: '<path d="M12 20.5C5 15.5 3 12 3 8.7A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 9 2c0 3.3-2 6.8-9 11.8z"/>',
  alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>',
  salvo: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20.5 3v5h-5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  cofre: '<path d="M12 2.5 20 5.5v6c0 5-3.5 8.3-8 10-4.5-1.7-8-5-8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  porta: '<path d="M13 3.5h6.5v17H13M3.5 12H14M10 8l4 4-4 4"/>',
  passo: '<path d="M12 2.5v19M2.5 12h19M9 5.5l3-3 3 3M9 18.5l3 3 3-3M5.5 9l-3 3 3 3M18.5 9l3 3-3 3"/>',
  aviso: '<path d="M12 3.5 22 20.5H2zM12 10v5M12 17.5v.5"/>',
  nick: '<circle cx="12" cy="8" r="4.5"/><path d="M3.5 20.5c.8-4.5 4-6.5 8.5-6.5s7.7 2 8.5 6.5"/>',
  janela: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9h18M15.5 14h2.5"/>',
  tour: '<path d="M6 21.500V3.500M6 4.500h12.500l-3 4 3 4H6"/>',
  carrinho: '<path d="M2.5 4h3l2.4 11h10l2.1-8H6.4"/><circle cx="9.500" cy="19" r="1.500"/><circle cx="16.500" cy="19" r="1.500"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>',
  trofeu: '<path d="M7 3.5h10v6a5 5 0 0 1-10 0zM7 5.5H3.5c0 3.5 1.2 5 3.8 5.3M17 5.5h3.5c0 3.5-1.2 5-3.8 5.3M12 14.5V18M8 20.5h8"/>',
  gente: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.5-4 3-6 6.5-6s6 2 6.5 6M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14c2 .8 3.2 2.7 3.5 5.5"/>',
  casa: '<path d="M2.500 12 12 3.500l9.500 8.500M5 10v10.500h14V10M9.800 20.500V14h4.400v6.500"/>',
  bicicleta: '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l3.5-7h6L11 16zM9.500 9l1.500 7M18 16l-3-9.500h2.500M8 7.500h3"/>',
  novo: '<path d="M12 2.5 14.5 9.5 21.5 12l-7 2.5L12 21.5l-2.5-7L2.5 12l7-2.5z"/>'
};
/* a marca de "já viu" é de cada conta: ps-novidades:<nick>. A chave antiga, sem nick, era do navegador: a primeira conta antiga que entrar fica com ela */
const VISTA = 'ps-novidades', chave = () => { const n = window.Conta?.nick; return n ? VISTA + ':' + n.toLowerCase() : ''; };
let dono = '', contaNova = false;
const ultimaVista = () => { try { return localStorage.getItem(chave()); } catch { return null; } };
const marcar = () => { const u = (window.ATUALIZACOES || [])[0]; if (u && dono) try { localStorage.setItem(dono, u.id); } catch { /* sem armazenamento: a caixa abre de novo na próxima visita */ } };
function herdar() { try { const v = localStorage.getItem(VISTA); if (v && !contaNova && chave()) { if (!localStorage.getItem(chave())) localStorage.setItem(chave(), v); localStorage.removeItem(VISTA); } } catch { /* sem armazenamento */ } contaNova = false; }
/* o que a conta ainda não viu: tudo acima da última vista. Decide se a caixa abre sozinha e o que ganha a etiqueta "Novo" */
function naoVistas() { const l = window.ATUALIZACOES || [], i = l.findIndex(a => a.id === ultimaVista()); return l.slice(0, i < 0 ? 3 : i); }
let caixa = null;
/* a caixa mostra um dia por vez, do mais novo (0) para o mais antigo; as setas trocam de dia e pulam os dias sem novidade */
let dias = [], qual = 0, novas = new Set();
const porDia = () => { const m = new Map(); for (const a of window.ATUALIZACOES || []) m.set(a.data, [...(m.get(a.data) || []), a]); return [...m].sort((x, y) => y[0].localeCompare(x[0])); };
function pintarDia(n, lado) {
  if (!dias[n]) return; qual = n; const D = window.DEX, [data, ats] = dias[n], itens = ats.flatMap(a => a.itens.map(i => ({...i, nova: novas.has(a.id)}))), quem = [...new Set(itens.map(i => i.pokemon))].filter(k => D.por[k]).slice(0, 5), c = s => caixa.querySelector(s);
  c('header').style.setProperty('--env', `var(--e-${itens[0].raca})`); c('.in-cp').innerHTML = quem.map(k => D.sprite(D.por[k])).join('');
  c('.in-dd').innerHTML = `<time datetime="${esc(data)}">${dia(data)}</time><small>${itens.length === 1 ? '1 novidade' : itens.length + ' novidades'}</small>`;
  for (const b of caixa.querySelectorAll('[data-dia]')) { const v = dias[n + +b.dataset.dia], rot = +b.dataset.dia > 0 ? 'Dia anterior' : 'Dia seguinte'; b.setAttribute('aria-disabled', !v); b.setAttribute('aria-label', v ? `${rot}: ${dia(v[0])}` : `${rot}: não há`); b.title = v ? dia(v[0]) : ''; }
  const r = c('.in-cr'); r.innerHTML = `<ul class="${lado > 0 ? 'in-esq' : lado < 0 ? 'in-dir' : ''}">${itens.map(i => `<li style="--c:${D.tipos[i.raca]?.[1] || '#ffc85c'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[i.icone] || ICONES.novo}</svg><div><strong>${esc(i.titulo)}${i.nova ? ' <em>Novo</em>' : ''}</strong><p>${esc(i.texto)}</p></div></li>`).join('')}</ul>`; r.scrollTop = 0;
}
const andar = d => { if (dias[qual + d]) pintarDia(qual + d, d); };
function mostrar() {
  dias = porDia(); if (!dias.length || caixa?.open || !window.DEX?.dados.length) return;
  if (!caixa) {
    caixa = document.createElement('dialog'); caixa.className = 'in-cx win'; caixa.setAttribute('aria-labelledby', 'in-ct'); document.body.append(caixa);
    caixa.innerHTML = `<header><div class="in-cp" aria-hidden="true"></div><button class="b off sq" data-x aria-label="Fechar">✕</button></header>
    <div class="in-cn"><h2 id="in-ct">O que mudou no PokeShow</h2><div><button class="b sq" data-dia="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><p class="in-dd" aria-live="polite"></p><button class="b sq" data-dia="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div></div>
    <div class="in-cr" tabindex="0" role="region" aria-label="Novidades do dia"></div>
    <footer><button class="b ouro" data-x autofocus>Entendi, vamos jogar</button></footer>`;
    caixa.addEventListener('close', marcar);
    caixa.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'ArrowLeft') andar(1); else if (e.key === 'ArrowRight') andar(-1); });
    caixa.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.dia) andar(+b.dataset.dia); else if ('x' in b.dataset) caixa.close(); });
  }
  dono = chave(); novas = new Set(dono && ultimaVista() ? naoVistas().map(a => a.id) : []);   // etiqueta "Novo": só para quem já tinha visto alguma
  pintarDia(0, 0); caixa.showModal(); caixa.querySelector('.in-cr').scrollTop = 0;
}
/* espera a pessoa entrar, a Pokedex carregar, o tour do primeiro acesso terminar e qualquer outra janela fechar */
let espera = 0;
function vigiar() {
  clearInterval(espera); espera = setInterval(() => {
    if (window.Conta?.estado !== 'dentro' || !naoVistas().length) return clearInterval(espera);
    if (window.DEX?.dados.length && !window.Tour?.vez() && !document.querySelector('dialog[open]')) { clearInterval(espera); mostrar(); }
  }, 400);
}
addEventListener('conta', () => {
  const e = window.Conta?.estado; if (e === 'dentro') { herdar(); vigiar(); } else if (caixa?.open && e === 'fora') { dono = ''; caixa.close(); }   // saiu sem fechar: não conta como vista
  if (e === 'perfil') contaNova = /cadastro/i.test(document.getElementById('conta-botao')?.textContent);   // "Terminar cadastro": não herda a marca de outra conta
});
document.addEventListener('click', e => { if (e.target.closest?.('[data-nov]')) mostrar(); });
if (window.Conta?.estado === 'dentro') { herdar(); vigiar(); }
window.Inicio = {abrir, faixa, pendente: () => window.Conta?.estado === 'dentro' && (caixa?.open || naoVistas().length > 0)};   // pendente: o tour espera a caixa fechar
})();
