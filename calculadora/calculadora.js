/* Calculadora Pokémon: janela #calculadora (window.JANELAS, ver index.html). Só tela: não mexe no progresso, no motor nem no servidor.
   Todas as contas de stats, nota, poder e vida vêm de PvPMotor. Aqui só há a divisão da nota por origem e o duelo 1x1.
   window.Calculadora.com(p, 'calc' | 'comp'): abre já preenchida com um pokémon do jogador. Carregar depois dos motores e antes do script principal. */
(function () {
'use strict';
const M = window.PvPMotor, H = window.HuntMotor; if (!M || !H) return;
const ST = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'], COR = ['#b7adb3', '#6ccb70', '#35a7f2', '#bd6cf7', '#f8bf3d'], NIVEL = 1000000, GLITCH = '#ffb53d', DUELOS = 300;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = (v, d) => Number(v).toLocaleString('pt-BR', {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0});
const curto = v => v < 1e5 ? nf(v) : v < 1e6 ? nf(v / 1e3, 1) + ' mil' : v < 1e9 ? nf(v / 1e6, 1) + ' mi' : nf(v / 1e9, 1) + ' bi';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), seis = v => Array(6).fill(v), novo = n => ({n, nivel: 100, iv: seis(16), ref: seis(0), q: 1.2, pot: 1, shiny: false, z: '', zFis: false, zIni: false});
let DEX, cat, el, aba = 'calc', L = [novo(6), novo(9)], quadro = 0, escolha = null;
const esp = p => cat.por[p.n], nota = (p, e) => M.nota(e || esp(p), p), cor = v => v == null ? GLITCH : M.COR_NOTA[M.faixa(v)], nome = p => (p.shiny ? '✨ Shiny ' : '') + esp(p).nome, refs = p => M.soma(p.ref);
const $ = s => el.querySelector(s);

/* ---------- Contas próprias da janela ---------- */
/* De onde vem a nota: quanto cada parte do nascimento acrescenta desde o pior nascimento possível da espécie. Como a ordem muda o tamanho
   de cada passo, vale a média de todas as ordens; assim as partes somam exatamente a nota. 'base' é o que a linhagem já garante. */
function partes(p) {
  const e = esp(p), pior = {iv: seis(1), q: .8, pot: 1, shiny: false, ref: seis(0)}, K = ['iv', 'q', 'pot', 'shiny', 'ref'], v = [], fat = [1, 1, 2, 6, 24, 120];
  for (let m = 0; m < 32; m++) { const x = {...pior}; K.forEach((k, i) => { if (m >> i & 1) x[k] = p[k]; }); v[m] = M.nota(e, x); }
  const bits = m => { let c = 0; for (; m; m >>= 1) c += m & 1; return c; }, r = {base: v[0]};
  K.forEach((k, i) => { let s = 0; for (let m = 0; m < 32; m++) if (!(m >> i & 1)) { const c = bits(m); s += fat[c] * fat[4 - c] / 120 * (v[m | 1 << i] - v[m]); } r[k] = s; });
  return r;
}
/* Últimas formas que ele ainda alcança e as Megas do caminho */
function futuro(p) {
  const e = esp(p); if (p.n > 1025) return [[], []];
  const fi = k => k > 1025 ? [] : cat.filhos[k] || [], todas = [p.n]; for (let l = [p.n]; (l = l.flatMap(fi)).length;) todas.push(...l);
  return [todas.filter(k => k !== p.n && !fi(k).length), todas.flatMap(k => cat.megas[k] || [])];
}
/* Duelo de desgaste: os dois parados, frente a frente, até um cair. Usa a tabela de raças, o bônus de mesma raça, a recarga, a pausa entre golpes e a
   sorte do dano (85% a 100%) do PvP. Sem passivas, sem tabuleiro e sem encolher o nível. O sorteio tem semente fixa: a mesma dupla dá sempre o mesmo resultado. */
function lado(p, o) {
  const e = esp(p), oe = esp(o), s = M.stats(e, p, p.nivel), d = M.stats(oe, o, o.nivel), des = 1 - M.desconto(e, p.iv[5]) / 100;
  const bate = (nm, pod, fis, t, rec, z) => { const ef = M.mult(t, oe.tipos), stab = e.tipos.includes(t); return {nome: nm, tipo: t, fis, rec, z, ef, stab, v: ef ? ((2 * p.nivel / 5 + 2) * pod * Math.max(1, s[fis ? 1 : 3]) / Math.max(1, d[fis ? 2 : 4]) / 50 + 2) * (stab ? 1.5 : 1) * ef : 0}; };
  const g = e.golpes.filter(x => x[2] && x[1] <= p.nivel).map(x => bate(x[0], x[2], x[4] === 'F', x[5], x[3] * 1000 * des));
  if (p.z) g.push(bate('Z-move', p.zIni ? 900 : 1800, p.zFis, p.z, 60000 * des, true));
  const tb = e.tipos.find(t => M.mult(t, oe.tipos) > 0); if (tb) g.push(bate('Investida', 30, true, tb, 2000 - 10 * p.iv[5]));
  const l = g.filter(x => x.v > 0).sort((a, b) => b.v - a.v), basico = l.findIndex(x => x.nome === 'Investida'); if (basico >= 0) l.push(...l.splice(basico, 1));   // a Investida só entra com o resto recarregando
  return {vida: M.hpCombate(s[0]), pausa: Math.max(400, 900 - 10 * p.iv[5]), golpes: l};
}
function duelar(a, b) {
  const X = [lado(a, b), lado(b, a)], rnd = M.semente(20261230), r = {X, vit: [0, 0], emp: 0, tempo: 0, sobra: [0, 0]}, TETO = 36e5;
  if (!X[0].golpes.length && !X[1].golpes.length) return {...r, nada: true};
  for (let k = 0; k < DUELOS; k++) {
    const hp = [X[0].vida, X[1].vida], prox = [0, 0], pronto = X.map(x => x.golpes.map(() => 0)); let t = 0;
    while (hp[0] > 0 && hp[1] > 0) {
      const i = prox[0] === prox[1] ? +(rnd() < .5) : +(prox[1] < prox[0]); t = prox[i]; if (t >= TETO) break;
      const x = X[i], q = pronto[i], j = x.golpes.findIndex((_, n) => q[n] <= t);
      if (j < 0) { prox[i] = x.golpes.length ? Math.max(t + 1, Math.min(...q)) : TETO; continue; }
      hp[1 - i] -= Math.max(1, Math.floor(x.golpes[j].v * (.85 + rnd() * .15) + .5)); q[j] = t + x.golpes[j].rec; prox[i] = t + x.pausa;
    }
    const f = [hp[0] / X[0].vida, hp[1] / X[1].vida], w = f[0] > f[1] ? 0 : f[1] > f[0] ? 1 : -1; r.tempo += t / DUELOS;
    if (w < 0) r.emp++; else { r.vit[w]++; r.sobra[w] += f[w]; }
  }
  r.sobra = r.sobra.map((s, i) => r.vit[i] ? s / r.vit[i] : 0); return r;
}

/* ---------- Formulário de um pokémon ---------- */
const figura = (n, sh) => `<span class="ca-f">${DEX.sprite(cat.por[n], sh)}</span>`;
function formulario(i) {
  const p = L[i], e = esp(p), tem = M.temShiny(e), racas = p.z && !e.tipos.includes(p.z) ? [p.z, ...e.tipos] : e.tipos;
  return `<form class="ca-fo" data-i="${i}" style="${DEX.cor(e)}" autocomplete="off">
    <button type="button" class="ca-es" data-es>${figura(p.n, p.shiny)}<span><strong>${esc(nome(p))}</strong><span class="ty">${e.tipos.map(DEX.etiqueta).join('')}</span></span><b>Trocar</b></button>
    <div class="ca-l"><label for="ca-n${i}">Nível</label><input id="ca-n${i}" type="number" data-k="nivel" min="1" max="${NIVEL}" value="${p.nivel}" inputmode="numeric"></div>
    <div class="ca-l r"><label for="ca-q${i}">Qualidade</label><input type="range" data-k="q" min="0.8" max="1.8" step="0.001" value="${p.q}" aria-label="Qualidade, de 0,8 a 1,8"><input id="ca-q${i}" type="number" data-k="q" min="0.8" max="1.8" step="0.001" value="${p.q}" inputmode="decimal"></div>
    <div class="ca-l"><span>Potência</span><div class="ca-se" role="group" aria-label="Potência">${COR.map((c, k) => `<button type="button" data-pot="${k + 1}" style="--k:${c}" aria-pressed="${p.pot === k + 1}">P${k + 1}</button>`).join('')}</div></div>
    <div class="ca-l"><span>Shiny</span><button type="button" class="ca-sh" data-sh aria-pressed="${p.shiny}" ${tem ? '' : 'disabled'}>${tem ? p.shiny ? '✨ Sim' : 'Não' : 'Não tem forma shiny'}</button></div>
    <fieldset><legend>IV e refino <output data-soma></output></legend><div class="ca-iv"><small></small><small></small><small>IV</small><small>Refino</small>${ST.map((s, k) => `<span>${s}</span><input type="range" data-k="iv" data-j="${k}" min="1" max="32" value="${p.iv[k]}" aria-label="IV de ${s}"><input type="number" data-k="iv" data-j="${k}" min="1" max="32" value="${p.iv[k]}" aria-label="IV de ${s}, de 1 a 32" inputmode="numeric">${k < 5 ? `<input type="number" data-k="ref" data-j="${k}" min="0" max="100" value="${p.ref[k]}" aria-label="Refino de ${s}" inputmode="numeric">` : '<small>fixo</small>'}`).join('')}</div>
      <div class="ca-at"><button type="button" data-iv="1">Todos em 1</button><button type="button" data-iv="16">Todos em 16</button><button type="button" data-iv="32">Todos em 32</button></div></fieldset>
    ${aba === 'comp' ? `<div class="ca-l"><label for="ca-z${i}">Z-move</label><select id="ca-z${i}" data-z><option value="">Sem Z-move</option>${racas.flatMap(t => [[t, 0], [t, 1]]).map(([t, m]) => `<option value="${t}:${m}" ${p.z === t && +p.zIni === m ? 'selected' : ''}>${DEX.tipos[t][0]}${m ? ', do inicial (metade)' : ''}</option>`).join('')}</select></div>${p.z ? `<div class="ca-l"><span>Categoria</span><div class="ca-se" role="group" aria-label="Categoria do Z-move"><button type="button" data-fis="1" aria-pressed="${p.zFis}">Físico<em data-ma="1"></em></button><button type="button" data-fis="" aria-pressed="${!p.zFis}">Especial<em data-ma=""></em></button></div></div>` : ''}` : ''}</form>`;
}
function tela() {
  if (!el || !cat) return;
  el.innerHTML = `<div class="ca-ab" role="group" aria-label="O que calcular">${[['calc', 'Calcular Pokémon'], ['comp', 'Comparar Pokémons']].map(([k, t]) => `<button class="b ${k === aba ? '' : 'off'}" data-aba="${k}" aria-pressed="${k === aba}">${t}</button>`).join('')}</div>
    ${aba === 'calc' ? `<div class="ca-g">${formulario(0)}<div id="ca-r" class="ca-r"></div></div>` : `<div id="ca-r" class="ca-re2"></div><div class="ca-2">${formulario(0)}${formulario(1)}</div>`}`;
  pinta();
}
/* refaz só um formulário e devolve o foco ao mesmo botão */
function refaz(i, foco) { $(`.ca-fo[data-i="${i}"]`).outerHTML = formulario(i); if (foco) $(`.ca-fo[data-i="${i}"] ${foco}`)?.focus({preventScroll: true}); pinta(); }
function pinta() {
  if (!el) return;
  for (const f of el.querySelectorAll('.ca-fo')) { const p = L[+f.dataset.i], s = M.stats(esp(p), p, p.nivel); f.querySelector('[data-soma]').textContent = `${M.soma(p.iv)} de 192${refs(p) ? `, +${refs(p)}` : ''}`; for (const m of f.querySelectorAll('[data-ma]')) m.textContent = s[1] !== s[3] && (s[1] > s[3]) === !!m.dataset.ma ? ' maior' : ''; }
  $('#ca-r').innerHTML = aba === 'calc' ? resultado(L[0]) : comparacao(L[0], L[1]);
}
const logo = () => { if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; pinta(); }); };

/* ---------- Aba Calcular ---------- */
const linha = (t, f, v, x, c) => `<li${c ? ` style="--k:${c}"` : ''}><span>${t}</span><i><u style="width:${(lim(f, 0, 1) * 100).toFixed(1)}%"></u></i><b>${v}</b><small>${x || ''}</small></li>`;
function resultado(p) {
  const e = esp(p), n = nota(p), s = M.stats(e, p, p.nivel), fx = M.faixa(n), k = cor(n), len = M.lendario(e), mult = M.POT[p.pot - 1] * (p.shiny ? 3 : 1) * (len ? 4 : 1);
  const s0 = M.stats(e, {...p, ref: null, semLenda: true}, 100), tot = M.soma(s0), o = ST.map((_, i) => i).sort((a, b) => s0[b] - s0[a]), falta = Math.max(.001, Math.ceil((fx + 1 - n) * 1000 - 1e-6) / 1000);
  let de = ''; if (n != null) { const v = partes(p), t = n || 1, l = [['IV', v.iv], ['Qualidade', v.q], ['Potência', v.pot], ['Shiny', v.shiny], ...(refs(p) ? [['Refino', v.ref]] : []), ...(v.base > 0 ? [['Evolução', v.base]] : [])], mx = Math.max(...l.map(x => x[1]), .001);
    de = `<section><h3>De onde vem a nota</h3><ul class="ca-ba">${l.map(([a, b]) => linha(a, b / mx, nf(b, 2), nf(b / t * 100) + '%')).join('')}</ul><p class="nt">Pontos que cada parte soma, a partir do pior nascimento da espécie.${v.base > 0 ? ' Evolução é o mínimo que toda forma evoluída já garante.' : ''}</p></section>`; }
  const [fim, meg] = futuro(p), card = (d, mega) => { const pode = !p.shiny || M.temShiny(cat.por[d]), v = nota(p, cat.por[d]); return `<div style="--k:${cor(v)}">${figura(d, p.shiny && pode)}<strong>${esc(cat.por[d].nome)}</strong>${!pode ? '<small>Sem forma shiny, então shiny não evolui para ele</small>' : v == null ? '<b class="ca-gl">GLITCH</b>' : `<b>${nf(v, 3)}</b><small>${M.FAIXAS[M.faixa(v)]}</small>`}</div>`; };
  const pot = (t, l, x) => l.length ? `<section><h3>${t}</h3><div class="ca-ev">${l.map(d => card(d)).join('')}</div>${x ? `<p class="nt">${x}</p>` : ''}</section>` : '';
  return `<div class="ca-pa" style="--luz:${k};${DEX.cor(e)}"><div class="ca-lu">${DEX.sprite(e, p.shiny)}</div><div class="ca-no"><h3>${esc(nome(p))}${refs(p) ? ` <u>+${refs(p)}</u>` : ''}</h3>${n == null ? '<p class="ca-gl g">INESTIMÁVEL</p><p>Lendários e míticos valem ×4 em tudo e passam do topo da régua, por isso não têm nota.</p>' : `<p class="ca-n">${nf(n, 3)} <small>de 10</small></p><p><strong>${M.FAIXAS[fx]}</strong>${fx < 9 ? `. Faltam ${nf(falta, 3)} para ${M.FAIXAS[fx + 1]}.` : n >= 10 ? '. É o topo da régua.' : '. É a faixa mais alta.'}</p>`}
      <div class="ca-re" aria-hidden="true">${M.COR_NOTA.map((c, i) => `<i style="--c:${c}" class="${i <= fx ? 'on' : ''}"></i>`).join('')}${n == null ? '' : `<b style="left:${n * 10}%"></b>`}</div></div></div>
    <div class="ca-sc" style="--k:${k}">${de}
    <section><h3>Peso de cada stat na nota</h3><ul class="ca-ba">${o.map(i => linha(ST[i], s0[i] / s0[o[0]], nf(s0[i]), nf(s0[i] / tot * 100) + '%')).join('')}</ul><p class="nt">${ST[o[0]]} é o que mais pesa: IV alto nele vale mais. Conta no nível 100, sem refino.</p></section>
    <section class="ca-in"><h3>Em combate, no nível ${nf(p.nivel)}</h3><div class="ca-co"><p>Multiplicador<b>×${nf(mult, mult % 1 ? 2 : 0)}</b></p><p>Vida em combate<b>${curto(M.hpCombate(s[0]))}</b></p><p>Poder no ranking<b>${curto(M.ranking(e, p, p.nivel))}</b></p></div><div class="ca-st">${ST.map((x, i) => `<p>${x}<b>${curto(s[i])}</b></p>`).join('')}</div></section>
    ${pot('Potencial na evolução final', fim)}${pot('Potencial na megaevolução', meg, p.shiny ? 'Pokémon shiny precisa da Shiny Mega Stone.' : '')}</div>`;
}

/* ---------- Aba Comparar ---------- */
function comparacao(a, b) {
  const r = duelar(a, b), P = [a, b], pc = r.vit.map(v => v / DUELOS * 100), w = r.nada || r.vit[0] === r.vit[1] ? -1 : +(r.vit[1] > r.vit[0]), igual = nome(a) === nome(b), quem = i => esc(nome(P[i])) + (igual ? i ? ' da direita' : ' da esquerda' : ''), pct = v => nf(v, v % 1 && (v > 99 || v < 1) ? 1 : 0) + '%';
  const seg = r.tempo / 1000, dur = seg < 60 ? `${nf(seg, seg < 10 ? 1 : 0)} s` : `${nf(seg / 60, 1)} min`;
  const card = i => { const p = P[i], e = esp(p), n = nota(p), x = r.X[i], g = x.golpes.reduce((m, y) => !m || y.v > m.v ? y : m, null), dano = g && Math.max(1, g.v * .925), v = r.X[1 - i].vida;
    return `<div class="ca-la ${w === i ? 've' : ''}" style="${DEX.cor(e)}"><div class="ca-lu">${DEX.sprite(e, p.shiny)}</div><div><p>Nota <b style="color:${cor(n)}">${n == null ? 'GLITCH' : nf(n, 3)}</b></p><p>Vida <b>${curto(x.vida)}</b></p><p>Poder <b>${curto(M.ranking(e, p, p.nivel))}</b></p></div>
      <div class="ca-gp">${g ? `${DEX.icone(g.tipo)}<p><strong>${esc(g.nome)}</strong>${g.fis ? 'Físico' : 'Especial'}, ×${nf(g.ef, g.ef % 1 ? (g.ef < .5 ? 2 : 1) : 0)} no alvo${g.stab ? ', com bônus de raça' : ''}<br>Tira ${curto(dano)} por golpe, ${dano >= v ? 'a vida inteira' : pct(dano / v * 100) + ' da vida'}</p>` : '<p>Nenhum golpe dele machuca o outro.</p>'}</div></div>`; };
  return `<div class="ca-du"><h3>${r.nada ? 'Nenhum consegue machucar o outro' : w < 0 ? 'Empate: qualquer um pode vencer' : `${quem(w)} vence ${pct(pc[w])} dos duelos`}</h3>
    <div class="ca-pl"><b>${pct(pc[0])}</b><div>${[0, 1].map(i => `<i class="${w === i ? 've' : ''}" style="width:${r.nada ? 50 : pc[i] + r.emp / DUELOS * 50}%;--k:${i ? '#5aa9ff' : '#ff9a4a'}"></i>`).join('')}</div><b>${pct(pc[1])}</b></div></div>
    <div class="ca-ve">${card(0)}${card(1)}</div>
    <p class="nt">${r.nada ? '' : `${seg < .5 ? 'Decidido no primeiro golpe' : `Luta de ${dur} em média`}${w < 0 ? '' : `, e o vencedor termina com ${nf(r.sobra[w] * 100)}% da vida`}. `}São ${DUELOS} duelos de um contra um, sem passivas e sem tabuleiro. No PvP o resultado pode mudar.</p>`;
}

/* ---------- Escolher a espécie ou um dos seus ---------- */
const plano = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function meus() { const S = window.Hunt?._j?.S; return S ? [...S.time, ...S.depot].filter(p => cat.por[p.n]) : []; }
const copia = p => { const e = cat.por[p.n], z = H.zDe(p, e); return {n: p.n, nivel: lim(H.nivel(p.xp), 1, NIVEL), iv: p.iv.slice(), ref: p.ref.slice(), q: p.q, pot: p.pot, shiny: !!p.shiny, z: z ? z.tipo : '', zFis: !!z?.fis, zIni: !!z && !p.z}; };
function escolher(i) {
  let de = 'todos', busca = ''; const d = escolha = document.createElement('dialog'); d.className = 'win ca-d'; d.setAttribute('aria-label', 'Escolher pokémon');
  d.innerHTML = '<header class="jb"><h2>Escolher pokémon</h2><button class="b off sq" data-x aria-label="Fechar">✕</button></header><div class="ca-bu"><input type="search" placeholder="Nome ou número" aria-label="Buscar por nome ou número"><div class="ca-se" role="group" aria-label="De onde"><button data-de="todos">Todas as espécies</button><button data-de="meus">Meus pokémons</button></div></div><div class="ca-li"></div>';
  const lista = () => { for (const b of d.querySelectorAll('[data-de]')) b.setAttribute('aria-pressed', b.dataset.de === de); const q = plano(busca.trim()), ok = e => !q || plano(e.nome).includes(q) || String(e.n) === q.replace(/^#/, ''), MAX = 60;
    const m = de === 'meus' ? meus() : null, l = m ? m.map((p, k) => [cat.por[p.n], p, k]).filter(x => ok(x[0])).sort((a, b) => a[2] < 7 && b[2] < 7 ? 0 : b[1].xp - a[1].xp) : DEX.dados.filter(ok).map(e => [e]);
    d.querySelector('.ca-li').innerHTML = l.length ? l.slice(0, MAX).map(([e, p]) => `<button data-n="${e.n}" ${p ? `data-id="${esc(p.id)}"` : ''}>${figura(e.n, p?.shiny)}<span><strong>${p?.shiny ? '✨ Shiny ' : ''}${esc(e.nome)}</strong><small>${p ? `Nv ${nf(H.nivel(p.xp))}, P${p.pot}, IV ${M.soma(p.iv)}` : e.tipos.map(t => DEX.tipos[t][0]).join(' e ')}</small></span></button>`).join('') + (l.length > MAX ? `<p class="nt">Mostrando ${MAX} de ${nf(l.length)}. Escreva o nome para achar os outros.</p>` : '') : `<p class="nt">${m && !m.length ? 'Você ainda não tem pokémons. Escolha o seu inicial na Hunt.' : 'Nenhum pokémon com esse nome.'}</p>`; };
  d.querySelector('input').oninput = x => { busca = x.target.value; lista(); };
  d.onclick = x => { if (x.target === d) return d.close(); const b = x.target.closest('button'); if (!b) return; const D = b.dataset;
    if ('x' in D) d.close(); else if (D.de) { de = D.de; lista(); d.querySelector('input').focus(); }
    else if (D.n) { const p = D.id && meus().find(p => p.id === D.id); if (p) L[i] = copia(p); else { const e = cat.por[D.n]; L[i] = {...L[i], n: e.n, shiny: L[i].shiny && M.temShiny(e), z: '', zFis: e.stats[1] > e.stats[3], zIni: false}; } d.close(); refaz(i); } };
  d.onclose = () => { d.remove(); escolha = null; $(`.ca-fo[data-i="${i}"] [data-es]`)?.focus({preventScroll: true}); };
  document.body.append(d); lista(); d.showModal(); d.querySelector('input').focus();
}
addEventListener('hashchange', () => escolha?.close());

/* ---------- Toques ---------- */
function mexeu(x) {
  const t = x.target, f = t.closest('.ca-fo'), k = t.dataset.k; if (!f || !k) return; const p = L[+f.dataset.i], j = t.dataset.j, fim = x.type === 'change';
  const [a, b] = {nivel: [1, NIVEL], q: [.8, 1.8], iv: [1, 32], ref: [0, 100]}[k], v = t.value === '' ? NaN : +t.value, c = Number.isFinite(v) ? lim(k === 'q' ? Math.round(v * 1000) / 1000 : Math.round(v), a, b) : null;
  if (c != null) { if (j == null) p[k] = c; else p[k][j] = c; }
  const agora = j == null ? p[k] : p[k][j];   // enquanto a pessoa digita, só o par é acertado; ao sair do campo, ele também
  for (const o of f.querySelectorAll(`[data-k="${k}"]${j == null ? '' : `[data-j="${j}"]`}`)) if (o !== t || fim) o.value = agora;
  logo();
}
function toque(x) {
  const b = x.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.aba) { if (D.aba !== aba) { aba = D.aba; tela(); $(`[data-aba="${aba}"]`).focus({preventScroll: true}); el.scrollTop = 0; } return; }
  const f = b.closest('.ca-fo'); if (!f) return; const i = +f.dataset.i, p = L[i];
  if ('es' in D) escolher(i); else if (D.pot) { p.pot = +D.pot; refaz(i, `[data-pot="${D.pot}"]`); } else if ('sh' in D) { p.shiny = !p.shiny; refaz(i, '[data-sh]'); } else if (D.iv) { p.iv = seis(+D.iv); refaz(i, `[data-iv="${D.iv}"]`); } else if ('fis' in D) { p.zFis = !!D.fis; refaz(i, `[data-fis="${D.fis}"]`); }
}
(window.JANELAS ??= []).push({id: 'calculadora', titulo: 'Calculadora', nome: 'a Calculadora',
  abrir(e, dex) { DEX = dex; cat = H.catalogo(DEX.dados); el = e; el.classList.add('ca-w'); el.addEventListener('click', toque); el.addEventListener('input', mexeu);
    el.addEventListener('change', x => { if ('z' in x.target.dataset) { const f = +x.target.closest('.ca-fo').dataset.i, [t, m] = x.target.value.split(':'); L[f].z = t; L[f].zIni = m === '1'; refaz(f, '[data-z]'); } else mexeu(x); }); el.addEventListener('submit', x => x.preventDefault()); },
  mostrar() { tela(); }});
window.Calculadora = {com(p, qual) { cat ??= H.catalogo(window.DEX.dados); L[0] = copia(p); aba = qual === 'comp' ? 'comp' : 'calc'; if (document.body.dataset.w === 'calculadora') { tela(); el.scrollTop = 0; } else location.hash = 'calculadora'; }, _: {partes, duelar, novo, futuro}};
})();
