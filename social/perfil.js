/* Perfil dos jogadores (#perfil não existe: ele abre por window.Social.perfil(nick), na mesma janela da ficha do shiny, em social.js).
   Aqui ficam o desenho do perfil, a escolha do avatar, a frase e a vitrine. Carregar depois de social.js. Os dados vêm de perfil_publico(), no banco.
   window.Social.avatar(id, tamanho) = o rosto de um avatar em HTML; id vazio desenha o padrão. window.Social.meuPerfil() abre o da própria pessoa.
   O avatar é só um código, desenhado por HuntCenario.retrato (hunt/cenario.js). Nenhuma imagem vem de fora nem de outro jogador. */
(function () {
'use strict';
const conta = document.getElementById('conta-botao'); if (!conta) return;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = v => Number(v).toLocaleString('pt-BR'), H = () => window.HuntMotor, CE = () => window.HuntCenario, por = n => window.DEX?.por[n];
const dentro = () => window.Conta?.estado === 'dentro' && !!window.Conta.rpc, rpc = (f, a) => window.Conta.rpc(f, a), MAX = 6, FRASE = 200;
const avatar = (id, t = 40) => `<img class="so-av" src="${CE().retrato(id || '', true)}" width="${+t}" height="${+t}" alt="">`;
let meu = '', vez = 0;

/* ---------- Botão do topo: o próprio avatar ---------- */
const bE = document.createElement('button'); bE.type = 'button'; bE.className = 'so-eb'; bE.dataset.tour = 'perfil'; bE.title = 'Meu perfil'; bE.setAttribute('aria-label', 'Meu perfil'); bE.hidden = true; conta.before(bE);
const meuPerfil = () => { if (dentro()) window.Social.perfil(window.Conta.nick); }; bE.onclick = meuPerfil;
function vestir(v) { meu = v || ''; CE().visual = meu; bE.innerHTML = avatar(meu, 44); }
async function troca() {
  const eu = ++vez; if (!window.Social?.perfil || !dentro()) { bE.hidden = true; vestir(''); return; }
  vestir(''); bE.hidden = false;
  try { const r = await rpc('perfil_publico', {p_nick: window.Conta.nick}); if (eu === vez) vestir(r?.mais?.avatar); } catch (e) { /* sem conexão: fica o padrão até a próxima vez */ }
}
addEventListener('conta', troca); troca();

/* ---------- Perfil ---------- */
const num = (v, t) => `<p><b>${v}</b>${t}</p>`;
function corpo(r, A) {
  const m = r.mais || {}, eu = !!m.eu, nv = A.nivel(r.xp), a = H().xpTotal(nv), b = H().xpTotal(nv + 1), xp = +r.xp - a, falta = b - a, i = m.inicial && por(m.inicial.n) ? m.inicial : null, sh = r.shinys || [], eq = r.equipe || [], vi = (m.vitrine || []).filter(p => por(p.n));
  const am = window.Amigos, acao = eu ? '<button class="b" data-pf="avatar">Mudar avatar</button><button class="b" data-pf="frase">' + (m.frase ? 'Mudar frase' : 'Escrever frase') + '</button>' : `${am?.adicionar ? '<button class="b" data-pf="amigo">Adicionar amigo</button>' : ''}${am?.bloquear ? '<button class="b off" data-pf="bloquear">Bloquear</button>' : ''}${m.admin && m.frase ? '<button class="b off" data-pf="apagar">Apagar esta frase</button>' : ''}`;
  return `${eu && m.fora ? '<p class="pf-av">Você escolheu não aparecer no ranking. Só você consegue abrir este perfil.</p>' : ''}
  <div class="pf-t"><img class="pf-b" src="${CE().retrato(m.avatar || '')}" alt=""><div class="pf-n"><h3>${A.dono(r)}</h3><p>Nível <b>${nf(nv)}</b></p><div class="pf-x" title="${nf(Math.floor(xp))} de ${nf(falta)} de XP"><i style="width:${Math.max(0, Math.min(100, xp / falta * 100)).toFixed(1)}%"></i><span>${nf(Math.floor(xp))} / ${nf(falta)} XP</span></div>${acao ? `<div class="pf-a">${acao}</div>` : ''}</div>
    ${i ? `<button class="pf-i" data-lo="i" style="${window.DEX.cor(por(i.n))}"><small>Primeiro pokémon</small>${window.DEX.sprite(por(i.n), i.shiny)}<strong>${esc(A.nomeDe(i.n, i.shiny))}</strong><small>Nv ${nf(A.nivel(i.xp))}</small></button>` : ''}</div>
  <p class="pf-m" role="alert" hidden></p>${m.frase ? `<p class="pf-f">${esc(m.frase)}</p>` : ''}
  ${vi.length || eu ? `<header class="pf-h"><h3>Vitrine</h3><span>${vi.length} de ${MAX}</span>${eu ? '<button class="b" data-pf="vitrine">Montar vitrine</button>' : ''}</header>${vi.length ? `<div class="al-ks">${vi.map((p, k) => A.um(p, 'v' + k)).join('')}</div>` : '<p class="al-n">Escolha até 6 pokémons para mostrar aqui a quem abrir o seu perfil.</p>'}` : ''}
  <h3>Equipe da hunt</h3>${eq.length ? `<div class="al-ks">${eq.map((p, k) => A.um(p, 'e' + k)).join('')}</div>` : '<p class="al-n">A equipe está vazia.</p>'}
  ${m.pvp && window.Ranqueado ? `<h3>PvP</h3>${window.Ranqueado.noPerfil(m.pvp)}${m.pvp.equipe.filter(p => por(p.n)).length ? `<div class="al-ks">${m.pvp.equipe.filter(p => por(p.n)).map((p, k) => A.um(p, 'q' + k)).join('')}</div>` : ''}` : ''}
  ${r.mais ? `<h3>Jornada</h3><div class="al-q pf-q4">${num(`${nf(m.especies)}<small> / ${nf(window.DEX.dados.length)}</small>`, 'Espécies na Pokedex')}${num(nf(m.capturas), 'Capturas')}${num(nf(m.abates), 'Derrotados')}${num(nf(m.boss), 'Boss Points')}</div>` : ''}
  ${m.colecao === false ? '' : `<h3>Coleção</h3><div class="al-q">${r.mais ? num(nf(m.shinysCap), 'Shinys já capturados') : ''}${num(nf(r.total), 'Shinys na conta')}${r.mais ? num(nf(m.p5), 'P5 na conta') : ''}</div>`}
  ${eu ? `<label class="pf-o"><input type="checkbox" data-pf-col ${m.oculta ? '' : 'checked'}><span>Mostrar shinys e P5 no meu perfil<small>Desligar esconde só daqui. Para sumir também dos alertas e das listas de captura, use Sair do ranking, no botão com o seu nick.</small></span></label>` : ''}
  ${sh.length ? `<div class="al-ks">${sh.map((p, k) => A.um({...p, shiny: true}, 's' + k)).join('')}</div>${r.total > sh.length ? `<p class="al-n">Mostrando os ${sh.length} mais novos de ${nf(r.total)}.</p>` : ''}` : ''}
  <h3>Progresso</h3><dl class="pf-d">${[['Ranking de treinadores', r.pos ? nf(r.pos) + 'º lugar' : 'Ainda sem posição'], ...(r.mais ? [['Pokémons na conta', nf(m.pokemons)], ['Ouro', nf(m.ouro)]] : []), ['VIP', r.vip ? 'Ativo' : 'Não'], ...(eu ? [['No jogo desde', esc(m.desde)]] : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${eu ? '<p class="al-n">Os números chegam aqui alguns minutos depois da caçada. A data de entrada só você vê.</p>' : ''}`;
}
/* cartão clicado: de qual lista ele veio */
const achar = (r, k) => k === 'i' ? r.mais.inicial : k[0] === 'v' ? r.mais.vitrine.filter(p => por(p.n))[+k.slice(1)] : k[0] === 'e' ? r.equipe[+k.slice(1)] : k[0] === 'q' ? r.mais.pvp.equipe.filter(p => por(p.n))[+k.slice(1)] : {...r.shinys[+k.slice(1)], shiny: true};
function diz(t, bom) { const p = document.querySelector('.al-d[open] .pf-m'); if (!p) return; p.textContent = t; p.classList.toggle('bom', !!bom); p.hidden = !t; }
const erro = e => window.Conta.traduz?.(e) || 'Não consegui salvar agora. Tente de novo.';
async function clique(b, r, A) {
  const f = b.dataset.pf;
  if (f === 'amigo') return window.Amigos.adicionar(r.nick); if (f === 'bloquear') return window.Amigos.bloquear(r.nick);
  if (f === 'apagar') { if (!b.dataset.certo) { b.dataset.certo = 1; b.textContent = 'Clique de novo para apagar'; return; } b.disabled = true; try { await rpc('admin_apagar_frase', {p_nick: r.nick}); A.refaz(); } catch (e) { b.disabled = false; diz(erro(e)); } return; }
  if (TELAS[f]) A.abre(f, r);
}
async function muda(c, A) { c.disabled = true; try { await rpc('mostrar_colecao', {p_mostrar: c.checked}); A.velho(); diz(c.checked ? 'Pronto. Seus shinys e P5 aparecem no perfil.' : 'Pronto. Ninguém mais vê seus shinys e P5 no perfil.', true); } catch (e) { c.checked = !c.checked; diz(erro(e)); } c.disabled = false; }

/* ---------- Telas de edição, dentro da mesma janela ---------- */
const TELAS = {
  avatar(r, A) {
    const C = CE(), {AVATAR: L, TRAJES: T} = C; let [c, p, h, k, t] = (r.mais.avatar || C.PADRAO).split('-'), mexeu = !!r.mais.avatar; if (!Object.hasOwn(T, t)) t = 'classico'; const id = (x = t, y = k) => [c, p, h, y, x].join('-');
    const bolas = (n, l, sel, nome) => `<fieldset><legend>${nome}</legend><div class="pf-c">${l.map((x, i) => `<button data-${n}="${i}" aria-pressed="${i == sel}" aria-label="${nome} ${i + 1}" style="--c:${Array.isArray(x) ? x[0] : x}"></button>`).join('')}</div></fieldset>`;
    const J = A.janela('Mudar avatar', '<div class="pf-e"></div>'), el = J.querySelector('.pf-e');
    const pinta = foco => { const y = J.scrollTop; el.innerHTML = `<div class="pf-p"><img src="${C.retrato(id())}" alt="Como o seu avatar fica"><p class="pf-m" role="alert" hidden></p><button class="b ouro" data-ok>Salvar avatar</button><button class="b" data-sorte>Sortear</button><p class="al-n">Ele também aparece na sua hunt.</p></div>
      <div><fieldset><legend>Corpo</legend><div class="pf-c">${Object.entries(L.corpo).map(([q, n]) => `<button class="b ${q === c ? '' : 'off'}" data-c="${q}" aria-pressed="${q === c}">${n}</button>`).join('')}</div></fieldset>${bolas('p', L.pele, p, 'Pele')}${bolas('h', L.cabelo, h, 'Cabelo')}${bolas('k', L.cor, k, 'Cor da roupa')}
      <fieldset><legend>Traje</legend><div class="pf-r">${Object.entries(T).map(([q, [n, cor]]) => `<button data-t="${q}" aria-pressed="${q === t}"><img src="${C.retrato(id(q, mexeu ? k : cor), true)}" width="72" height="72" alt="">${n}</button>`).join('')}</div></fieldset></div>`; J.scrollTop = y; if (foco) el.querySelector(foco)?.focus({preventScroll: true}); };
    pinta();
    el.onclick = async ev => { const b = ev.target.closest('button'), D = b?.dataset; if (!D) return;
      if ('ok' in D) { b.disabled = true; const v = id() === C.PADRAO ? null : id(); try { await rpc('mudar_avatar', {p_avatar: v}); vestir(v); window.Social.esquecer(); A.voltar(); } catch (e) { b.disabled = false; diz(erro(e)); } return; }
      if ('sorte' in D) { const s = l => Math.random() * l | 0, N = Object.keys(T); c = 'mf'[s(2)]; p = s(L.pele.length); h = s(L.cabelo.length); k = s(L.cor.length); t = N[s(N.length)]; mexeu = true; return pinta('[data-sorte]'); }
      if (D.c) c = D.c; else if (D.p) p = D.p; else if (D.h) h = D.h; else if (D.k) { k = D.k; mexeu = true; } else if (D.t) { t = D.t; if (!mexeu) k = T[t][1]; }
      const q = ['c', 'p', 'h', 'k', 't'].find(x => D[x]); pinta(`[data-${q}="${D[q]}"]`); };
  },
  frase(r, A) {
    const J = A.janela('Frase do perfil', `<form class="pf-g"><label for="pf-tx">Uma frase para quem abrir o seu perfil</label><textarea id="pf-tx" maxlength="${FRASE}" rows="4" aria-describedby="pf-qt pf-rg"></textarea><p id="pf-qt" class="al-n"></p><p id="pf-rg" class="al-n">Todos os jogadores podem ler. Não vale link, @ nem ofensa. Não escreva dados pessoais, como telefone ou endereço. A equipe pode apagar frases que quebrem as regras.</p><p class="pf-m" role="alert" hidden></p><div class="pf-a"><button class="b ouro">Salvar frase</button><button class="b off" type="button" data-limpa>Apagar</button></div></form>`), t = J.querySelector('textarea'), f = J.querySelector('form'), ok = f.querySelector('.ouro');
    t.value = r.mais.frase || ''; const conta = () => { J.querySelector('#pf-qt').textContent = `${t.value.length} de ${FRASE} letras`; }; conta(); t.oninput = conta; t.focus();
    const salva = async v => { ok.disabled = true; try { await rpc('mudar_frase', {p_frase: v}); A.voltar(); } catch (e) { ok.disabled = false; diz(erro(e)); } };
    f.onsubmit = ev => { ev.preventDefault(); salva(t.value); }; f.querySelector('[data-limpa]').onclick = () => salva('');
  },
  vitrine(r, A) {
    const S = window.Conta.ligado?.J?.S || window.Conta.ligado?.S || window.Hunt?._j?.S, todos = S ? [...S.time, ...S.depot].filter(p => p.cod && por(p.n)).sort((a, b) => b.xp - a.xp) : [], tem = new Set(todos.map(p => +p.cod));
    let sel = r.mais.vitrine.map(p => +p.c).filter(c => tem.has(c)), busca = '', so = false; const MOSTRA = 60, liso = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const J = A.janela('Montar vitrine', `<div class="pf-v"><p class="al-n">Clique nos pokémons na ordem em que devem aparecer. Clique de novo para tirar.</p><div class="pf-vb"><input type="search" placeholder="Procurar pelo nome" aria-label="Procurar pelo nome"><button class="b off" data-so aria-pressed="false">Só shinys</button><b data-qt></b><button class="b ouro" data-ok>Salvar vitrine</button></div><p class="pf-m" role="alert" hidden></p><div class="al-ks"></div><p class="al-n" data-mais></p></div>`), g = J.querySelector('.al-ks');
    const marca = () => { J.querySelector('[data-qt]').textContent = `${sel.length} de ${MAX}`; for (const b of g.children) { const i = sel.indexOf(+b.dataset.vc); b.setAttribute('aria-pressed', i >= 0); b.dataset.i = i >= 0 ? i + 1 : ''; } };
    const lista = () => { const l = todos.filter(p => (!so || p.shiny) && (!busca || liso(por(p.n).nome).includes(busca))); g.innerHTML = l.slice(0, MOSTRA).map(p => A.um(p, null, p.cod)).join(''); J.querySelector('[data-mais]').textContent = !l.length ? 'Nenhum pokémon encontrado.' : l.length > MOSTRA ? `Mostrando os ${MOSTRA} de maior nível, de ${nf(l.length)}. Procure pelo nome para achar os outros.` : ''; marca(); }; lista();
    J.querySelector('input').oninput = ev => { busca = liso(ev.target.value.trim()); lista(); };
    J.querySelector('.pf-v').onclick = async ev => { const b = ev.target.closest('button'), D = b?.dataset; if (!D) return; diz('');
      if (D.vc) { const c = +D.vc, i = sel.indexOf(c); if (i >= 0) sel.splice(i, 1); else if (sel.length >= MAX) return diz('A vitrine já tem 6 pokémons. Tire um para colocar outro.'); else sel.push(c); return marca(); }
      if ('so' in D) { so = !so; b.classList.toggle('off', !so); b.setAttribute('aria-pressed', so); return lista(); }
      if ('ok' in D) { b.disabled = true; try { await rpc('mudar_vitrine', {p_codigos: sel}); A.voltar(); } catch (e) { b.disabled = false; diz(erro(e)); } } };
  }
};
window.Perfil = {corpo, achar, clique, muda, telas: TELAS};
if (window.Social) { window.Social.avatar = avatar; window.Social.meuPerfil = meuPerfil; }
})();
