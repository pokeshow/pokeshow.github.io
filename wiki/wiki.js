/* Wiki do PokeShow: janela #wiki dentro do jogo, só para quem entrou na conta. Os textos ficam em paginas.js; aqui é só o funcionamento.
   Os números vêm do próprio jogo: HuntMotor, PvPMotor, pokedex.json e numeros.js (feito por atualizar.js). Os quadros (hunts, evoluções, golpes...) são montados na hora.
   window.Wiki.abrir('captura') abre direto em uma página, de qualquer tela. */
(function (raiz) {
'use strict';
const P = raiz.WIKI_PAGINAS, G = raiz.WIKI_GRUPOS, H = raiz.HuntMotor, M = raiz.PvPMotor; if (!P || !H || !M) return;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = (v, d) => Number(v).toLocaleString('pt-BR', {minimumFractionDigits: 0, maximumFractionDigits: d || 0}), pag = id => P.find(p => p.id === id);
const pc = v => nf(v * 100, v < .0001 ? 5 : v < .001 ? 4 : 3) + '%', liso = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const dia = d => { const [a, m, x] = d.split('-').map(Number); return `${x} de ${['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][m - 1]} de ${a}`; };
const TIPO = {NORMAL: ['Normal', '#8f866f', 1], FIRE: ['Fogo', '#ea6a2a', 1], WATER: ['Água', '#3b7fe0'], GRASS: ['Planta', '#55a63f', 1], ELECTRIC: ['Elétrico', '#e8b718', 1], ICE: ['Gelo', '#5cc3d0', 1], FIGHTING: ['Lutador', '#b3371f'], POISON: ['Veneno', '#9447a5'], GROUND: ['Terra', '#a08a56', 1], FLYING: ['Voador', '#7f9be6', 1], PSYCHIC: ['Psíquico', '#ee4f86', 1], BUG: ['Inseto', '#92a51c', 1], ROCK: ['Pedra', '#a08b34', 1], GHOST: ['Fantasma', '#64519b'], DRAGON: ['Dragão', '#5b3fd0'], DARK: ['Sombrio', '#57463a'], STEEL: ['Aço', '#9a9ab4', 1], FAIRY: ['Fada', '#e07fc6', 1]};
const chip = t => `<span class="wk-t" style="--c:${TIPO[t][1]};--k:${TIPO[t][2] ? '#1a1015' : '#fff'}">${TIPO[t][0]}</span>`, chips = l => l.map(chip).join(' ');

/* ---------- Dados das espécies: o mesmo acerto que o jogo faz ao carregar ---------- */
let dados = null, cat = null;
function preparar(l) { if (dados) return; dados = l; l.forEach((d, i) => { d._i ??= i; if (d.shiny === '—') d.shiny = 'sim'; if (d.nv != null && d.onde.startsWith('não aparece')) d.nv = null; }); cat = H.catalogo(l); }
const fig = (n, g) => { const i = cat?.por[n]?._i; return i == null ? '' : `<i class="wk-s${g ? ' g' : ''}" aria-hidden="true" style="background-image:url(hd/n${i / 120 | 0}.webp);--x:${i % 12};--y:${i % 120 / 12 | 0}"></i>`; };
const nomeDe = n => `<span class="wk-n">${fig(n)}<b>${esc(cat.por[n].nome)}</b></span>`;

/* ---------- Texto: marcação curta de paginas.js ----------
   linha em branco separa parágrafos; ## e ### títulos; "- " e "1. " listas; | tabela |; "= " conta; "> " dica; "! " atenção; {{quadro}}; **negrito**; [[pagina]] ou [[pagina|texto]] */
const linha = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[([a-z0-9-]+)(?:\|(.+?))?\]\]/g, (_, id, t) => `<a href="#wiki" data-wk="${id}">${t || esc(pag(id)?.t || id)}</a>`);
const slug = s => 's-' + liso(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function texto(md) {
  const L = md.trim().split('\n').map(x => x.trim()), r = []; let i = 0; const junta = re => { const l = []; while (i < L.length && re.test(L[i])) l.push(L[i++].replace(re, '')); return l; };
  while (i < L.length) {
    const x = L[i]; if (!x) { i++; continue; } let m;
    if (m = x.match(/^\{\{([a-z]+)\}\}$/)) { r.push(`<div data-quadro="${m[1]}"></div>`); i++; }
    else if (m = x.match(/^(##+) (.+)$/)) { const n = m[1].length + 1; r.push(`<h${n}${n === 3 ? ` id="${slug(m[2])}"` : ''}>${linha(m[2])}</h${n}>`); i++; }
    else if (/^- /.test(x)) r.push('<ul>' + junta(/^- /).map(t => `<li>${linha(t)}</li>`).join('') + '</ul>');
    else if (/^\d+\. /.test(x)) r.push('<ol>' + junta(/^\d+\. /).map(t => `<li>${linha(t)}</li>`).join('') + '</ol>');
    else if (/^= /.test(x)) r.push('<div class="wk-k">' + junta(/^= /).map(linha).join('<br>') + '</div>');
    else if (/^> /.test(x)) r.push('<p class="wk-d">' + junta(/^> /).map(linha).join('<br>') + '</p>');
    else if (/^! /.test(x)) r.push('<p class="wk-d av">' + junta(/^! /).map(linha).join('<br>') + '</p>');
    else if (/^\|/.test(x)) { const t = junta(/^\|/).map(l => l.replace(/\|$/, '').split(/\|(?![^[\]]*\]\])/).map(c => linha(c.trim()))); r.push(`<div class="wk-r"><table><thead><tr>${t[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.slice(1).map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); }
    else { const l = []; while (i < L.length && L[i] && !/^(#|- |\d+\. |= |> |! |\||\{\{)/.test(L[i])) l.push(L[i++]); r.push(`<p>${linha(l.join(' '))}</p>`); }
  }
  return r.join('\n');
}
/* o que mudou em cada página, tirado das novidades do jogo: a data no topo e a lista no fim andam sozinhas */
function mudancas(id) { const r = []; for (const a of raiz.ATUALIZACOES || []) { const q = (raiz.WIKI_MUDANCAS[a.id] || '').split(' '); a.itens.forEach((x, i) => q[i] === id && r.push({data: a.data, ...x})); } return r; }
const lista = l => `<ul class="wk-m">${l.map(x => `<li><time datetime="${esc(x.data)}">${dia(x.data)}</time><b>${esc(x.titulo)}</b><span>${esc(x.texto)}</span></li>`).join('')}</ul>`;
const corpo = id => texto(pag(id).c({H, M, N: raiz.WIKI_N, nf, pc, dados, cat, TIPO}));
function pagina(id) {
  const p = pag(id), h = corpo(id), tit = [...h.matchAll(/<h3 id="([^"]+)">(.*?)<\/h3>/g)], m = mudancas(id), i = P.indexOf(p), viz = (q, r) => q ? `<a href="#wiki" data-wk="${q.id}"><small>${r}</small>${esc(q.t)}</a>` : '<span></span>', cor = TIPO[p.raca][1];
  return `<header class="wk-h" style="--c:${cor}"><div><small>${esc(G[p.g])}</small><h2 tabindex="-1">${esc(p.t)}</h2><p>${esc(p.r)}</p></div>${fig(p.pk, true)}</header>
  <div class="wk-x">${tit.length > 3 ? `<nav class="wk-i" aria-label="Nesta página">${tit.map(([, a, t]) => `<button data-ir="${a}">${t.replace(/<[^>]+>/g, '')}</button>`).join('')}</nav>` : ''}${h}
  ${m.length ? `<details class="wk-o"><summary>O que já mudou neste assunto (${m.length})</summary>${lista(m)}</details>` : ''}
  <nav class="wk-v" aria-label="Outras páginas">${viz(P[i - 1], 'Anterior')}${viz(P[i + 1], 'Próxima')}</nav></div>`;
}

/* ---------- Quadros montados com os dados do jogo ---------- */
/* tabela com busca, filtros e ordem. cols: [título, 'n' se é número]; linhas: {b: texto da busca, f: {filtro: valor}, c: [[valor para ordenar, html], ...]} */
function tabelao(el, {cols, linhas, dica, filtros = [], ord = null}) {
  let q = '', f = {}, o = ord, n = 40; linhas.forEach(l => { l.b = liso(l.b); });
  el.className = 'wk-q'; el.innerHTML = `<div class="wk-f"><input type="search" placeholder="${esc(dica)}" aria-label="${esc(dica)}" autocomplete="off">${filtros.map(([k, t, op]) => `<select data-k="${k}" aria-label="${esc(t)}"><option value="">${esc(t)}</option>${op.map(([v, r]) => `<option value="${esc(v)}">${esc(r)}</option>`).join('')}</select>`).join('')}</div><p class="wk-c" role="status"></p><div class="wk-r"><table><thead><tr>${cols.map((c, i) => `<th class="${c[1] || ''}"><button data-o="${i}">${c[0]}</button></th>`).join('')}</tr></thead><tbody></tbody></table></div><button class="wk-b" data-mais>Mostrar mais</button>`;
  const pinta = () => {
    let l = linhas.filter(x => (!q || x.b.includes(q)) && Object.entries(f).every(([k, v]) => !v || [].concat(x.f[k]).map(String).includes(v))); if (o) l = l.slice().sort((a, b) => { const x = a.c[o[0]][0], y = b.c[o[0]][0]; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'pt-BR')) * o[1]; });
    el.querySelector('tbody').innerHTML = l.slice(0, n).map(x => `<tr>${x.c.map((c, i) => `<td class="${cols[i][1] || ''}">${c[1] ?? (typeof c[0] === 'number' ? nf(c[0]) : esc(c[0]))}</td>`).join('')}</tr>`).join('');
    el.querySelector('.wk-c').textContent = l.length ? l.length === 1 ? '1 resultado' : `${nf(l.length)} resultados${l.length > n ? `, mostrando ${n}` : ''}` : 'Nada encontrado. Tente outra palavra ou tire um filtro.'; el.querySelector('[data-mais]').hidden = l.length <= n;
    el.querySelectorAll('th').forEach((h, i) => o?.[0] === i ? h.setAttribute('aria-sort', o[1] > 0 ? 'ascending' : 'descending') : h.removeAttribute('aria-sort'));
  };
  el.oninput = e => { if (e.target.matches('input')) { q = liso(e.target.value.trim()); n = 40; pinta(); } }; el.onchange = e => { if (e.target.dataset.k) { f[e.target.dataset.k] = e.target.value; n = 40; pinta(); } };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('mais' in b.dataset) n += 80; else if (b.dataset.o) o = o?.[0] === +b.dataset.o ? [o[0], -o[1]] : [+b.dataset.o, 1]; else return; pinta(); }); pinta();
}
const RACAS = Object.entries(TIPO).map(([k, v]) => [k, v[0]]), pedra = k => k + ' Stone', fraco = e => M.TIPOS.filter(t => M.mult(t, e.tipos) >= 2).sort((a, b) => M.mult(b, e.tipos) - M.mult(a, e.tipos));
const tabela = (cab, l) => `<div class="wk-r"><table><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${l.map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const linhaHunt = h => { const x = H.xpSelvagem(h.nv), o = H.ouroSelvagem(h.nv).total, p = cat.pedras(h.e); return {b: h.e.nome + ' ' + p.map(pedra).join(' '), f: {r: h.regiao, t: h.e.tipos}, c: [[h.nv], [h.e.nome, nomeDe(h.n)], [TIPO[h.e.tipos[0]][0], chips(h.e.tipos)], [h.regiao], [x], [o], [p.map(pedra).join(' e ')], [cat.chancePedra(h.e), pc(cat.chancePedra(h.e))]]}; };
const COLH = [['Nível', 'n'], ['Hunt'], ['Raças'], ['Região'], ['XP', 'n'], ['Ouro', 'n'], ['Pedra'], ['Chance', 'n']];
const QUADROS = {
  iniciais: el => { el.innerHTML = tabela(['Pokémon', 'Raças', 'Bate forte em', 'É fraco contra'], H.INICIAIS.map(n => { const e = cat.por[n]; return [nomeDe(n), chips(e.tipos), chips(M.TIPOS.filter(t => e.tipos.some(a => M.mult(a, [t]) === 2))) || 'Nenhuma', chips(fraco(e))]; })); },
  hunts: el => tabelao(el, {cols: COLH, dica: 'Nome do pokémon ou da pedra', ord: [0, 1], filtros: [['r', 'Todas as regiões', H.REGIOES.map(r => [r[0], r[0]])], ['t', 'Todas as raças', RACAS]], linhas: cat.hunts.map(linhaHunt)}),
  outland: el => tabelao(el, {cols: COLH.filter((_, i) => i !== 3), dica: 'Nome do pokémon ou da pedra', ord: [0, 1], filtros: [['t', 'Todas as raças', RACAS]], linhas: cat.hunts.filter(h => h.regiao === 'Outland').map(h => { const l = linhaHunt(h); l.c.splice(3, 1); return l; })}),
  evolucoes: el => tabelao(el, {cols: [['De'], ['Para'], ['Nível', 'n'], ['Pedra']], dica: 'Nome do pokémon ou da pedra', filtros: [['t', 'Todas as raças', RACAS]], linhas: dados.flatMap(d => cat.evolucoes({n: d.n}).map(v => ({b: `${d.nome} ${cat.por[v.n].nome} ${pedra(v.pedra)}`, f: {t: d.tipos}, c: [[d.nome, nomeDe(d.n)], [cat.por[v.n].nome, nomeDe(v.n)], [v.nivel], [pedra(v.pedra)]]})))}),
  megas: el => tabelao(el, {cols: [['Forma Mega'], ['Vem de'], ['Raças'], ['Soma base', 'n'], ['Antes', 'n']], dica: 'Nome do pokémon', filtros: [['t', 'Todas as raças', RACAS]], linhas: Object.entries(cat.megas).flatMap(([b, l]) => l.map(n => { const e = cat.por[n], a = cat.por[b]; return {b: e.nome + ' ' + a.nome, f: {t: e.tipos}, c: [[e.nome, nomeDe(n)], [a.nome], [TIPO[e.tipos[0]][0], chips(e.tipos)], [e.total], [a.total]]}; }))}),
  bosses: el => tabelao(el, {cols: [['Boss'], ['Região'], ['Nível', 'n'], ['Raças'], ['Fraco contra'], ['Vida', 'n'], ['XP', 'n'], ['Prêmio']], dica: 'Nome do boss ou do prêmio', ord: [2, 1], filtros: [['r', 'Todas as regiões', H.TRIOS.map(t => [t[0], t[0]])], ['p', 'Todos os prêmios', H.PREMIOS.map(p => [p.id, p.nome])]],
    linhas: Object.values(H.BOSSES).map(b => { const e = cat.por[b.n], q = H.premioBoss(b.n), s = M.stats(e, {iv: Array(6).fill(H.BOSS.iv), ref: null, q: 1, pot: 1, semLenda: true}, b.nv), vida = Math.round(M.hpCombate(s[0]) * H.BOSS.vida * H.BOSS.dificuldade), xp = Math.round(H.xpSelvagem(b.nv) * H.BOSS.xp); return {b: `${e.nome} ${q.nome} ${b.trio}`, f: {r: b.regiao, p: q.id}, c: [[e.nome, nomeDe(b.n)], [b.regiao], [b.nv], [TIPO[e.tipos[0]][0], chips(e.tipos)], [fraco(e).length, chips(fraco(e))], [vida], [xp], [q.nome, q.l.map(([k, c]) => `${esc(H.ITENS[k].nome)}: <b>${pc(c)}</b>`).join('<br>')]]}; })}),
  golpes: el => { const m = new Map(); for (const d of dados) for (const g of d.golpes) { const k = g[0] + g[5]; m.has(k) ? m.get(k).q++ : m.set(k, {g, q: 1}); }
    tabelao(el, {cols: [['Golpe'], ['Raça'], ['Jeito'], ['Poder', 'n'], ['Recarga', 'n'], ['Quem tem', 'n']], dica: 'Nome do golpe', ord: [3, -1], filtros: [['t', 'Todas as raças', RACAS], ['j', 'Físico e especial', [['F', 'Só físicos'], ['E', 'Só especiais']]]], linhas: [...m.values()].map(({g, q}) => ({b: g[0], f: {t: g[5], j: g[4]}, c: [[g[0], `<b>${esc(g[0])}</b>`], [TIPO[g[5]][0], chip(g[5])], [g[4] === 'F' ? 'Físico' : 'Especial'], [g[2]], [g[3], nf(g[3], 1) + ' s'], [q]]}))}); },
  racas: el => { const T = M.TIPOS, v = m => m === 2 ? ['2', '×2'] : m === .5 ? ['m', '½'] : m === 0 ? ['z', '0'] : ['', ''];
    el.innerHTML = `<div class="wk-r wk-tr"><table><thead><tr><th>Ataque ↓ Defesa →</th>${T.map(t => `<th>${chip(t)}</th>`).join('')}</tr></thead><tbody>${T.map(a => `<tr><th>${chip(a)}</th>${T.map(d => { const [c, x] = v(M.mult(a, [d])); return `<td class="x${c}" title="${TIPO[a][0]} em ${TIPO[d][0]}: ×${nf(M.mult(a, [d]), 1)}">${x}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`; },
  captura: el => tabelao(el, {cols: [['Pokémon'], ['Hunt nível', 'n'], ['Chega no nível', 'n'], ...H.doTipo('bola').map(k => [H.ITENS[k].nome, 'n'])], dica: 'Nome do pokémon', ord: [1, 1], filtros: [['r', 'Todas as regiões', H.REGIOES.map(r => [r[0], r[0]])], ['t', 'Todas as raças', RACAS]], linhas: cat.hunts.map(h => ({b: h.e.nome, f: {r: h.regiao, t: h.e.tipos}, c: [[h.e.nome, nomeDe(h.n)], [h.nv], [Math.min(cat.nascer(h.e), h.nv)], ...H.doTipo('bola').map(k => { const c = cat.chance(h.e, k); return [c, nf(c * 100, 2) + '%']; })]}))}),
  passivas: el => { const m = new Map(); for (const d of dados) if (d.passiva) (m.get(d.passiva[0]) || m.set(d.passiva[0], {p: d.passiva, l: []}).get(d.passiva[0])).l.push(d);
    el.innerHTML = [...m].sort((a, b) => a[0].localeCompare(b[0])).map(([k, {p, l}]) => `<section class="wk-p"><h4>${esc(k)}</h4><p><b>Quando:</b> ${esc(p[1])}.</p><p>${esc(p[2]).replace(/pokemon/g, 'pokémon').replace(/(\d)\.(\d)/g, '$1,$2').replace(/ — /g, ', ')}</p><details><summary>${l.length === 1 ? 'O único que tem' : `Os ${l.length} que têm`}</summary><p>${l.map(d => esc(d.nome)).join(', ')}.</p></details></section>`).join(''); },
  historico: el => { el.innerHTML = [...new Set((raiz.ATUALIZACOES || []).map(a => a.data))].sort().reverse().map((d, i) => { const l = raiz.ATUALIZACOES.filter(a => a.data === d).flatMap(a => a.itens); return `<details class="wk-o"${i ? '' : ' open'}><summary>${dia(d)} (${l.length})</summary><ul class="wk-m">${l.map(x => `<li><b>${esc(x.titulo)}</b><span>${esc(x.texto)}</span></li>`).join('')}</ul></details>`; }).join(''); }
};
raiz.WikiTexto = {preparar, pagina, texto, quadros: Object.keys(QUADROS)}; if (typeof document === 'undefined') return;   // atualizar.js confere as páginas sem tela

/* ---------- Tela ---------- */
let el = null, atual = '', indice = null;
function monta(e) {
  el = e; el.classList.add('wk-w'); el.innerHTML = `<div class="wk"><aside class="wk-a"><div class="wk-bu"><input type="search" placeholder="Buscar na Wiki" aria-label="Buscar na Wiki" autocomplete="off"></div><nav aria-label="Assuntos da Wiki"></nav></aside><article class="wk-pg" tabindex="-1"></article></div>`;
  menu(''); el.querySelector('.wk-bu input').addEventListener('input', ev => menu(ev.target.value)); el.addEventListener('click', clique);
}
/* busca no texto inteiro das páginas: título primeiro, depois quem mais fala do assunto */
function acharPaginas(q) {
  indice ??= P.map(p => ({p, t: liso(p.t + ' ' + p.r), x: corpo(p.id).replace(/<div data-quadro[^>]*><\/div>/g, '').replace(/<\/t[dh]>/g, ', ').replace(/<[^>]+>/g, ' ').replace(/ +,/g, ',').replace(/&#39;/g, "'").replace(/&#\d+;/g, ' ').replace(/\s+/g, ' ')})); const w = liso(q).split(/\s+/).filter(Boolean);
  return indice.map(i => { const x = i.l ??= liso(i.x); if (!w.every(k => x.includes(k) || i.t.includes(k))) return null; const k = w.find(k => x.includes(k)), a = k ? x.indexOf(k) : -1; return {p: i.p, v: w.reduce((s, k) => s + (liso(i.p.t).includes(k) ? 100 : i.t.includes(k) ? 30 : 0) + Math.min(20, x.split(k).length - 1), 0), s: a < 0 ? '' : (a > 30 ? '…' : '') + i.x.slice(Math.max(0, a - 30), a + 60) + '…'}; }).filter(Boolean).sort((a, b) => b.v - a.v);
}
function menu(q) {
  const n = el.querySelector('.wk-a nav'); q = q.trim();
  if (q.length > 1) { const l = acharPaginas(q); n.innerHTML = l.length ? l.map(({p, s}) => `<a href="#wiki" data-wk="${p.id}"${p.id === atual ? ' aria-current="page"' : ''}>${esc(p.t)}<small>${esc(s)}</small></a>`).join('') : '<p class="wk-z">Nada encontrado. Tente uma palavra só, como shiny ou pedra.</p>'; return; }
  n.innerHTML = Object.entries(G).map(([g, t]) => `<h3>${esc(t)}</h3>${P.filter(p => p.g === g).map(p => `<a href="#wiki" data-wk="${p.id}"${p.id === atual ? ' aria-current="page"' : ''}>${esc(p.t)}</a>`).join('')}`).join('');
}
function ir(id, foco) {
  if (!pag(id)) id = P[0].id; atual = id; const a = el.querySelector('.wk-pg'); a.innerHTML = `<button class="wk-vo" data-indice>Todos os assuntos</button>${pagina(id)}`; for (const q of a.querySelectorAll('[data-quadro]')) QUADROS[q.dataset.quadro](q);
  a.scrollTop = 0; el.querySelector('.wk').classList.add('lendo'); for (const x of el.querySelectorAll('.wk-a [data-wk]')) { if (x.dataset.wk === id) { x.setAttribute('aria-current', 'page'); x.scrollIntoView({block: 'nearest'}); } else x.removeAttribute('aria-current'); }
  if (foco) a.querySelector('h2').focus({preventScroll: true});
}
function clique(ev) {
  const x = ev.target.closest('[data-wk],[data-ir],[data-indice]'); if (!x || ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault();
  if (x.dataset.wk) ir(x.dataset.wk, true); else if (x.dataset.ir) document.getElementById(x.dataset.ir)?.scrollIntoView({block: 'start'}); else { el.querySelector('.wk').classList.remove('lendo'); el.querySelector('.wk-a [aria-current]')?.scrollIntoView({block: 'center'}); }
}
const estreita = () => el.clientWidth < 700;
{
  let quer = ''; const mostra = () => { if (quer) { ir(quer, true); quer = ''; } else if (!atual && !estreita()) ir(P[0].id); };
  (raiz.JANELAS ??= []).push({id: 'wiki', titulo: 'Wiki', nome: 'a Wiki', abrir(e, D) { preparar(D.dados); monta(e); }, mostrar: mostra});
  raiz.Wiki = {abrir(id) { quer = pag(id) ? id : ''; if (location.hash === '#wiki') { if (el) mostra(); } else location.hash = 'wiki'; }};
}
})(typeof window === 'undefined' ? globalThis : window);
