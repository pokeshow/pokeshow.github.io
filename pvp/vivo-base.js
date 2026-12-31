/* Partida ao vivo entre dois jogadores: contas comuns do Duelo de Treinadores e da Arena Tática. Roda igual na página e no servidor. Sem relógio, sem tela, sem Math.random.
   O banco (0045_vivo.sql) guarda as jogadas e sorteia um número por rodada, depois das escolhas; aqui as jogadas são repetidas. Formato: vivo/FORMATO.md. */
(function (raiz) {
'use strict';
raiz.VivoModos ??= {};
const M = raiz.PvPMotor, memo = new WeakMap();
/* Regra do dono do jogo: a luta é nivelada por baixo. O pokémon de menor nível, somando os dois times, dá o nível de todos naquela luta. */
const N = raiz.HuntMotor.nivel, nivel = times => { const l = times.flat().map(p => N(+p.xp || 0)); return l.length ? Math.max(1, Math.min(...l)) : 1; };
/* Força igualada: vale a espécie, não o treino. Nada de IV, qualidade, potência, refino, shiny ou o x4 de lendário. O total é puxado para perto de 500, para a espécie rara ajudar sem decidir.
   escala(nível): o nível da luta muda o tamanho dos números, igual para os dois. */
const escala = nv => .3 + .7 * nv / 100;
function atributos(e, nv) { let a = memo.get(e); if (!a) { const f = +Math.pow(500 / M.soma(e.stats), .75).toFixed(6);   // arredondado: a última casa muda de um navegador para outro
     memo.set(e, a = e.stats.map(b => Math.max(20, b * f))); } return a.map(x => Math.round(x * escala(nv ?? 100))); }
const forma = g => ({nome: g[0], poder: g[2], cd: g[3], fis: g[4] === 'F', tipo: g[5]});
/* Até 3 golpes por pokémon, sem repetir. Nome que a espécie não tem é ignorado; quem veio sem nenhum golpe válido leva uma escolha automática: um leve, um médio e um forte, da própria raça quando dá. */
function golpes(e, nomes, nv = 1e9) {
  const tem = e.golpes.filter(g => g[1] <= nv), r = []; for (const n of Array.isArray(nomes) ? nomes : []) { const g = tem.find(x => x[0] === n); if (g && r.length < 3 && !r.some(x => x.nome === n)) r.push(forma(g)); }
  if (r.length) return r;
  const valor = g => g[2] * (e.tipos.includes(g[5]) ? 1.5 : 1), l = tem.slice().sort((a, b) => valor(b) - valor(a) || (a[0] < b[0] ? -1 : 1));
  for (const [de, ate] of [[0, 60], [61, 150], [151, 1e9]]) { const g = l.find(x => x[2] >= de && x[2] <= ate); if (g) r.push(forma(g)); }
  for (const g of l) if (r.length < 3 && !r.some(x => x.nome === g[0])) r.push(forma(g));
  return r;
}
/* Repete a partida inteira. rodadas = [{n, j: [de A, de B], r}], na ordem. -> estado final; estado.fim diz quem venceu */
function repetir(R, cat, times, rodadas, r0) { let s = R.preparar(cat, times, r0); for (const x of rodadas) { if (s.fim) break; s = R.aplicar(s, x.j, x.r).estado; } return s; }
raiz.VivoBase = {nivel, escala, atributos, golpes, repetir, mult: M.mult, sorte: M.semente};
})(typeof window === 'undefined' ? globalThis : window);
