/* Página inicial do PokeShow para quem ainda não entrou: abertura com os 15 iniciais, o que dá para fazer e as novidades.
   As novidades ficam em inicio/novidades.js. Os textos das telas do jogo ficam em TELAS, aqui embaixo. */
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
  {titulo: 'PvP', texto: 'Monte dois times de cinco com qualquer pokémon, posicione na arena e assista à luta.',
    itens: () => ['Escolha IV, qualidade, potência e se ele é shiny.', 'Compare os pokémons pela nota, de 0 a 10.', 'A análise aponta as raças que ameaçam o seu time.'],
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
  el.innerHTML = `<div class="in"><section class="in-h win"><div id="in-c"></div><div class="in-tx">${aviso ? `<p class="in-av" role="status">Entre na sua conta para abrir ${esc(aviso)}.</p>` : ''}<h1>Comece com um pokémon. Volte com um time.</h1><p>O PokeShow é um jogo grátis, direto no navegador. Cace, capture, evolua e monte o seu time para a arena.</p><div class="in-b">${bot}</div><small>Para maiores de 18 anos. Feito para jogar no computador.</small></div><div class="in-pk" id="in-p"></div><div class="in-qm" id="in-q" aria-live="polite"></div>
    <div class="in-es"><p>Abra uma pokébola e conheça os ${INI().length} iniciais</p><div class="in-bs">${INI().map(n => `<button class="in-bo" data-i="${n}" aria-pressed="false" aria-label="${esc(D.por[n].nome)}"><i></i><i></i>${D.sprite(D.por[n])}</button>`).join('')}</div></div></section>
    ${TELAS.map(t => `<section class="in-f win"><div class="in-v" aria-hidden="true">${t.cena(D, x)}</div><div class="in-d"><h2>${t.titulo}</h2><p>${t.texto}</p><ul>${t.itens(D).map(i => `<li><span>${i}</span></li>`).join('')}</ul></div></section>`).join('')}
    <section class="in-n win"><h2>Novidades do jogo</h2><ul class="in-l">${novidades(D, 9)}</ul></section>
    <section class="in-z win"><h2>Seu primeiro pokémon está esperando</h2><div class="in-b">${bot}</div></section>
    <footer class="in-fo"><p><a href="privacidade.html">Política de privacidade</a> e <a href="termos.html">Termos de uso</a></p><p>Projeto de fã, sem ligação com as empresas donas da marca. Pokémon © Nintendo, Game Freak, Creatures e The Pokémon Company. Sprites dos projetos pokeemerald-expansion (megas por princess-phoenix, larryturbo e kidkatt) e PokeAPI.</p></footer></div>`;
  el.dataset.tr = tr; escolher(el, D, atual); el.scrollTop = 0;
  el.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.i) escolher(el, D, +b.dataset.i); else if (b.dataset.in) entrar(b.dataset.in); };
}
const faixa = () => { const v = (window.NOVIDADES || [])[0]; return v ? `<section class="in-m win"><b>Novidade</b><span>${esc(v.titulo)}. ${esc(v.texto)}</span></section>` : ''; };
window.Inicio = {abrir, faixa};
})();
