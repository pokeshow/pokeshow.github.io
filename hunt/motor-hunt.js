/* Motor do modo hunt: regras e contas da "Wiki Completa.txt". Sem tela e sem internet.
   Tudo o que a Wiki NÃO diz está em SUPOSTO, num lugar só, e aparece na página em "O que falta confirmar". */
(function (raiz) {
'use strict';
const M = raiz.PvPMotor, arred = x => Math.floor(x + .5 + 1e-9), lim = (x, a, b) => Math.max(a, Math.min(b, x));
const SUPOSTO = {
  OURO: 500, BOLAS: 20, POCOES: 10,   // com o que a pessoa começa
  Q_SELVAGEM: 1,                                        // qualidade do selvagem; o IV é sorteado em cada um (o vídeo mostra ATK e SP.ATK de sorteios diferentes)
  BANDOS: 4, POR_BANDO: 3, ONDA: 2500,                  // contados nos prints, para o mapa de 44 x 28 (em mapa maior, ver BANDOS_AQUI); a Wiki só diz "bandos" e "menos de 3 s"
  NOVATO: {ate: 5, vida: 2, dano: .6},                  // ajuda nossa: com treinador abaixo do nível 5, o selvagem tem vida ×2 e dano ×0,6 em vez de ×5 e ×1,8
  VOLTA: 5000, POCAO: 1000                              // "alguns segundos" e o intervalo entre poções
};
/* Tamanho do mapa da hunt, em casas (até 29/12/2026 era 44 x 28). Para mudar, basta trocar LARG e ALT: lagos, obstáculos, bandos e enfeites crescem junto, por VEZES.
   Quem estava caçando num mapa de outro tamanho é levado ao centro do novo, sem perder nada (Jogo.acomodar). O Centro Pokémon tem tamanho próprio, em cenario.js. */
const LARG = 66, ALT = 42, VEZES = LARG * ALT / 1232, MAPA = LARG + 'x' + ALT;
const DT = 50, CORPO = 30000, ENTRE_BOLAS = 1200, TROCA = 3000, ORDEM = 10000, AREA = 10000, TRAVA = 3000, FUGA = {treinador: .035, pokemon: .01}, TIME = 7, DEPOT = 5000;
/* Andar a pé (pedido do dono do projeto: bem mais devagar que os 260 ms do PokeIdle, e com pausas). Em 29/12/2026, com os mapas maiores, ele pediu 25% mais velocidade: de 600 para 480 ms por passo. A bicicleta em uso encurta isso.
   Jogo.ritmo é quanto cada passo leva comparado a andar a pé: 1 a pé, ou um dos valores da Wiki em BICICLETAS. Não muda golpe, dano nem espera entre ondas. */
const PASSO = 480, PASSO_TREINADOR = 520, CORRE = 300, PAUSA = {cada: [4, 8], dura: [700, 1500]};
/* ritmo e vel (em %) são da Wiki. Preço em ouro e chance são decisão do dono do projeto (29/12/2026): a Lendária não se compra, cai em 0,005% das derrotas nas hunts acima do nível 100. Na Wiki ela é fabricada com fragmentos da Outland, o que ainda não existe aqui.
   Quem tem uma bicicleta guarda em S.itens com a chave 'bici:<id>'. A que está em uso é Jogo.bici, e trocar tem espera de 20 segundos (decisão do dono do projeto; na Wiki são 5 minutos). */
const BICICLETAS = {comum: {nome: 'Comum', ritmo: .5, vel: 100, preco: 3e5}, incomum: {nome: 'Incomum', ritmo: .45, vel: 120, preco: 1e6}, rara: {nome: 'Rara', ritmo: .38, vel: 160, preco: 5e6}, mitica: {nome: 'Mítica', ritmo: .33, vel: 200, preco: 25e6}, lendaria: {nome: 'Lendária', ritmo: .29, vel: 250, chance: .00005, acima: 100}};
const ESPERA_BICI = 20000, kb = r => 'bici:' + r, ehBici = r => typeof r === 'string' && Object.hasOwn(BICICLETAS, r);
/* Casas (Wiki, "Casa e XP Share"): quem mora numa casa EM USO recebe, a cada derrota, a fatia dela (xp) do XP do pokémon em campo. É XP a mais: ninguém perde. A fatia não soma com os 5% da equipe.
   xp, postos e juntar 5 são da Wiki. Decisão do dono do projeto (29/12/2026): no lugar dos fragmentos, venda por ouro; 4 em uso ao mesmo tempo, 5 com VIP; a Mítica segue a Bicicleta Lendária: não se vende, cai em 0,005% das derrotas nas hunts acima do nível 100, uma por conta. A Lendária só cai de boss, com a mesma chance. Ainda não há boss: quando houver, ele chama ganharCasa('lendaria').
   Quantas a pessoa tem fica em S.itens['casa:<id>']. As em uso, com os moradores, ficam em Jogo.casas = [{r, pk: [pokémon ou null, um por posto]}], na cena, como a bicicleta em uso. */
const CASAS = {comum: {nome: 'Comum', xp: .25, postos: 1, preco: 3e6, vira: 'incomum'}, incomum: {nome: 'Incomum', xp: .4, postos: 1, preco: 1e7, vira: 'rara'}, rara: {nome: 'Rara', xp: .75, postos: 1, preco: 5e7}, mitica: {nome: 'Mítica', xp: 1, postos: 1, chance: .00005, acima: 100}, lendaria: {nome: 'Lendária', xp: 1, postos: 2, boss: .00005}};
const JUNTA = 5, kc = r => 'casa:' + r, ehCasa = r => typeof r === 'string' && Object.hasOwn(CASAS, r);
const BANDOS_AQUI = Math.round(SUPOSTO.BANDOS * VEZES ** 1.45);   // mais espaço, mais bandos. O 1,45 foi medido: com ele, as derrotas por hora de 66 x 42 (13 bandos) empatam com as de 44 x 28; com bandos só na proporção da área, cairiam uns 8% a pé
const VANT = {0: 0, .25: .167, .5: .333, 1: 1, 2: 2.5, 4: 5.5};
const INICIAIS = [1, 4, 7, 25, 133, 10, 23, 27, 66, 63, 74, 92, 147, 35, 124];   // Kanto, um por raça (escolha do dono do projeto)
const INICIAL = {nivel: 1, iv: 27, q: 1.6, pot: 2};                               // configuração do jogo, informada pelo dono do projeto
const REGIOES = [['Kanto',1],['Outland',150],['Johto',200],['Hoenn',500],['Sinnoh',1000],['Unova',5000],['Kalos',10000],['Alola',25000],['Galar',40000],['Paldea',75000]];
const PEDRA = {NORMAL:'Sun',FIRE:'Fire',WATER:'Water',GRASS:'Leaf',ELECTRIC:'Thunder',ICE:'Ice',FIGHTING:'Punch',POISON:'Venom',GROUND:'Earth',FLYING:'Feather',PSYCHIC:'Enigma',BUG:'Cocoon',ROCK:'Rock',GHOST:'Darkness',DRAGON:'Ancient',DARK:'Darkness',STEEL:'Metal',FAIRY:'Heart'};
const REVENDA = .5, VENDE = ['bola', 'pocao', 'revive'];   // o NPC paga metade do preço de compra, e só compra estes tipos. Na Wiki ele não compra itens: pedido do dono do projeto (30/12/2026)
const PRECO_PEDRA = 5e4;                       // ouro por pedra no Market, igual para todas (pedido do dono do projeto)
const PENAS = new Set([16,21,163,276,333,396,627,661,731]);  // pássaros NORMAL/FLYING que pedem Feather Stone
const ITENS = {
  poke:{nome:'Poke Ball',ef:1,preco:5,tipo:'bola'}, great:{nome:'Great Ball',ef:2,preco:20,tipo:'bola'}, super:{nome:'Super Ball',ef:3,preco:50,tipo:'bola'}, ultra:{nome:'Ultra Ball',ef:4,preco:130,tipo:'bola'},
  small:{nome:'Small Potion',cura:60,preco:50,tipo:'pocao'}, greatp:{nome:'Great Potion',cura:150,preco:150,tipo:'pocao'}, ultrap:{nome:'Ultra Potion',cura:400,preco:400,tipo:'pocao'}, hyper:{nome:'Hyper Potion',cura:1000,preco:800,tipo:'pocao'}, ultimate:{nome:'Ultimate Potion',cura:3000,preco:1500,tipo:'pocao'}, golden:{nome:'Golden Potion',pct:.5,preco:2500,tipo:'pocao'},
  revive:{nome:'Revive',pct:.1,preco:600,tipo:'revive'}, maxrevive:{nome:'Max Revive',pct:1,preco:5000,tipo:'revive'}
};
/* Golpes em área. AoE (Wiki, TM AoE): todo golpe pega os selvagens no círculo de 9 casas de largura em volta do pokémon, igual ao desenho do golpe (na Wiki é 11 x 11; o dono do projeto pediu uns 15% a menos em 29/12/2026); vem de um disco, permanente. Decisão do dono do projeto (29/12/2026), porque aqui ainda não existem os chefes que soltam as peças: 50 milhões de ouro no Market, ou 10 fragmentos, que caem 1 por vez na Outland com 3 vezes a chance dos fragmentos de lá na Wiki: 0,0012% por derrota.
   AoE2 (Ao2 na Wiki): só o inicial, depois que ELE derruba ABATES selvagens; pega mais 1, colado no alvo, menos na Outland. Na Wiki são 150 mil; aqui, 100 mil (pedido do dono do projeto, 29/12/2026). Quem tem o disco usa só o disco. */
/* Só corre até o pokémon quem o golpe acertou: ninguém é puxado de fora do alcance (pedido do dono do projeto, 30/12/2026; antes a atração ia até 13 casas). Para os abates por hora não caírem, com AoE ou AoE2 em campo a onda nasce com quase a mesma quantidade de selvagens, junta em menos bandos e maiores: bando = quantas vezes maior, folga = casas em volta do centro. Medido com golpes-em-area/mede.js */
const AOE = {raio: 4, bando: {aoe: 4, aoe2: 3}, folga: 3, abates: 1e5, chance: .000012, pecas: 10};
ITENS.aoe = {nome: 'Disco AoE', preco: 5e7, tipo: 'disco'}; ITENS.aoefrag = {nome: 'Fragmento de Disco AoE', tipo: 'peca'};   // sem preço: não se compra
/* Megaevolução (Wiki, "Mega Evolução"). Pedido do dono do projeto (29/12/2026): os fragmentos caem na Outland, com a mesma chance do fragmento do AoE, e 5 viram a Mega Stone que a pessoa escolher (na Wiki caem dos chefes, que ainda não existem aqui, e são 10).
   O resto é da Wiki: pokémon shiny só com a Shiny Mega Stone, feita do fragmento dela, que só cai de chefe (decisão do dono do projeto; ainda não há chefes: quando houver, ele soma em S.itens.megafragsh); a pedra é gasta; nível, IV, qualidade, potência e refino ficam; a vida não enche; quem megaevolui vai para a Coleção; voltar à espécie base custa 1 bilhão de ouro e a pedra não volta.
   As pedras prontas ficam em S.itens['mega:<n>'] e S.itens['megash:<n>'], com o número da forma Mega. */
const MEGA = {chance: AOE.chance, pecas: 5, voltar: 1e9}, km = (n, sh) => (sh ? 'megash:' : 'mega:') + n, kf = sh => sh ? 'megafragsh' : 'megafrag';
ITENS.megafrag = {nome: 'Fragmento de Mega Stone', tipo: 'peca'}; ITENS.megafragsh = {nome: 'Fragmento de Mega Shiny Stone', tipo: 'peca'};   // sem preço: não se compra
/* Bosses (Wiki, "Bosses"): três por região, sempre no nível dela. A entrada gasta 1 Boss Token, que cai em toda hunt (1 em 5.000 na Outland e 1 em 10.000 nas outras: escolha do dono do projeto, 30/12/2026, no lugar da Wiki) e não volta na derrota nem na desistência.
   Cada boss tem um prêmio fixo, e os três da região cobrem juntos todos os prêmios: aqui não há o rodízio diário do PokeIdle (pedido do dono do projeto, 30/12/2026). A chance é a de Kanto vezes a posição da região (Johto x2, Hoenn x3...), igual à tabela da Wiki. Bônus de loot não vale aqui.
   A penalidade de equipe multiplica o dano que o boss causa: 3 ^ (5 - soma de mín(1, nível do pokémon / nível do boss)).
   Medido em vídeo de uma luta com o Kyogre no jogo original (30/12/2026), porque a Wiki não traz: vida de 825.240 (17,06 vezes a de um Kyogre selvagem de IV 15), XP de 0,84 selvagem do mesmo nível, 1 boss point por vitória, um golpe forte a cada 15 s e um mais fraco a cada 10 s, com 1,4 s entre os dois. A força de cada golpe foi estimada pelo dano. Os outros bosses seguem a mesma proporção.
   dificuldade: multiplica a vida e a força dos golpes de todos (2 a pedido do dono do projeto, 30/12/2026). XP e prêmios não mudam. */
const BOSS = {chance: .0001, outland: .0002, espera: 5000, iv: 15, dificuldade: 2, vida: 17.0645, xp: .84, ritmo: 1400, golpes: [{nome: 'Golpe forte', poder: 950, rec: 15000}, {nome: 'Golpe rápido', poder: 600, rec: 10000}]};
const TRIOS = [['Kanto', 300, 'Aves Lendárias', [144, 146, 145]], ['Johto', 650, 'Bestas Lendárias', [245, 244, 243]], ['Hoenn', 3100, 'Trio Climático', [383, 382, 384]], ['Sinnoh', 9750, 'Trio da Criação', [483, 484, 487]], ['Unova', 22700, 'Trio Tao', [643, 644, 646]], ['Kalos', 44050, 'Trio da Aura', [716, 717, 718]], ['Alola', 75900, 'Trio da Luz', [791, 792, 800]], ['Galar', 120350, 'Trio do Combate', [8888, 8889, 890]], ['Paldea', 179500, 'Trio da Lealdade', [1014, 1015, 1016]]];
const BOSSES = Object.fromEntries(TRIOS.flatMap(([regiao, nv, trio, l], r) => l.map((n, i) => [n, {n, regiao, nv, trio, r: r + 1, i}])));
const PREMIOS = [{id: 'mega', nome: 'Fragmentos de Mega Stone', l: [['megafrag', .0065], ['megafragsh', .005]]}, {id: 'ticket', nome: 'Tickets', l: [['mystic', .0000072], ['safari', .005]]}, {id: 'tm', nome: 'Fragmentos de Z-Move e AoE', l: [['zfrag', .005], ['aoefrag', .005]]}];
ITENS.bosspt = {nome: 'Boss Point', tipo: 'pontos'}; ITENS.token = {nome: 'Boss Token', tipo: 'entrada'}; ITENS.zfrag = {nome: 'Fragmento de Z-Move', tipo: 'peca'}; ITENS.safari = {nome: 'Safari Ticket', tipo: 'entrada'}; ITENS.mystic = {nome: 'Mystic Ticket', tipo: 'entrada'};   // sem preço: não se compra nem se vende
const LOJA = {megafrag: 150, megafragsh: 200, zfrag: 200, safari: 200};   // loja de troca: preço de cada item em Boss Points. Perto das vitórias que a sorte pede, em média, em Kanto
const premioBoss = n => { const b = BOSSES[n], p = PREMIOS[(b.r === 1 ? [2, 0, 1] : [0, 1, 2])[b.i]]; return {id: p.id, nome: p.nome, l: p.l.map(([k, c]) => [k, c * b.r])}; };   // Kanto: Articuno Z-Move e AoE, Moltres Mega, Zapdos tickets; as outras seguem a tabela da Wiki
/* Safari (Wiki, "Safari Ticket e Safari"): 60 minutos por ticket num mapa só dele, em que cada selvagem é de uma espécie sorteada entre todas as das hunts fora da Outland (991, a mesma chance para cada uma). Eles vêm no nível 1, e quem é capturado nasce no dobro do nível de captura da espécie, até o 200.
   Lá dentro a chance de shiny e a de captura valem x1,15, multiplicando com os outros bônus. Derrotar não dá XP, ouro nem item, mas conta para a Pokedex e para a jornada do inicial. O tempo corre no relógio, também com o jogo fechado, e a luta fica parada. Sair, o tempo acabar, o time cair ou o Depot encher encerra, e só outro ticket abre de novo.
   Até 24 tickets de uma vez, e a cada 6 vêm 30 minutos de graça. Depot cheio: as horas inteiras que sobraram voltam como ticket, sem o tempo de graça.
   NÃO está na Wiki, foi escolha nossa: quantos selvagens por onda (os da hunt comum), ninguém perder XP se o time cair, e selvagem imune a quem está em campo ser deixado para trás. */
const SAFARI = {nv: 1, minutos: 60, max: 24, cada: 6, gratis: 30, bonus: 1.15, vezes: 2, teto: 200}, tempoSafari = q => (q * SAFARI.minutos + Math.floor(q / SAFARI.cada) * SAFARI.gratis) * 60000;
const penalidade = (time, nv) => 3 ** Math.max(0, 5 - time.reduce((a, p) => a + Math.min(1, nivel(p.xp) / nv), 0));
/* Arena Mística (Wiki, "Mystic Ticket e Arena Mística"): 1 Mystic Ticket abre uma luta contra um dos 111 lendários e míticos, todos com a mesma chance, no nível do treinador e com o x4 deles. Ele luta como selvagem de hunt: HP x5, dano x1,8 e os golpes da espécie.
   Derrubado, há uma bola só, com chance fixa por bola, igual para todos. Sem escolha em 25 s, vai a melhor que a pessoa tiver. O capturado nasce no nível 100, com qualidade e IV mínimos. O ticket não volta.
   A Wiki não fala em XP e diz que o prêmio é a chance da captura: aqui a luta não dá nem tira XP. A Beast Ball ainda não existe aqui.
   QUEM SORTEIA é o servidor, depois de guardar o pedido: a semente da caçada está à vista na página, e com ela daria para escolher a hora de usar o ticket ou de jogar a bola. O Jogo pede (misticaPede), espera e recebe um número em revelarMistica().
   fase: 'sorteio' (ticket gasto, falta saber quem), 'luta', 'bola' (caiu, falta escolher a bola) e 'lancada' (falta o resultado). volta: quanto tempo a luta espera quem caiu da internet; a conta é do servidor. */
const MISTICA = {bolas: {poke: .0013, great: .0026, super: .0039, ultra: .0052}, escolha: 25000, nivel: 100, q: 1, iv: 111, volta: 600000};
/* VIP: comprado com ouro do jogo (pedido do dono do projeto, 29/12/2026). dias: preço. XP do treinador e dos pokémons x1,5, multiplicando com o bônus do servidor, como na Wiki.
   S.vip é o instante, em ms, em que ele acaba, no relógio da Partida (Jogo.relogio), que vem do servidor: página e servidor chegam ao mesmo resultado. Comprar com o VIP valendo soma os dias. */
const VIP = {xp: 1.5, pacotes: {30: 1e6, 60: 1.8e6, 90: 2.5e6}, teto: 3650}, DIA = 864e5;
const noAlcance = (u, w) => Math.hypot(w.x - u.x, w.y - u.y) <= AOE.raio + .5;   // o mesmo círculo que a tela desenha (RAIO em pvp/efeitos.js)
const areaDe = p => p.aoe ? 'aoe' : p.ini && p.ab >= AOE.abates ? 'aoe2' : '';
/* Z-move (Wiki): golpe extra de poder 2.800 e recarga de 60 s, que acerta o alvo e quem estiver colado nele (3 x 3), também na Outland, mesmo em quem tem o AoE. No PvP são 1.800 e só no alvo (pvp/motor.js). Vem de um disco, é para sempre e de um dos tipos do pokémon na hora de aplicar.
   O inicial ganha o dele de graça, do tipo principal da espécie, depois que ELE derruba ABATES selvagens: 80 mil (pedido do dono do projeto, 29/12/2026; na Wiki são 300 mil) e com metade do poder, como na Wiki (confirmado por ele). Com um disco por cima, fica inteiro.
   Quem tem o AoE guarda o Z-move quando um golpe comum já derruba o alvo: gastar o 3 x 3 no lugar do 11 x 11 renderia menos.
   p.z: tipo do disco, o que diz que ele tem a força inteira. p.zt: raça escolhida depois, na ficha (vazio: a do disco ou, no inicial, a principal).
   p.zf: bate como Físico (nasce Especial). Trocar a raça, o Físico/Especial ou os dois de uma vez espera 5 minutos. */
const ZMOVE = {poder: 2800, inicial: 1400, rec: 60000, abates: 8e4, espera: 300000};
ITENS.zmove = {nome: 'Disco Z-move', preco: 2e7, tipo: 'disco'};
const racasZ = (p, e) => p.z && !e.tipos.includes(p.z) ? [p.z, ...e.tipos] : e.tipos;   // a do disco continua valendo se ele evoluir e mudar de raça
const zDe = (p, e) => { const tem = p.z || (p.ini && p.ab >= ZMOVE.abates ? e.tipos[0] : ''), tipo = tem && racasZ(p, e).includes(p.zt) ? p.zt : tem; return tipo ? {tipo, poder: p.z ? ZMOVE.poder : ZMOVE.inicial, fis: !!p.zf, guarda: !!p.aoe} : null; };
const doTipo = t => Object.keys(ITENS).filter(k => ITENS[k].tipo === t);

/* ---------- Níveis, XP e ouro ---------- */
const xpTotal = L => arred(50 / 3 * (L ** 3 - 6 * L * L + 17 * L - 12));
function nivel(xp) { let a = 1, b = 2; while (xpTotal(b) <= xp) b *= 2; while (b - a > 1) { const m = (a + b) >> 1; if (xpTotal(m) <= xp) a = m; else b = m; } return a; }
/* XP de um selvagem: 0,6 x nível² + 8 até o nível 150 (seis fichas do jogo, do 10 ao 150) e, daí em diante, 13.500 x (nível/150)^1,25
   (as dez linhas da tabela da Torre, que paga 5x o selvagem do mesmo nível). */
const xpSelvagem = L => L <= 150 ? Math.floor(.6 * L * L + 8) : arred(13500 * (L / 150) ** 1.25);
function ouroSelvagem(L) {              // bate com as seis linhas da tabela da Wiki; acima de 25.000 o bônus cresce em linha reta até 160.300
  const c = arred(36 * Math.min(L, 25000) ** .600665), b = L <= 25000 ? arred(c * .15) : arred(2366 + (L - 25000) * (15905 - 2366) / 135300); return {curva: c, bonus: b, total: c + b};
}

/* ---------- Catálogo ---------- */
const FORMAS = M.FORMAS;
function catalogo(dados) {
  M.linhagem(dados);
  const por = {}, filhos = {}; for (const d of dados) { por[d.n] = d; if (d.pai) (filhos[d.pai] ??= []).push(d.n); }
  for (const n in FORMAS) if (por[n]) (filhos[FORMAS[n]] ??= []).push(+n);
  const megas = {}; for (const d of dados) if (d.selos.includes('MEGA')) (megas[d.base] ??= []).push(d.n);   // número da espécie: formas Mega dela
  const caca = d => d.nv != null && !d.onde.startsWith('não aparece');
  const regiao = d => d.grupo === 'Outland' ? 'Outland' : REGIOES.filter(r => r[0] !== 'Outland' && r[1] <= d.nv).pop()[0];
  const hunts = dados.filter(caca).map(d => ({n: d.n, nv: d.nv, regiao: regiao(d), e: d})).sort((a, b) => a.nv - b.nv || a.n - b.n);
  const prof = n => por[n].pai && por[por[n].pai] ? 1 + prof(por[n].pai) : 0;
  const chancePedra = d => { if (d.n > 1025 || !filhos[d.n]) return .005; return prof(d.n) ? .0035 : .002; };
  const pedras = d => [...new Set(d.tipos.map(t => PEDRA[t]))];
  const chance = (d, bola, bonus) => lim(.0075 * ITENS[bola].ef / (d.beast > 2.8 ? 2.87 : d.beast > 2.3 ? 3.57 : 4.47) * 1.4 * (bonus || 1), .003, .1);   // bônus multiplica e respeita o teto de 10%, como na Wiki
  const nascer = d => d.nvcap || (d.n <= 1025 && filhos[d.n] ? (prof(d.n) ? 40 : 20) : 100);
  function evolucoes(p) {               // Kanto e Johto: o nível do destino; de Hoenn em diante: o teto do destino. É o mesmo número da ficha
    const l = filhos[p.n] || [], d = por[p.n]; if (p.n > 1025) return [];
    const varios = l.length > 1 && new Set(l.map(k => por[k].tipos[0])).size > 1;
    return l.map(k => ({n: k, nivel: p.n === 133 ? 80 : nascer(por[k]), pedra: PENAS.has(p.n) ? 'Feather' : PEDRA[(varios ? por[k] : d).tipos[0]], shiny: p.shiny}));
  }
  const safari = hunts.filter(h => h.regiao !== 'Outland').map(h => h.n), capSafari = d => Math.min(SAFARI.teto, Math.min(nascer(d), d.nv) * SAFARI.vezes);
  const misticos = dados.filter(d => d.selos.includes('MYSTIC TICKET')).map(d => d.n);   // o sorteio da Arena Mística
  return {safari, capSafari, por, filhos, megas, misticos, hunts, porHunt: Object.fromEntries(hunts.map(h => [h.n, h])), chancePedra, pedras, chance, evolucoes, nascer};
}
const nota = M.nota;
const custoRefino = n => 500 * (3 * n * n - 3 * n + 1);    // pedras do degrau n; ter +N custa 500 x N³ ao todo
/* Melhor Hunt (automação só de VIP): S.auto.melhor liga, S.auto.render diz o que render mais. Quem escolhe a hunt é a tela, com as contas de medidor(); o motor confere o VIP e faz a troca fora da luta, então o servidor também confere. */
const RENDER = ['xp', 'ouro', 'abates'], IR_MAX = 8000;   // IR_MAX: quem não derruba ninguém em 8 s troca assim mesmo
const PASTAS = 5, COL = () => ({shiny: true, pot: 4, q: 0, iv: 0, nota: 0});   // Auto Coleção: as regras ligadas de fábrica, 0 = desligada
const efic = (t, tipos) => VANT[M.mult(t, tipos)];
const preco = p => Math.floor(Math.min(p.vb, 64907) * (1 + Math.min(nivel(p.xp), 100) / 50) * p.q * (p.shiny ? 10 : 1));

/* ---------- Progresso guardado ---------- */
const uid = r => { r = r || Math.random; return [0, 0].map(() => Math.floor(r() * 36 ** 7).toString(36).padStart(7, '0')).join(''); };   // sem relógio: com o mesmo sorteio, a mesma caçada dá os mesmos nomes
const sessao = () => ({t: 0, xpT: 0, xpP: 0, ouro: 0, abates: 0, caps: 0, bolas: 0, shV: 0, shC: 0, gasto: 0, quedas: 0, pedras: 0});
function novo(cat, n) {
  const e = cat.por[n]; if (!INICIAIS.includes(n) || !e) throw Error('inicial inválido');
  const p = {id: uid(), n, xp: xpTotal(INICIAL.nivel), iv: Array(6).fill(INICIAL.iv), ref: [0,0,0,0,0,0], q: INICIAL.q, pot: INICIAL.pot, shiny: false, ini: true, vb: e.preco || 0, hp: 1e15, cd: {}, ab: 0};
  return {v: 1, xp: 0, ouro: SUPOSTO.OURO, time: [p], ativo: 0, lider: p.id, depot: [], itens: {poke: SUPOSTO.BOLAS, small: SUPOSTO.POCOES}, pedras: {}, dex: {[n]: [0, 1]},
    auto: {bola: false, bolas: ['poke'], parar: false, pocao: true, limiar: 30, revive: true, voltar: true, melhor: false, render: 'xp', col: COL()}, pastas: [], hunt: null, ultima: null, sessao: sessao()};
}
const num = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? lim(v, a, b) : d; }, int = (v, a, b, d) => Math.round(num(v, a, b, d));
function limpar(cat, s) {               // nada guardado no navegador entra no jogo sem passar por aqui
  if (!s || s.v !== 1 || !Array.isArray(s.time)) return null;
  const pk = p => p && cat.por[p.n] ? {id: uid(), n: cat.por[p.n].n, xp: num(p.xp, 0, 1e18, 0), iv: Array.from({length: 6}, (_, i) => int(p.iv?.[i], 1, 32, 16)), ref: Array.from({length: 6}, (_, i) => i < 5 ? int(p.ref?.[i], 0, 100, 0) : 0), col: p.col == null ? null : int(p.col, 0, PASTAS, 0), q: num(p.q, .8, 1.8, 1), pot: int(p.pot, 1, 5, 1), shiny: !!p.shiny, ini: !!p.ini, ...(p.aoe && {aoe: true}), ...(typeof p.z === 'string' && Object.hasOwn(PEDRA, p.z) && {z: p.z}), ...(typeof p.zt === 'string' && Object.hasOwn(PEDRA, p.zt) && {zt: p.zt}), ...(p.zf && {zf: true}), vb: num(p.vb, 0, 1e6, 0), hp: num(p.hp, 0, 1e15, 1e15), ab: int(p.ab, 0, 1e12, 0),
    cd: Object.fromEntries(cat.por[p.n].golpes.filter(g => num(p.cd?.[g[0]], 0, 6e4, 0) > 0).map(g => [g[0], num(p.cd[g[0]], 0, 6e4, 0)]))} : null;
  const pastas = (Array.isArray(s.pastas) ? s.pastas : []).slice(0, PASTAS).map(x => String(x).trim().slice(0, 14) || 'Pasta');
  const time = s.time.map(pk).filter(Boolean).slice(0, TIME); if (!time.length) return null;
  const li = s.time.filter(p => p && cat.por[p.n]).findIndex(p => p.id === s.lider), r = {v: 1, lider: (time[li] || time[0]).id, xp: num(s.xp, 0, 1e18, 0), ouro: int(s.ouro, 0, 1e15, 0), time, ativo: int(s.ativo, 0, time.length - 1, 0), depot: (Array.isArray(s.depot) ? s.depot : []).map(pk).filter(Boolean).slice(0, DEPOT * 2), pastas, itens: {}, pedras: {}, dex: {}, ...(s.vip > 0 && {vip: int(s.vip, 0, 8e15, 0)}), hunt: null, ultima: cat.porHunt[s.ultima] ? +s.ultima : null, sessao: sessao()};
  for (const k in ITENS) { const q = int(s.itens?.[k], 0, 1e9, 0); if (q) r.itens[k] = q; }
  for (const b in BICICLETAS) if (s.itens?.[kb(b)] > 0) r.itens[kb(b)] = 1;
  for (const c in CASAS) { const q = int(s.itens?.[kc(c)], 0, 1e6, 0); if (q) r.itens[kc(c)] = q; }
  for (const n of Object.values(cat.megas).flat()) for (const sh of [false, true]) { const q = int(s.itens?.[km(n, sh)], 0, 1e6, 0); if (q) r.itens[km(n, sh)] = q; }
  for (const k of new Set(Object.values(PEDRA))) { const q = int(s.pedras?.[k], 0, 1e9, 0); if (q) r.pedras[k] = q; }
  for (const k in (s.dex || {})) if (cat.por[k]) r.dex[k] = [int(s.dex[k]?.[0], 0, 1e12, 0), int(s.dex[k]?.[1], 0, 1e12, 0)];
  for (const k in r.sessao) r.sessao[k] = num(s.sessao?.[k], 0, 1e18, 0);
  const a = s.auto || {}; r.auto = {bola: !!a.bola, bolas: (Array.isArray(a.bolas) ? a.bolas : ['poke']).filter(k => ITENS[k]?.tipo === 'bola' ), parar: !!a.parar, pocao: a.pocao !== false, limiar: int(a.limiar, 10, 100, 30), revive: a.revive !== false, voltar: a.voltar !== false, melhor: !!a.melhor, ...(a.repetir && {repetir: true}), render: RENDER.includes(a.render) ? a.render : 'xp', vagas: int(a.vagas, 1, TIME, TIME)};
  for (const p of [...r.time, ...r.depot]) if (p.col > pastas.length) p.col = 0;
  const c = a.col || {}, d = COL(); r.auto.col = {shiny: c.shiny == null ? d.shiny : !!c.shiny, pot: int(c.pot, 0, 5, d.pot), q: num(c.q, 0, 1.8, 0), iv: int(c.iv, 0, 192, 0), nota: num(c.nota, 0, 10, 0)};
  if (cat.porHunt[s.hunt] && cat.porHunt[s.hunt].nv <= nivel(r.xp)) r.hunt = +s.hunt;
  return r;
}

/* ---------- Terreno: obstáculos sorteados pela espécie, iguais toda vez que se volta à mesma hunt ---------- */
function terreno(n) {
  const k = (x, y) => y * LARG + x, CX = LARG / 2 | 0, CY = ALT / 2 | 0;
  for (let t = 0; ; t++) {                // refaz se os lagos fecharem espaço demais
    const r = M.semente(n * 7919 + t), b = new Set(), lagos = [], obst = [], qt = Math.max(0, Math.round((5 - t) * VEZES));
    for (let i = 0; i < qt; i++) { let x = 4 + r() * (LARG - 8), y = 4 + r() * (ALT - 8), a = r() * 6.3; const l = []; for (let j = 0, m = 3 + Math.floor(r() * 5); j < m; j++) { l.push([x, y, 1.1 + r() * 1.1]); a += (r() - .5) * 1.6; x += Math.cos(a) * 1.7; y += Math.sin(a) * 1.2; } if (l.every(c => Math.hypot(c[0] - CX - .5, c[1] - CY - .5) > 4.5 && c[0] > 1 && c[1] > 1 && c[0] < LARG - 1 && c[1] < ALT - 1)) lagos.push(l); }
    for (const l of lagos) for (const [x, y, q] of l) for (let i = Math.floor(x - q); i <= x + q; i++) for (let j = Math.floor(y - q); j <= y + q; j++) if (Math.hypot(i + .5 - x, j + .5 - y) < q + .25) b.add(k(i, j));
    for (let i = 0; i < 66 * VEZES; i++) { const x = 3 + Math.floor(r() * (LARG - 6)), y = 3 + Math.floor(r() * (ALT - 6)); let ok = Math.abs(x - CX) > 3 || Math.abs(y - CY) > 2; for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2; j++) if (b.has(k(x + i, y + j))) ok = false; if (ok) { b.add(k(x, y)); obst.push([x, y, r()]); } }
    const dentro = (x, y) => x >= 2 && y >= 2 && x < LARG - 2 && y < ALT - 2 && !b.has(k(x, y)), vai = new Set([k(CX, CY)]), q = [[CX, CY]];
    for (let i = 0; i < q.length; i++) for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const x = q[i][0] + dx, y = q[i][1] + dy; if (dentro(x, y) && !vai.has(k(x, y))) { vai.add(k(x, y)); q.push([x, y]); } }
    if (vai.size > .645 * (LARG - 4) * (ALT - 4) || t > 5) { const chao = new Uint8Array(LARG * ALT); for (const c of vai) chao[c] = 1; return {obst, lagos, chao, pode: (x, y) => chao[k(x, y)] === 1}; }
  }
}

/* ---------- O jogo ---------- */
/* rascunho da busca de caminho, reaproveitado para não criar um mapa novo a cada passo: VISTO guarda o número da busca em que a casa foi vista, PAI de onde se chegou nela */
const VISTO = new Int32Array(LARG * ALT), PAI = new Int32Array(LARG * ALT), FILA = new Int32Array(LARG * ALT), VIZ = [-LARG, LARG, -1, 1, -LARG - 1, 1 - LARG, LARG - 1, LARG + 1]; let busca = 0;
class Jogo {
  constructor(cat, S, emit, rnd) { this.cat = cat; this.S = S; this.emit = emit || (() => {}); this.rnd = rnd || Math.random; this.t = 0; this.resto = 0; this.w = []; this.corpos = []; this.semDano = 1e9; this.desdeEntrada = 1e9; this.esperaBola = 0; this.esperaPocao = 0; this.esperaTroca = 0; this.esperaOrdem = 0; this.centro = 0; this.bici = ''; this.esperaBici = 0; this.casas = []; this.fila = []; this.quedasSeguidas = 0; this.boss = null; this.safari = null; this.mistica = null; this.serie = null; this.desvio = null; this.irPara = 0; this.irT = 0; this.relogio = 0; this.bonus = []; this.mapa = MAPA; const h = S.hunt; S.hunt = null; if (h) this.entrar(h, true); }
  get nivelT() { return nivel(this.S.xp); }
  /* bônus do servidor inteiro ('xp', 'captura' ou 'shiny'): por quanto multiplicar agora. A lista vem do servidor e o relógio anda na Partida, igual nos dois lados */
  mais(tipo) { const b = this.bonus.find(x => x.tipo === tipo && x.ini <= this.relogio && this.relogio < x.fim); return b ? 1 + b.pct / 100 : 1; }
  /* TODOS os bônus de XP que valem agora, cada um com o seu fator (1.5 = +50%) e quando acaba. Eles se multiplicam, nunca somam, e valem igual para o treinador e para os pokémons (Wiki, "O que multiplica o seu XP").
     Bônus de XP novo: uma linha aqui. A conta do abate, a janela dos bônus e o XP por hora do Mapa usam esta lista. O nome e o texto que o jogador lê ficam em BONUS_XP, em hunt.js */
  bonusXp() { const l = [], s = this.mais('xp'); if (this.vip) l.push({id: 'vip', fator: VIP.xp, fim: this.S.vip}); if (s > 1) l.push({id: 'servidor', fator: s, fim: this.bonus.find(x => x.tipo === 'xp' && x.ini <= this.relogio && this.relogio < x.fim).fim}); return l; }
  get vezesXp() { return this.bonusXp().reduce((v, b) => v * b.fator, 1); }
  /* a conta tem VIP agora? Quem precisar saber (casas, tela) pergunta aqui */
  get vip() { return this.S.vip > this.relogio; }
  comprarVip(dias) {
    const S = this.S, c = Object.hasOwn(VIP.pacotes, dias) && VIP.pacotes[dias]; if (!c) return 'Esse pacote não existe.'; if (S.ouro < c) return 'Ouro insuficiente.';
    const fim = (this.vip ? S.vip : this.relogio) + dias * DIA; if (fim > this.relogio + VIP.teto * DIA) return 'O seu VIP já vai longe demais. Espere um pouco para somar mais dias.';
    S.ouro -= c; S.vip = fim; this.emit({k: 'vip', dias, fim}); return '';
  }
  st(p) { const nv = nivel(p.xp), k = p.n + ':' + nv + ':' + p.ref; if (p._k !== k) { const e = this.cat.por[p.n]; const s = M.stats(e, p, nv); Object.defineProperty(p, '_k', {value: k, writable: true, configurable: true, enumerable: false}); Object.defineProperty(p, '_s', {value: {nv, s, max: M.hpCombate(s[0]), des: 1 - M.desconto(e, p.iv[5]) / 100}, writable: true, configurable: true, enumerable: false}); } const r = p._s; if (p.hp > r.max) p.hp = r.max; return r; }
  get ritmo() { return this.bici && !this.boss ? BICICLETAS[this.bici].ritmo : 1; }
  usarBici(r) {                         // null guarda a que está em uso; só uma vale por vez, e trocar tem espera
    r = r || ''; if (r && !(ehBici(r) && this.S.itens[kb(r)] > 0)) return 'Você não tem essa bicicleta.'; if (r === this.bici) return '';
    const f = Math.ceil(this.esperaBici / 1000); if (f > 0) return `Espere ${f >= 60 ? Math.floor(f / 60) + ' min ' : ''}${f % 60} s para trocar de bicicleta.`;
    this.bici = r; this.esperaBici = ESPERA_BICI; this.emit({k: 'bici', r}); return '';
  }
  comprarBici(r) {                      // uma de cada; a primeira já sai em uso
    const S = this.S, b = ehBici(r) && BICICLETAS[r]; if (!b) return 'Essa bicicleta não existe.'; if (!b.preco) return 'Essa bicicleta não está à venda.'; if (S.itens[kb(r)] > 0) return 'Você já tem essa bicicleta.'; if (S.ouro < b.preco) return 'Ouro insuficiente.';
    S.ouro -= b.preco; this.ganharBici(r); return '';
  }
  ganharBici(r) { this.S.itens[kb(r)] = 1; if (!this.bici && this.esperaBici <= 0) this.usarBici(r); }
  get vagasCasa() { return this.vip ? 5 : 4; }   // único lugar que diz quantas casas valem ao mesmo tempo
  casasGuardadas(r) { return (this.S.itens[kc(r)] || 0) - this.casas.filter(c => c.r === r).length; }
  comprarCasa(r) {
    const S = this.S, c = ehCasa(r) && CASAS[r]; if (!c) return 'Essa casa não existe.'; if (!c.preco) return 'Essa casa não está à venda.'; if (S.ouro < c.preco) return 'Ouro insuficiente.';
    S.ouro -= c.preco; this.ganharCasa(r); return '';
  }
  ganharCasa(r) { const S = this.S; S.itens[kc(r)] = (S.itens[kc(r)] || 0) + 1; if (this.casas.length < this.vagasCasa) this.abrirCasa(r); this.emit({k: 'casaNova', r}); }   // com vaga, já entra em uso
  abrirCasa(r) { this.casas.push({r, pk: Array(CASAS[r].postos).fill(null)}); }
  usarCasa(r) { if (!ehCasa(r) || this.casasGuardadas(r) < 1) return 'Você não tem essa casa guardada.'; if (this.casas.length >= this.vagasCasa) return `São no máximo ${this.vagasCasa} casas em uso. Guarde uma antes.`; this.abrirCasa(r); return ''; }
  guardarCasa(i) { if (!this.casas[i]) return 'Essa casa não está em uso.'; this.casas.splice(i, 1); return ''; }
  recebe(p) { return this.S.time.includes(p) || p.col != null && this.S.depot.includes(p); }   // só equipe e Coleção
  morar(id, i, posto) {                  // cada pokémon mora numa casa só: quem já tinha uma, muda
    const p = this.achar(id), c = this.casas[i]; if (!p) return 'Pokémon não encontrado.'; if (!c || !(posto >= 0 && posto < c.pk.length)) return 'Essa casa não está em uso.'; if (!this.recebe(p)) return 'Só recebe XP quem está na equipe ou na Coleção.';
    for (const x of this.casas) x.pk = x.pk.map(q => q === p ? null : q); c.pk[posto] = p; return '';
  }
  desocupar(i, posto) { const c = this.casas[i]; if (!c || !c.pk[posto]) return 'Não mora ninguém aí.'; c.pk[posto] = null; return ''; }
  arrumarCasas() { for (const c of this.casas) c.pk = c.pk.map(p => { if (!p || this.recebe(p)) return p || null; this.emit({k: 'saiuDaCasa', p}); return null; }); }
  juntarCasas(r) {                       // 5 iguais viram 1 da seguinte; gasta primeiro as guardadas, e quem morava nas outras continua na equipe ou na Coleção
    const S = this.S, c = ehCasa(r) && CASAS[r]; if (!c || !c.vira) return 'Essa casa não se junta.'; if (!(S.itens[kc(r)] >= JUNTA)) return `Faltam casas: são ${JUNTA} iguais.`;
    for (let t = JUNTA - this.casasGuardadas(r), i = this.casas.length - 1; t > 0 && i >= 0; i--) if (this.casas[i].r === r) { this.casas.splice(i, 1); t--; }
    if ((S.itens[kc(r)] -= JUNTA) <= 0) delete S.itens[kc(r)]; this.ganharCasa(c.vira); return '';
  }
  get fatias() { const m = new Map(); this.casas.slice(0, this.vagasCasa).forEach(c => c.pk.forEach(p => p && m.set(p, CASAS[c.r].xp))); return m; }   // passou das vagas (o VIP venceu): a última fica parada, sem perder o morador
  get novato() { return this.nivelT < SUPOSTO.NOVATO.ate; }
  get p() { return this.S.time[this.S.ativo]; }
  /* vagas abertas da equipe (S.auto.vagas): a pessoa fecha as que não quer usar, e captura nunca entra em vaga fechada. Vaga ocupada conta sempre como aberta */
  get vagas() { return Math.max(this.S.time.length, int(this.S.auto.vagas, 1, TIME, TIME)); }
  apto(p) { return p.ini || nivel(p.xp) <= this.nivelT + 5; }
  /* pedido da Melhor Hunt. Do Centro, entra na hora; de outra hunt, fica marcado em irPara e o tique troca assim que o selvagem da vez cair. Esperar 3 s sem dano não serve: o bando chega junto e a pausa quase nunca vem */
  melhorHunt(n) {
    const S = this.S, h = this.cat.porHunt[n]; if (!this.vip) return 'A Melhor Hunt é só para quem tem VIP.'; if (!S.auto.melhor) return 'A Melhor Hunt está desligada.'; if (!h) return 'Essa hunt não existe.'; if (h.nv > this.nivelT) return `Essa hunt pede treinador nível ${h.nv}.`;
    if (!S.hunt) return this.entrar(n); n = n === S.hunt ? 0 : n; if (n !== this.irPara) this.irT = 0; this.irPara = n; return '';
  }
  entrar(n, livre, auto) {              // auto: foi a Melhor Hunt que trocou
    const h = this.cat.porHunt[n], S = this.S; if (!h) return 'Essa hunt não existe.'; if (this.boss) return 'Você está em uma luta de boss.'; if (this.safari) return 'Você está no Safari. Saia dele antes.'; if (this.mistica) return 'Você está na Arena Mística.';
    if (h.nv > this.nivelT) return `Essa hunt pede treinador nível ${h.nv}.`;
    if (!livre && this.desdeEntrada < AREA) return `Espere ${Math.ceil((AREA - this.desdeEntrada) / 1000)} s para trocar de área.`;
    if (!this.pronto()) return 'Ninguém da equipe está de pé. Cure no Centro Pokémon.';
    const vazia = !livre && this.semDano < AREA ? AREA - this.semDano : 0;
    if (this.serie) this.pararSerie(); S.hunt = S.ultima = n; this.h = h; this.ter = terreno(n); this.w = []; this.corpos = []; this.centro = 0; this.desdeEntrada = 0; this.irPara = 0;
    this.eu = {x: LARG / 2 | 0, y: ALT / 2 | 0, anda: 0, pausa: 0, basico: 0, folga: 0, passos: 5}; this.tr = {x: this.eu.x - 1, y: this.eu.y, anda: 0}; this.rastro = [];
    this.proxima = vazia; if (!vazia) this.onda(); this.emit({k: 'entrou', n, auto: !!auto}); return '';
  }
  pronto() { const S = this.S; if (this.p && this.p.hp > 0 && this.apto(this.p)) return true; const i = S.time.findIndex(p => p.hp > 0 && this.apto(p)); if (i < 0) return false; S.ativo = i; return true; }
  get emLuta() { return !!this.S.hunt && this.semDano < TRAVA; }
  /* o que se perde ao sair no meio da batalha: 3,5% do nível atual do treinador e 1% do nível atual do pokémon em campo. Nunca tira um nível */
  custoFuga() {
    const f = (xp, pct) => { const L = nivel(xp), base = xpTotal(L); return Math.max(0, Math.min(xp - base, arred((xpTotal(L + 1) - base) * pct))); };
    return this.emLuta ? {treinador: f(this.S.xp, FUGA.treinador), pokemon: f(this.p.xp, FUGA.pokemon)} : {treinador: 0, pokemon: 0};
  }
  fugir() {                              // sair já confirmado: só cobra se ainda houver batalha
    const S = this.S, p = this.p; if (!S.hunt) return ''; if (!this.emLuta) return this.sair();
    const c = this.custoFuga(); S.xp -= c.treinador; p.xp -= c.pokemon; this.sair(true, true); this.emit({k: 'fugiu', p, perda: c.treinador, perdaP: c.pokemon}); return '';
  }
  sair(forcado, fuga) {
    if (!this.S.hunt) return ''; if (!forcado && this.emLuta) return 'Você está em batalha. Confirme a saída para ir ao Centro.';   // quem sai no meio da luta usa fugir()
    this.S.hunt = null; this.w = []; this.corpos = []; this.centro = 0; this.emit({k: 'centro', caiu: !!forcado && !fuga}); return '';
  }
  curar() { if (this.S.hunt || this.boss || this.safari || this.mistica) return; this.centro = 0; for (const p of this.S.time) { p.hp = 1e15; this.st(p); } const i = this.S.time.findIndex(p => p.id === this.S.lider); if (i >= 0 && this.apto(this.S.time[i])) this.S.ativo = i; this.emit({k: 'curou'}); } // quem a pessoa escolheu volta para a frente
  /* o time inteiro caiu: o principal volta sozinho com metade da vida, sem gastar item; os outros esperam a cura no Centro */
  retomar() {
    const S = this.S, l = S.time.findIndex(p => p.id === S.lider), i = l >= 0 && this.apto(S.time[l]) ? l : S.time.findIndex(p => this.apto(p)); this.centro = 0;
    if (i < 0) { this.emit({k: 'aviso', m: 'Ninguém da equipe pode voltar: o nível deles está alto demais para o treinador.'}); return; }
    const p = S.time[i], metade = Math.max(1, arred(this.st(p).max * .5)); S.ativo = i; p.hp = Math.max(p.hp, metade); const e = this.entrar(S.ultima, true); if (e) this.emit({k: 'aviso', m: e}); else this.emit({k: 'retomou', p});
  }
  /* ---------- Bosses ---------- */
  /* a arena: um campo aberto e redondo, cercado, igual toda vez */
  arena(n, h) {                         // h: a Arena Mística usa o mesmo campo, com outro nível
    const b = h || BOSSES[n], X = LARG / 2 | 0, Y = ALT / 2 | 0, chao = new Uint8Array(LARG * ALT), obst = [], fora = (x, y) => Math.hypot((x - X) / 12, (y - Y) / 8.5);
    for (let y = 2; y < ALT - 2; y++) for (let x = 2; x < LARG - 2; x++) { const d = fora(x, y); if (d <= 1) chao[y * LARG + x] = 1; else if (d < 1.22 ? (x + y) % 2 === 0 : (x * 7 + y * 13 + n) % 9 === 0) obst.push([x, y, (x * 31 + y * 17) % 10 / 10]); }
    this.h = {n, nv: b.nv, regiao: b.regiao, e: this.cat.por[n], [h ? 'lenda' : 'boss']: true}; this.ter = {obst, lagos: [], chao, pode: (x, y) => chao[y * LARG + x] === 1};
  }
  entrarBoss(n) {
    const S = this.S, b = Object.hasOwn(BOSSES, n) && BOSSES[n]; if (!b) return 'Esse boss não existe.'; if (this.boss) return 'Você já está em uma luta de boss.'; if (this.mistica) return 'Você está na Arena Mística.'; if (this.safari) return 'Você está no Safari. Saia dele antes.'; if (b.nv > this.nivelT) return `Esse boss pede treinador nível ${b.nv}.`; if (!(S.itens.token > 0)) return 'Falta 1 Boss Token. Ele cai nas hunts, com o dobro da chance na Outland.';
    if (S.hunt && this.desdeEntrada < AREA) return `Espere ${Math.ceil((AREA - this.desdeEntrada) / 1000)} s para trocar de área.`; if (!this.pronto()) return 'Ninguém da equipe está de pé. Cure no Centro Pokémon.';
    if (this.serie && this.serie.n !== n) this.pararSerie(); if (S.hunt) this.sair(true, true); if (--S.itens.token <= 0) delete S.itens.token; this.lutarBoss(n); return '';
  }
  lutarBoss(n) {
    const b = BOSSES[n], V = BOSS, X = LARG / 2 | 0, Y = ALT / 2 | 0; this.arena(n); const s = M.stats(this.h.e, {iv: Array(6).fill(V.iv), ref: null, q: 1, pot: 1, semLenda: true}, b.nv), max = M.hpCombate(s[0]) * V.vida * V.dificuldade;   // sem o x4 dos lendários, como na Wiki
    this.boss = {n, t: 0}; this.centro = 0; this.corpos = []; this.alvo = null; this.irPara = 0; this.semDano = 1e9; this.w = [{id: 'boss', boss: true, s, max, hp: max, iv: V.iv, des: 1, x: X, y: Y - 2, cx: X, cy: Y - 2, anda: 0, pausa: V.ritmo, basico: 0, cd: {}, passeio: 1e9}];
    this.eu = {x: X, y: Y + 5, anda: 0, pausa: 0, basico: 0, folga: 0, passos: 9}; this.tr = {x: X - 1, y: Y + 6, anda: 0}; this.rastro = []; this.emit({k: 'bossEntrou', n});
  }
  golpesBoss(e) { const l = BOSS.golpes, fis = e.stats[1] >= e.stats[3]; return l.map((g, i) => ({...g, tipo: e.tipos[i] || e.tipos[0], fis})); }   // o mais forte leva o 1º tipo, e o outro o 2º
  /* dos golpes prontos, o que mais machuca quem está em campo. Imune aos dois: não causa dano. Sem o x1,8 do selvagem */
  ataqueBoss(w, p, e, st) {
    let m = null; const nv = this.h.nv; for (const g of this.golpesBoss(this.h.e)) { const ef = efic(g.tipo, e.tipos); if (!ef || w.cd[g.nome] > 0) continue; const v = (((2 * nv / 5 + 2) * g.poder * Math.max(1, w.s[g.fis ? 1 : 3]) / Math.max(1, st.s[g.fis ? 2 : 4])) / 50 + 2) * 1.5 * ef; if (!m || v > m.v) m = {...g, v, ef}; }
    if (!m) return; w.pausa = BOSS.ritmo; w.cd[m.nome] = m.rec; const v = Math.max(1, arred(m.v * BOSS.dificuldade * penalidade(this.S.time, nv) * (.85 + this.rnd() * .15))); p.hp = Math.max(0, p.hp - v); this.semDano = 0; this.emit({k: 'golpe', de: w, em: this.eu, g: m, v, meu: false, hp: p.hp}); if (!p.hp) this.desmaiar(p);
  }
  vencerBoss() {
    const S = this.S, r = this.rnd, n = this.boss.n, p = this.p, xp = arred(xpSelvagem(this.h.nv) * BOSS.xp * this.vezesXp), loot = []; p.ab++; S.itens.bosspt = (S.itens.bosspt || 0) + 1; (S.dex[n] ??= [0, 0])[0]++;
    if (p.ini && p.ab === AOE.abates) this.emit({k: 'aoe2', p}); if (p.ini && !p.z && p.ab === ZMOVE.abates) this.emit({k: 'zinicial', p});
    for (const [k, c] of premioBoss(n).l) if (r() < c) { S.itens[k] = (S.itens[k] || 0) + 1; loot.push(k); }
    if (r() < CASAS.lendaria.boss) { loot.push(kc('lendaria')); this.emit({k: 'casaCaiu', r: 'lendaria', em: this.w[0]}); this.ganharCasa('lendaria'); }
    S.sessao.xpT += xp; S.sessao.xpP += xp; this.darXp(p, xp); this.fimBoss('venceu', xp, loot);
  }
  /* fim de uma luta: vai ao Centro e, com a repetição do VIP ligada, a enfermeira cura e outra começa */
  fimBoss(como, xp, loot) {
    const S = this.S, n = this.boss.n, dura = this.boss.t, vida = this.w[0] ? this.w[0].hp / this.w[0].max : 0; this.boss = null; this.w = []; this.corpos = []; this.alvo = null; this.eu = {...this.eu, anda: 0};
    if (S.auto.repetir && como !== 'saiu') { const s = this.serie ??= {n, lutas: 0, vitorias: 0, xp: 0, loot: {}, espera: 0}; s.lutas++; if (como === 'venceu') s.vitorias++; s.xp += xp; for (const k of loot) s.loot[k] = (s.loot[k] || 0) + 1; s.espera = BOSS.espera; }
    this.emit({k: 'bossFim', n, como, xp, loot, dura, vida, serie: !!this.serie}); if (como === 'saiu') { this.pararSerie(); S.auto.repetir = false; }
  }
  sairBoss() { if (!this.boss) return 'Você não está em uma luta de boss.'; this.fimBoss('saiu', 0, []); return ''; }
  sairSerie() { return this.pararSerie(); }
  pararSerie(m) { const s = this.serie; if (!s) return ''; this.S.auto.repetir = false; this.serie = null; this.emit({k: 'serieFim', serie: s, m: m || ''}); return ''; }
  proximoBoss() {
    const s = this.serie, S = this.S; if (!S.auto.repetir) return this.pararSerie('Você desligou a repetição.'); if ((s.espera -= DT) > 0) return;
    if (!this.vip) return this.pararSerie('O seu VIP acabou.'); if (!(S.itens.token > 0)) return this.pararSerie('Os seus Boss Tokens acabaram.'); this.curar(); const e = this.entrarBoss(s.n); if (e) this.pararSerie(e);
  }
  /* ---------- Safari ---------- */
  /* a espécie de um selvagem ou corpo: no Safari cada um é de uma; na hunt e no boss, é a do lugar */
  eDe(w) { return w.n ? this.cat.por[w.n] : this.h.e; }
  campoSafari() { this.h = {n: 0, nv: SAFARI.nv, regiao: 'Safari', e: {n: 0, nome: 'Safari', tipos: ['GRASS', 'GROUND'], stats: [], golpes: []}, safari: true}; this.ter = terreno(9973); }
  entrarSafari(q) {
    const S = this.S; if (this.safari) return 'Você já está no Safari.'; if (this.boss || this.mistica) return 'Termine a luta de agora antes de ir ao Safari.'; if (!Number.isInteger(q) || q < 1 || q > SAFARI.max) return `Use de 1 a ${SAFARI.max} tickets por vez.`; if (!(S.itens.safari >= q)) return q > 1 ? `Você não tem ${q} Safari Tickets.` : 'Falta 1 Safari Ticket. Ele cai dos bosses.';
    if (S.hunt && this.desdeEntrada < AREA) return `Espere ${Math.ceil((AREA - this.desdeEntrada) / 1000)} s para trocar de área.`; if (!this.pronto()) return 'Ninguém da equipe está de pé. Cure no Centro Pokémon.'; if (!doTipo('bola').some(k => S.itens[k] > 0)) return 'Leve pelo menos uma pokébola para o Safari.'; if (this.guardados(false).length >= DEPOT) return 'O Depot está cheio. Abra espaço antes de entrar, para não perder o ticket.';
    if (this.serie) this.pararSerie(); if (S.hunt) this.sair(true, true); if ((S.itens.safari -= q) <= 0) delete S.itens.safari;
    this.safari = {ini: this.relogio, fim: this.relogio + tempoSafari(q), q, abates: 0, caps: 0, shV: 0, shC: 0, bolas: 0, novas: 0}; this.campoSafari(); this.w = []; this.corpos = []; this.alvo = null; this.desvio = null; this.centro = 0; this.irPara = 0; this.semDano = 1e9; this.desdeEntrada = 0;
    this.eu = {x: LARG / 2 | 0, y: ALT / 2 | 0, anda: 0, pausa: 0, basico: 0, folga: 0, passos: 5}; this.tr = {x: this.eu.x - 1, y: this.eu.y, anda: 0}; this.rastro = []; this.proxima = 0; this.emit({k: 'safariEntrou', q, ms: tempoSafari(q)}); this.onda(); return '';
  }
  sairSafari() { if (!this.safari) return 'Você não está no Safari.'; this.fimSafari('saiu'); return ''; }
  /* como: 'tempo', 'saiu', 'caiu' ou 'depot'. Só o Depot cheio devolve as horas inteiras que ainda não tinham começado */
  fimSafari(como) {
    const S = this.S, s = this.safari, volta = como === 'depot' ? Math.max(0, Math.floor((s.ini + s.q * SAFARI.minutos * 60000 - this.relogio) / (SAFARI.minutos * 60000))) : 0; if (volta) S.itens.safari = (S.itens.safari || 0) + volta;
    this.safari = null; this.w = []; this.corpos = []; this.alvo = null; this.desvio = null; this.eu = {...this.eu, anda: 0}; this.emit({k: 'safariFim', como, volta, s: {...s, dura: Math.min(this.relogio, s.fim) - s.ini}});
  }
  /* quem está em campo consegue machucar esta espécie? Conta os golpes que ele já sabe, o Z-move e a Investida */
  fere(p, e, nv, a) { const z = zDe(p, e); return e.golpes.some(g => g[2] && g[1] <= nv && efic(g[5], a.tipos)) || !!z && !!efic(z.tipo, a.tipos) || e.tipos.some(k => efic(k, a.tipos)); }
  abaterSafari(w) {
    const S = this.S, p = this.p; this.w = this.w.filter(x => x !== w); this.alvo = null; this.quedasSeguidas = 0; this.corpos.push({id: w.id, x: w.x, y: w.y, n: w.n, t: CORPO}); if (!this.w.length) this.proxima = SUPOSTO.ONDA;
    (S.dex[w.n] ??= [0, 0])[0]++; if (++p.ab === AOE.abates && p.ini) this.emit({k: 'aoe2', p}); if (p.ab === ZMOVE.abates && p.ini && !p.z) this.emit({k: 'zinicial', p}); S.sessao.abates++; this.safari.abates++; this.emit({k: 'cai', em: w, xp: 0, n: w.n});
  }
  /* ---------- Arena Mística ---------- */
  salaMistica() { const m = this.mistica; this.arena(m.n, {nv: m.nv, regiao: 'Arena Mística'}); }
  get esperaSorteio() { const m = this.mistica; return !!m && (m.fase === 'sorteio' || m.fase === 'lancada'); }
  entrarMistica() {
    const S = this.S; if (this.mistica) return 'Você já está na Arena Mística.'; if (S.hunt || this.boss || this.serie || this.safari) return 'A Arena Mística abre no Centro Pokémon. Volte para lá antes.';
    if (!(S.itens.mystic > 0)) return 'Falta 1 Mystic Ticket. Ele cai dos bosses que dão tickets.'; if (!this.melhorBola()) return 'Leve pelo menos 1 pokébola: sem ela não dá para capturar.';
    if (this.guardados(true).length >= DEPOT) return 'A Coleção está cheia, e o lendário capturado vai para ela.'; if (!this.pronto()) return 'Ninguém da equipe está de pé. Cure no Centro Pokémon.';
    if (--S.itens.mystic <= 0) delete S.itens.mystic; this.centro = 0; this.irPara = 0; this.mistica = {fase: 'sorteio', nv: this.nivelT, t: 0}; this.emit({k: 'misticaPede', fase: 'sorteio'}); return '';
  }
  melhorBola() { return Object.keys(MISTICA.bolas).filter(k => this.S.itens[k] > 0).pop(); }
  /* o número que o servidor sorteou. Tudo o que é sorte aqui sai dele, e nunca de this.rnd */
  revelarMistica(sorte) {
    const m = this.mistica; if (!this.esperaSorteio) return 'Nenhum sorteio esperando.'; const r = M.semente(sorte); delete m.sorte; if (m.fase === 'sorteio') this.lutarMistica(r); else this.resultadoMistica(r); return '';
  }
  lutarMistica(r) {
    const m = this.mistica, l = this.cat.misticos, X = LARG / 2 | 0, Y = ALT / 2 | 0; m.n = l[Math.floor(r() * l.length)]; m.fase = 'luta'; m.t = 0; this.salaMistica();
    const iv = Array.from({length: 6}, () => 1 + Math.floor(r() * 32)), s = M.stats(this.h.e, {iv, ref: null, q: SUPOSTO.Q_SELVAGEM, pot: 1}, m.nv), max = M.hpCombate(s[0]) * 5;   // M.stats já põe o x4
    for (const p of this.S.time) p.cd = p.cd.zf ? {zf: p.cd.zf} : {};   // é a única luta que começa com todos os golpes prontos
    this.corpos = []; this.alvo = this.desvio = null; this.semDano = 1e9; this.w = [{id: 'lenda', lenda: true, s, max, hp: max, iv: iv[5], des: 1 - M.desconto(this.h.e, iv[5]) / 100, x: X, y: Y - 2, cx: X, cy: Y - 2, anda: 0, pausa: 0, basico: 0, cd: {}, passeio: 1e9}];
    this.eu = {x: X, y: Y + 5, anda: 0, pausa: 0, basico: 0, folga: 0, passos: 9}; this.tr = {x: X - 1, y: Y + 6, anda: 0}; this.rastro = []; this.emit({k: 'misticaEntrou', n: m.n, nv: m.nv});
  }
  vencerMistica(w) {
    const S = this.S, m = this.mistica, p = this.p; p.ab++; if (p.ini && p.ab === AOE.abates) this.emit({k: 'aoe2', p}); if (p.ini && !p.z && p.ab === ZMOVE.abates) this.emit({k: 'zinicial', p});
    if (!BOSSES[m.n]) (S.dex[m.n] ??= [0, 0])[0]++;   // nos 27 bosses, esse número é o de vitórias contra o boss
    this.w = []; this.alvo = null; m.dura = m.t; m.fase = 'bola'; m.t = MISTICA.escolha; this.corpos = [{id: 'lenda', x: w.x, y: w.y, n: m.n, t: CORPO}]; this.emit({k: 'misticaCaiu', n: m.n, em: w});
  }
  lancarMistica(bola) {
    const S = this.S, m = this.mistica; if (!m || m.fase !== 'bola') return 'Não é hora de jogar a bola.'; if (!Object.hasOwn(MISTICA.bolas, bola) || !(S.itens[bola] > 0)) return 'Você não tem essa pokébola.';
    this.gastar(bola); S.sessao.bolas++; m.fase = 'lancada'; m.t = 0; m.bola = bola; m.chance = Math.min(1, MISTICA.bolas[bola] * this.mais('captura')); m.sh = this.mais('shiny') / 24000; this.emit({k: 'misticaPede', fase: 'lancada', bola}); return '';
  }
  resultadoMistica(r) {
    const S = this.S, m = this.mistica, e = this.cat.por[m.n], shiny = M.temShiny(e) && r() < m.sh, ok = r() < m.chance; let p = null; if (shiny) S.sessao.shV++;
    if (ok) {
      p = M.sortear(e, r); while (p.q < MISTICA.q) p.q = M.sortear(e, r).q; while (M.soma(p.iv) < MISTICA.iv) p.iv = Array.from({length: 6}, () => 1 + Math.floor(r() * 32));
      Object.assign(p, {id: uid(r), n: e.n, xp: xpTotal(MISTICA.nivel), shiny, ini: false, vb: e.preco || 0, hp: 1e15, cd: {}, ab: 0, col: 0}); this.st(p); S.depot.push(p); (S.dex[e.n] ??= [0, 0])[1]++; S.sessao.caps++; if (shiny) S.sessao.shC++;
    }
    this.fimMistica(ok ? 'capturou' : 'escapou', {shiny, p, bola: m.bola, chance: m.chance});
  }
  /* como: 'capturou', 'escapou', 'perdeu' (o time caiu), 'saiu', 'semBola' ou 'ausente' (mais de 10 minutos sem conexão). Em todos o ticket já foi */
  fimMistica(como, mais) {
    const m = this.mistica, w = this.w[0]; this.mistica = null; this.w = []; this.corpos = []; this.alvo = null; if (this.eu) this.eu = {...this.eu, anda: 0};
    this.emit({k: 'misticaFim', como, n: m.n, nv: m.nv, dura: m.dura ?? m.t, vida: w ? w.hp / w.max : 0, ...mais});
  }
  sairMistica() { const m = this.mistica; if (!m) return 'Você não está na Arena Mística.'; if (this.esperaSorteio) return 'Espere o resultado do sorteio.'; this.fimMistica('saiu'); return ''; }
  onda() {
    const usado = new Set([this.eu.y * LARG + this.eu.x]), r = this.rnd; this.w = []; const centros = [], G = AOE.bando[this.areaAqui(this.p)] || 1, F = G > 1 ? AOE.folga : 2;
    for (let b = 0; b < Math.round(BANDOS_AQUI / G); b++) { let c, t = 0; do c = [4 + Math.floor(r() * (LARG - 8)), 4 + Math.floor(r() * (ALT - 8))]; while (t++ < 60 && (!this.ter.pode(c[0], c[1]) || Math.abs(c[0] - this.eu.x) + Math.abs(c[1] - this.eu.y) < 7 || centros.some(o => Math.abs(o[0] - c[0]) + Math.abs(o[1] - c[1]) < 10))); centros.push(c);
      for (let i = 0; i < SUPOSTO.POR_BANDO * G; i++) { let x, y, k = 0; do { x = c[0] + Math.floor(r() * (2 * F + 1)) - F; y = c[1] + Math.floor(r() * (2 * F + 1)) - F; } while (k++ < 60 && (!this.ter.pode(x, y) || usado.has(y * LARG + x))); if (k > 60) continue; usado.add(y * LARG + x);
        const n = this.safari ? this.cat.safari[Math.floor(r() * this.cat.safari.length)] : 0, e = n ? this.cat.por[n] : this.h.e, iv = Array.from({length: 6}, () => 1 + Math.floor(r() * 32)), s = M.stats(e, {iv, ref: null, q: SUPOSTO.Q_SELVAGEM, pot: 1}, this.h.nv), max = M.hpCombate(s[0]) * (this.novato ? SUPOSTO.NOVATO.vida : 5);
        this.w.push({id: uid(r), ...(n && {n}), s, max, iv: iv[5], des: 1 - M.desconto(e, iv[5]) / 100, x, y, cx: c[0], cy: c[1], hp: max, anda: 0, pausa: 0, basico: 0, cd: {}, passeio: 300 + r() * 2500}); } }
    this.emit({k: 'onda', w: this.w});
  }
  /* luta guardada num mapa de outro tamanho: leva todos para lugares livres deste, com a mesma vida, recarga e corpos no chão. Sem sorteio, para página e servidor chegarem ao mesmo lugar */
  acomodar() {
    if (this.mapa === MAPA) return; this.mapa = MAPA; if (!this.S.hunt && !this.boss && !this.safari && !this.mistica?.n || !this.eu) return;
    const eu = this.eu, ax = eu.x, ay = eu.y, X = LARG / 2 | 0, Y = ALT / 2 | 0, usado = new Set(), vaga = (x, y) => { for (let d = 0; d < LARG; d++) for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (Math.max(Math.abs(i), Math.abs(j)) === d && this.ter.pode(x + i, y + j) && !usado.has((y + j) * LARG + x + i)) { usado.add((y + j) * LARG + x + i); return [x + i, y + j]; } return [X, Y]; };
    const poe = (u, x, y) => { [u.x, u.y] = vaga(x, y); delete u.ox; delete u.oy; if (u.anda > 0) u.anda = 0; };
    poe(eu, X, Y); poe(this.tr, X - 1, Y); this.rastro = []; for (const w of this.w) { const dx = w.x - w.cx, dy = w.y - w.cy; w.cx += X - ax; w.cy += Y - ay; w.cx = lim(w.cx, 4, LARG - 5); w.cy = lim(w.cy, 4, ALT - 5); poe(w, w.cx + dx, w.cy + dy); }
    for (const c of this.corpos) [c.x, c.y] = [lim(c.x + X - ax, 2, LARG - 3), lim(c.y + Y - ay, 2, ALT - 3)];
  }
  livre(x, y, quem) { return this.ter.pode(x, y) && !(this.eu !== quem && this.eu.x === x && this.eu.y === y) && !this.w.some(w => w !== quem && w.x === x && w.y === y); }
  // o golpe de maior dano esperado entre os recarregados; se nenhum, a Investida
  escolher(e, st, nv, cd, basicoOk, alvoE, alvoS, z, alvoHp) {
    let m = null; const f = (nome, poder, fis, tipo, rec, basico) => { const ef = efic(tipo, alvoE.tipos); if (!ef) return; const v = (((2 * nv / 5 + 2) * poder * Math.max(1, st[fis ? 1 : 3]) / Math.max(1, alvoS[fis ? 2 : 4])) / 50 + 2) * (e.tipos.includes(tipo) ? 1.5 : 1) * ef; if (!m || v > m.v) m = {nome, poder, fis, tipo, rec, basico, v, ef}; };
    for (const g of e.golpes) if (g[2] && g[1] <= nv && !(cd[g[0]] > 0)) f(g[0], g[2], g[4] === 'F', g[5], g[3] * 1000);
    if (z && !(cd['Z-move'] > 0) && !(z.guarda && m && m.v * .85 >= alvoHp)) { const a = m; f('Z-move', z.poder, z.fis, z.tipo, ZMOVE.rec); if (m !== a) m.z = true; }
    if (!m && basicoOk) { const t = e.tipos.find(k => M.mult(k, alvoE.tipos) > 0); if (t) f('Investida', 30, true, t, 0, true); }
    return m;
  }
  // o mesmo golpe em outro selvagem: na hunt, a raça é igual e a defesa é a dele; no Safari, a raça também é a dele
  forcaEm(g, e, nv, st, w) { const ef = w.n ? efic(g.tipo, this.eDe(w).tipos) : g.ef; return ef && (((2 * nv / 5 + 2) * g.poder * Math.max(1, st[g.fis ? 1 : 3]) / Math.max(1, w.s[g.fis ? 2 : 4])) / 50 + 2) * (e.tipos.includes(g.tipo) ? 1.5 : 1) * ef; }
  // quem mais o golpe pega, além do alvo
  atingidos(p, alvo, g) {
    const a = areaDe(p), eu = this.eu, longe = (u, w) => Math.max(Math.abs(w.x - u.x), Math.abs(w.y - u.y)); if (g?.z) return this.w.filter(w => w !== alvo && longe(alvo, w) <= 1); if (!a) return [];
    if (a === 'aoe') return this.w.filter(w => w !== alvo && noAlcance(eu, w));
    if (this.h.regiao === 'Outland') return []; let m = null; const d = w => Math.hypot(w.x - alvo.x, w.y - alvo.y) * 100 + Math.hypot(w.x - eu.x, w.y - eu.y);
    for (const w of this.w) if (w !== alvo && longe(alvo, w) <= 1 && (!m || d(w) < d(m) - 1e-9)) m = w; return m ? [m] : [];
  }
  // o golpe em área que vale para este pokémon na hunt de agora: o AoE2 não funciona na Outland
  areaAqui(p) { const a = areaDe(p); return a === 'aoe2' && this.h.regiao === 'Outland' ? '' : a; }
  // quem o golpe em área acertou vem correndo; quem está fora do alcance dele fica onde está
  chamar(p, alvo, mais) { if (this.areaAqui(p)) for (const w of [alvo, ...mais.map(o => o.em)]) if (!w.vem) { w.vem = true; w.passeio = 0; } }
  passo(u, x, y, dur) { u.ox = u.x; u.oy = u.y; u.dur = dur; u.x = x; u.y = y; u.anda = dur + (u.anda > -DT && u.anda < 0 ? u.anda : 0); }   // quem anda sem parar leva a sobra do tique para o passo seguinte: sem isso, 270 ms virariam 300
  tick() {
    const S = this.S, r = this.rnd; this.t += DT; this.semDano += DT; this.desdeEntrada += DT; this.esperaBola -= DT; this.esperaPocao -= DT; this.esperaTroca -= DT; if (this.esperaBici > 0) this.esperaBici -= DT; if (this.esperaOrdem > 0) this.esperaOrdem -= DT;
    for (const q of S.time) if (q.cd.zf && (q.cd.zf -= DT) <= 0) delete q.cd.zf;   // espera para trocar entre Físico e Especial
    if (this.safari) { if (this.relogio >= this.safari.fim) return this.fimSafari('tempo'); if (this.guardados(false).length >= DEPOT) return this.fimSafari('depot'); }
    if (this.mistica && this.mistica.fase !== 'luta') {   // ninguém luta: só corre o tempo de escolher a bola
      const m = this.mistica; if (m.fase !== 'bola') return; S.sessao.t += DT; for (const c of this.corpos) c.t = CORPO * m.t / MISTICA.escolha; if ((m.t -= DT) > 0) return; const b = this.melhorBola(); if (b) this.lancarMistica(b); else this.fimMistica('semBola'); return;
    }
    if (!S.hunt && !this.boss && !this.safari && !this.mistica) { if (this.serie) this.proximoBoss(); else if (this.centro > 0 && (this.centro -= DT) <= 0) this.retomar(); return; }
    if (this.boss) this.boss.t += DT; if (this.mistica) this.mistica.t += DT;
    if (this.irPara && (!this.vip || !S.auto.melhor)) this.irPara = 0;
    if (this.irPara && this.desdeEntrada >= AREA && ((this.irT += DT) > IR_MAX || !this.alvo || !this.emLuta)) { const n = this.irPara; this.irPara = 0; if (!this.entrar(n, false, true)) return; }   // !alvo: o da vez acabou de cair. Com as mesmas esperas de quem troca pelo Mapa
    S.sessao.t += DT;
    for (const c of this.corpos) c.t -= DT; if (this.corpos.length && this.corpos[0].t <= 0) this.corpos = this.corpos.filter(c => c.t > 0);
    if (S.auto.bola && this.esperaBola <= 0 && this.corpos.length) { const b = S.auto.bolas.find(k => S.itens[k] > 0); if (b) this.arremessar(this.corpos[0].id, b); }
    if (!this.w.length) { if ((this.proxima -= DT) <= 0) this.onda(); }
    const eu = this.eu, p = this.p, st = this.st(p), e = this.cat.por[p.n];
    for (const k in p.cd) if (k !== 'zf' && (p.cd[k] -= DT) <= 0) delete p.cd[k];
    eu.basico -= DT; eu.pausa -= DT; eu.anda -= DT; eu.folga -= DT; this.tr.anda -= DT;
    if (S.auto.pocao && this.esperaPocao <= 0 && p.hp < st.max * S.auto.limiar / 100) this.pocao();
    // o alvo é o selvagem mais próximo; só há troca de golpes encostado
    const dist = w => { const a = Math.abs(w.x - eu.x), b = Math.abs(w.y - eu.y); return Math.max(a, b) + .5 * Math.min(a, b); }, perto = w => Math.max(Math.abs(w.x - eu.x), Math.abs(w.y - eu.y)) <= (w.boss || w.lenda ? 2 : 1);   // o boss é gigante: a luta começa a duas casas
    if (this.safari && this.w.length) { const pega = new Map(), ok = w => { if (!pega.has(w.n)) pega.set(w.n, this.fere(p, e, st.nv, this.eDe(w))); return pega.get(w.n); }; if (this.w.some(w => !ok(w))) { this.w = this.w.filter(ok); if (!this.w.length) this.proxima = SUPOSTO.ONDA; if (this.alvo && !this.w.includes(this.alvo)) this.alvo = null; } }   // imune a tudo o que ele tem: foge, senão a caçada travaria
    let alvo = null; for (const w of this.w) if (!alvo || dist(w) < dist(alvo) - 1e-9) alvo = w; if (this.alvo && this.alvo.hp > 0 && this.w.includes(this.alvo) && perto(this.alvo)) alvo = this.alvo;
    // o mais próximo estava cercado pelo próprio bando: vai até quem dá para alcançar (desvio), sem mudar de ideia no meio, até encostar em alguém
    if (this.desvio) { if (!alvo || perto(alvo) || !this.w.includes(this.desvio)) this.desvio = null; else alvo = this.desvio; } this.alvo = alvo;
    // quem levou golpe em área (w.vem) corre até encostar no pokémon. Continua apanhando junto, mas só o alvo revida (pedido do dono do projeto, 29/12/2026)
    const chega = w => { if (perto(w) || (w.passeio -= DT) > 0) return; let m = null, md = dist(w); for (let i = 0; i < 9; i++) { const x = w.x + i % 3 - 1, y = w.y + (i / 3 | 0) - 1, d = dist({x, y}); if (d < md - .1 && this.livre(x, y, w)) { md = d; m = [x, y]; } } if (!m) { m = this.caminho(w, eu); if (m && !this.livre(m[0], m[1], w)) m = null; } if (m) { w.passeio = 0; this.passo(w, m[0], m[1], CORRE); } else w.passeio = 500; };
    for (const w of this.w) { w.anda -= DT; w.pausa -= DT; w.basico -= DT; for (const k in w.cd) if ((w.cd[k] -= DT) <= 0) delete w.cd[k];
      if (w.vem && (w !== alvo || !perto(w))) { if (w.anda <= 0) chega(w); continue; }
      if (w !== alvo && w.anda <= 0 && alvo && w.cx === alvo.cx && w.cy === alvo.cy && dist(w) < 7) { if (areaDe(p) === 'aoe' && !noAlcance(eu, w)) continue;   // o bando do alvo chega junto (com o AoE, só quem está no alcance do golpe), mas só o alvo troca golpes (visto no vídeo)
        if (!perto(w) && (w.passeio -= DT) <= 0) { w.passeio = 0; let m = null, md = dist(w); for (let i = 0; i < 9; i++) { const x = w.x + i % 3 - 1, y = w.y + (i / 3 | 0) - 1, d = dist({x, y}); if (d < md - .1 && this.livre(x, y, w)) { md = d; m = [x, y]; } } if (m) this.passo(w, m[0], m[1], 700); } continue; }
      if (w !== alvo && (w.passeio -= DT) <= 0) { w.passeio = 2500 + r() * 5000; const x = w.x + Math.floor(r() * 3) - 1, y = w.y + Math.floor(r() * 3) - 1; if (Math.abs(x - w.cx) <= 3 && Math.abs(y - w.cy) <= 3 && this.livre(x, y, w)) this.passo(w, x, y, 800); } }
    // o treinador segue um passo atrás
    if (this.tr.anda <= 0 && this.rastro.length > 0) { const [x, y] = this.rastro.shift(); this.passo(this.tr, x, y, PASSO_TREINADOR * this.ritmo); if (this.rastro.length > 3) this.rastro.shift(); }
    if (!alvo || eu.anda > 0) return;
    if (!perto(alvo)) {
      if (eu.folga > 0) return; let c = this.caminho(eu, alvo); if (!c) { this.alvo = alvo = this.desvio = this.alcancavel(eu); c = alvo && this.caminho(eu, alvo); if (!c) return; }
      if (!this.bici && eu.passos-- <= 0) { const {cada, dura} = PAUSA; eu.passos = cada[0] + Math.floor(r() * (cada[1] - cada[0] + 1)); eu.folga = dura[0] + r() * (dura[1] - dura[0]); return; }   // a pé, para um pouco, olha em volta e segue; de bicicleta, vai direto
      this.rastro.push([eu.x, eu.y]); this.passo(eu, c[0], c[1], PASSO * this.ritmo); return;
    }
    eu.folga = 0;
    if (alvo.anda > 0) return;
    if (eu.pausa <= 0) { const ae = this.eDe(alvo), g = this.escolher(e, st.s, st.nv, p.cd, eu.basico <= 0, ae, alvo.s, zDe(p, e), alvo.hp);
      if (g) { eu.pausa = Math.max(400, 900 - 10 * p.iv[5]); if (g.basico) eu.basico = 2000 - 10 * p.iv[5]; else p.cd[g.nome] = g.rec * st.des;
        const v = Math.max(1, arred(g.v * (.85 + r() * .15))); alvo.hp = Math.max(0, alvo.hp - v); this.semDano = 0;
        const mais = this.atingidos(p, alvo, g).filter(w => !w.n || efic(g.tipo, this.eDe(w).tipos)).map(w => { const v = Math.max(1, arred(this.forcaEm(g, e, st.nv, st.s, w) * (.85 + r() * .15))); w.hp = Math.max(0, w.hp - v); return {em: w, v}; }); this.chamar(p, alvo, mais);
        this.emit({k: 'golpe', de: eu, em: alvo, g, v, meu: true, hp: alvo.hp, area: g.z ? 'z' : areaDe(p), mais});
        for (const o of mais) if (!o.em.hp) this.abater(o.em); if (!alvo.hp) { this.abater(alvo); return; } this.alvo = alvo; }
      else if (!e.golpes.some(x => x[2] && efic(x[5], ae.tipos))) this.emit({k: 'imune'}); }
    if (alvo.boss) { if (alvo.pausa <= 0) this.ataqueBoss(alvo, p, e, st); return; }
    if (alvo.pausa <= 0) { const g = this.escolher(this.eDe(alvo), alvo.s, this.h.nv, alvo.cd, alvo.basico <= 0, e, st.s);
      if (g) { alvo.pausa = 1400; if (g.basico) alvo.basico = 2000 - 10 * alvo.iv; else alvo.cd[g.nome] = g.rec * alvo.des;
        const v = Math.max(1, arred(g.v * (this.novato ? SUPOSTO.NOVATO.dano : 1.8) * (.85 + r() * .15))); p.hp = Math.max(0, p.hp - v); this.semDano = 0; this.emit({k: 'golpe', de: alvo, em: eu, g, v, meu: false, hp: p.hp});
        if (!p.hp) this.desmaiar(p); } }
  }
  caminho(u, a) {                       // busca em largura até encostar em a; devolve o primeiro passo
    if (++busca > 2e9) { VISTO.fill(0); busca = 1; } const casa = u.y * LARG + u.x, chao = this.ter.chao; let fim = 1; for (const w of this.w) VISTO[w.y * LARG + w.x] = busca; VISTO[casa] = busca; FILA[0] = casa;
    for (let i = 0; i < fim; i++) { const b = FILA[i]; if (i && Math.abs(b % LARG - a.x) <= 1 && Math.abs((b / LARG | 0) - a.y) <= 1) { let c = b; while (PAI[c] !== casa) c = PAI[c]; return [c % LARG, c / LARG | 0]; }
      for (const d of VIZ) { const c = b + d; if (chao[c] && VISTO[c] !== busca) { VISTO[c] = busca; PAI[c] = b; FILA[fim++] = c; } } }
    return null;
  }
  /* o selvagem a menos passos de u, contando só os que têm caminho livre. Só é chamada quando o mais próximo em linha reta não tem */
  alcancavel(u) {
    let m = null; const casa = u.y * LARG + u.x, onde = new Map(this.w.map(w => [w.y * LARG + w.x, w])), visto = new Set([casa]), q = [casa];
    for (let i = 0; i < q.length && !m; i++) for (const d of VIZ) { const c = q[i] + d; if (onde.has(c)) { m = onde.get(c); break; } if (this.ter.chao[c] && !visto.has(c)) { visto.add(c); q.push(c); } }
    return m;
  }
  abater(w) {
    if (w.boss) return this.vencerBoss(); if (w.lenda) return this.vencerMistica(w); if (this.safari) return this.abaterSafari(w);
    const S = this.S, h = this.h, p = this.p, xp = arred(xpSelvagem(h.nv) * this.vezesXp), o = ouroSelvagem(h.nv), r = this.rnd; this.w = this.w.filter(x => x !== w); this.alvo = null; this.quedasSeguidas = 0;
    this.corpos.push({id: w.id, x: w.x, y: w.y, n: h.n, t: CORPO}); if (!this.w.length) this.proxima = SUPOSTO.ONDA;
    (S.dex[h.n] ??= [0, 0])[0]++; if (++p.ab === AOE.abates && p.ini) this.emit({k: 'aoe2', p}); if (p.ab === ZMOVE.abates && p.ini && !p.z) this.emit({k: 'zinicial', p}); S.ouro += o.total; const s = S.sessao; s.abates++; s.ouro += o.total; s.xpT += xp; s.xpP += xp;
    this.emit({k: 'cai', em: w, xp, ouro: o});
    for (const d of this.cat.pedras(h.e)) if (r() < this.cat.chancePedra(h.e)) { S.pedras[d] = (S.pedras[d] || 0) + 1; s.pedras++; this.emit({k: 'pedra', d, em: w}); }
    const bl = BICICLETAS.lendaria; if (h.nv > bl.acima && !(S.itens[kb('lendaria')] > 0) && r() < bl.chance) { this.emit({k: 'biciCaiu', r: 'lendaria', em: w}); this.ganharBici('lendaria'); }
    const cm = CASAS.mitica; if (h.nv > cm.acima && !(S.itens[kc('mitica')] > 0) && r() < cm.chance) { this.emit({k: 'casaCaiu', r: 'mitica', em: w}); this.ganharCasa('mitica'); }
    if (h.regiao === 'Outland' && r() < AOE.chance) { S.itens.aoefrag = (S.itens.aoefrag || 0) + 1; this.emit({k: 'fragCaiu', em: w, q: S.itens.aoefrag}); }
    if (h.regiao === 'Outland' && r() < MEGA.chance) { S.itens.megafrag = (S.itens.megafrag || 0) + 1; this.emit({k: 'megaFrag', em: w, sh: false, q: S.itens.megafrag}); }
    if (r() < (h.regiao === 'Outland' ? BOSS.outland : BOSS.chance)) { S.itens.token = (S.itens.token || 0) + 1; this.emit({k: 'tokenCaiu', em: w, q: S.itens.token}); }
    this.darXp(p, xp);
  }
  darXp(p, xp) {                         // treinador, quem lutou, equipe e casas
    const S = this.S, a = this.nivelT; S.xp += xp; if (this.nivelT > a) this.emit({k: 'nivelT', nv: this.nivelT});
    const casa = this.fatias; for (const q of S.time) if (q === p || casa.has(q) || q.hp > 0) this.dar(q, q === p ? xp : xp * (casa.get(q) || .05));
    for (const [q, f] of casa) if (!S.time.includes(q)) this.dar(q, xp * f);
  }
  dar(p, xp) { const a = nivel(p.xp); p.xp += xp; const b = nivel(p.xp); if (b > a) { if (p.hp > 0) p.hp = 1e15; this.st(p); this.emit({k: 'nivel', p, nv: b}); } }
  desmaiar(p) {
    const S = this.S; this.emit({k: 'desmaiou', p});
    if (S.auto.revive) { const k = doTipo('revive').find(i => S.itens[i] > 0); if (k) { this.usar(k, p); this.esperaPocao = 0; return; } }
    const i = S.time.findIndex(q => q.hp > 0 && this.apto(q)); if (i >= 0) { S.ativo = i; this.eu.pausa = 0; this.emit({k: 'entraOutro', p: this.p}); return; }
    if (this.safari) return this.fimSafari('caiu');
    if (this.boss) { this.fimBoss('perdeu', 0, []); return; } if (this.mistica) { this.fimMistica('perdeu'); return; }   // no boss ninguém perde XP; só a entrada não volta
    const L = this.nivelT, perda = Math.max(0, Math.min(S.xp - xpTotal(this.h.nv), arred((xpTotal(L + 1) - xpTotal(L)) * .1))); S.xp -= perda; S.sessao.quedas++; this.quedasSeguidas++; const de = this.h.n; this.sair(true); S.ultima = de; this.emit({k: 'caiuTime', perda});
    this.centro = SUPOSTO.VOLTA; if (this.quedasSeguidas % 3 === 0) this.emit({k: 'aviso', m: `O time caiu ${this.quedasSeguidas} vezes sem derrotar ninguém. Escolha uma hunt mais fácil.`});   // a perda de XP nunca tira o nível que a hunt pede, para a volta não travar
  }
  pocao() { const k = doTipo('pocao').find(i => this.S.itens[i] > 0); if (k) { this.usar(k, this.p); this.esperaPocao = SUPOSTO.POCAO; } }
  usar(k, p) {
    const S = this.S, i = ITENS[k]; if (!i || !(S.itens[k] > 0)) return 'Você não tem esse item.'; const st = this.st(p);
    if (i.tipo === 'pocao' && (p.hp <= 0 || p.hp >= st.max)) return p.hp <= 0 ? 'Poção não levanta quem desmaiou. Use um Revive.' : 'A vida já está cheia.'; if (i.tipo === 'revive' && p.hp > 0) return 'O Revive é só para quem desmaiou.';
    const a = p.hp; p.hp = Math.min(st.max, a + (i.cura || Math.max(1, arred(st.max * i.pct)))); this.gastar(k); this.emit({k: 'cura', p, v: p.hp - a, item: k}); return '';
  }
  gastar(k) { const S = this.S; if (--S.itens[k] <= 0) delete S.itens[k]; S.sessao.gasto += ITENS[k].preco; }
  arremessar(id, bola) {
    const S = this.S, c = this.corpos.find(x => x.id === id), r = this.rnd; if (!c) return 'Esse corpo já sumiu.'; if (!(S.itens[bola] > 0)) return 'Você não tem essa pokébola.'; if (this.esperaBola > 0) return ''; if (this.guardados(false).length >= DEPOT) return 'O Depot está cheio.';
    const e = this.cat.por[c.n], sf = this.safari, extra = sf ? SAFARI.bonus : 1, shiny = M.temShiny(e) && e.grupo !== 'Outland' && r() < extra * this.mais('shiny') / 24000, chance = this.cat.chance(e, bola, this.mais('captura') * extra), ok = r() < chance; this.gastar(bola); S.sessao.bolas++; this.esperaBola = ENTRE_BOLAS; this.corpos = this.corpos.filter(x => x !== c); if (shiny) S.sessao.shV++; if (sf) { sf.bolas++; if (shiny) sf.shV++; if (ok) { sf.caps++; if (shiny) sf.shC++; if (!(S.dex[e.n]?.[1] > 0)) sf.novas++; } }
    let p = null, onde = '';
    if (ok) { p = M.sortear(e, r); if (shiny) { while (p.iv.reduce((a, b) => a + b) <= 110) p.iv = Array.from({length: 6}, () => 1 + Math.floor(r() * 32)); S.sessao.shC++; }
      Object.assign(p, {id: uid(r), n: e.n, xp: xpTotal(sf ? this.cat.capSafari(e) : Math.min(this.cat.nascer(e), e.nv)), shiny, ini: false, vb: e.preco || 0, hp: 1e15, cd: {}, ab: 0, col: null}); this.st(p); if (this.vaiParaColecao(e, p)) p.col = 0; onde = S.time.length < this.vagas ? 'time' : 'depot'; S[onde].push(p); (S.dex[e.n] ??= [0, 0])[1]++; S.sessao.caps++; if (S.auto.bola && S.auto.parar) S.auto.bola = false; }
    this.emit({k: 'bola', bola, em: c, ok, shiny, p, onde, chance}); return '';
  }
  trocar(i) {
    const S = this.S, p = S.time[i]; if (!p || i === S.ativo) return ''; if (p.hp <= 0) return 'Esse pokémon está desmaiado.'; if (!this.apto(p)) return `Nível alto demais: ele pede treinador nível ${nivel(p.xp) - 5}.`;
    if ((S.hunt || this.boss || this.safari || this.mistica) && this.esperaTroca > 0) return `Espere ${Math.ceil(this.esperaTroca / 1000)} s para trocar de novo.`; S.ativo = i; S.lider = p.id; this.esperaTroca = TROCA; this.emit({k: 'entraOutro', p}); return '';
  }
  mover(id) {                           // equipe <-> depot
    const S = this.S, i = S.time.findIndex(p => p.id === id); if (i >= 0) { if (S.time.length === 1) return 'A equipe precisa de pelo menos um pokémon.'; if (i === S.ativo) return 'Esse está em campo. Troque de pokémon antes.'; const a = this.p; S.depot.push(...S.time.splice(i, 1)); S.ativo = S.time.indexOf(a); this.arrumarCasas(); return ''; }
    const j = S.depot.findIndex(p => p.id === id); if (j < 0) return 'Pokémon não encontrado.'; if (S.time.length >= TIME) return `A equipe está cheia: são ${TIME}.`; if (S.time.length >= this.vagas) S.auto.vagas = S.time.length + 1; S.time.push(...S.depot.splice(j, 1)); return '';
  }
  guardados(col) { return this.S.depot.filter(p => (p.col != null) === col); }
  vaiParaColecao(e, p) { const c = this.S.auto.col; return !!(c.shiny && p.shiny || c.pot && p.pot >= c.pot || c.q && p.q >= c.q || c.iv && M.soma(p.iv) >= c.iv || c.nota && nota(e, p) >= c.nota) && this.guardados(true).length < DEPOT; }
  achar(id) { return [...this.S.time, ...this.S.depot].find(p => p.id === id); }
  colecao(id, pasta) {                  // é só uma marca: null = fora da Coleção, 0 = Geral, 1 a 5 = pastas da pessoa
    const p = this.achar(id); if (!p) return 'Pokémon não encontrado.'; if (pasta != null && !(pasta >= 0 && pasta <= this.S.pastas.length)) return 'Essa pasta não existe.';
    if (pasta != null && p.col == null && this.guardados(true).length >= DEPOT) return 'A Coleção está cheia.'; p.col = pasta; this.arrumarCasas(); return '';
  }
  criarPasta(nome) { const S = this.S; nome = String(nome || '').trim().slice(0, 14); if (!nome) return 'Dê um nome para a pasta.'; if (S.pastas.length >= PASTAS) return `São no máximo ${PASTAS} pastas.`; S.pastas.push(nome); return ''; }
  apagarPasta(i) { const S = this.S; if (!(i >= 1 && i <= S.pastas.length)) return 'Essa pasta não existe.'; S.pastas.splice(i - 1, 1); for (const p of [...S.time, ...S.depot]) if (p.col === i) p.col = 0; else if (p.col > i) p.col--; return ''; }
  ordem(id) { const i = this.S.time.findIndex(p => p.id === id); return i < 1 ? '' : this.posicionar(id, i - 1); }
  /* muda alguém de lugar na equipe, com 10 s de espera entre uma mudança e outra. Quem desmaia dá lugar ao primeiro da ordem que estiver de pé. Quem passa a ser o 1º vira o principal.
     Na hunt, quem está em campo continua em campo, em luta ou não: mudar a ordem nunca tira ninguém da briga. No Centro, o novo 1º já fica em campo */
  posicionar(id, para) {
    const S = this.S, i = S.time.findIndex(p => p.id === id), a = this.p, um = S.time[0]; if (i < 0) return 'Esse pokémon não está na equipe.'; if (!(para >= 0 && para < S.time.length)) return 'Esse lugar não existe.'; if (i === para) return '';
    if (this.esperaOrdem > 0) return `Espere ${Math.ceil(this.esperaOrdem / 1000)} s para mudar a ordem de novo.`; S.time.splice(para, 0, ...S.time.splice(i, 1)); this.esperaOrdem = ORDEM; S.ativo = S.time.indexOf(a);
    const p = S.time[0]; if (p !== um) { S.lider = p.id; if (!S.hunt && !this.boss && !this.safari && !this.mistica && p.hp > 0 && this.apto(p)) S.ativo = 0; } return '';
  }
  refinar(id, i, uso) {                 // uso: quantas pedras de cada tipo, ex. {Fire: 200, Feather: 300}
    const S = this.S, p = this.achar(id); if (!p || !(i >= 0 && i < 5)) return 'Esse atributo não refina.'; const c = custoRefino(p.ref[i] + 1), ok = this.cat.pedras(this.cat.por[p.n]); if (p.ref[i] >= 100) return 'Esse atributo já está no máximo.';
    let t = 0; for (const k in uso) { const q = uso[k]; if (!ok.includes(k) || !Number.isInteger(q) || q < 0 || q > (S.pedras[k] || 0)) return `Faltam pedras: o degrau custa ${c}.`; t += q; } if (t !== c) return `Faltam pedras: o degrau custa ${c}.`;
    if (p.col == null && this.guardados(true).length >= DEPOT) return 'A Coleção está cheia, e quem é refinado vai para ela.';
    const f = p.hp > 0 ? Math.min(1, p.hp / this.st(p).max) : 0; for (const k in uso) if (uso[k] && (S.pedras[k] -= uso[k]) <= 0) delete S.pedras[k]; p.ref[i]++; if (p.col == null) p.col = 0; if (f) { p.hp = 1e15; p.hp = Math.max(1, Math.round(this.st(p).max * f)); } this.emit({k: 'refinou', p, i}); return '';
  }
  montarDisco() { const I = this.S.itens; if (!(I.aoefrag >= AOE.pecas)) return `Faltam fragmentos: são ${AOE.pecas} por disco.`; if ((I.aoefrag -= AOE.pecas) <= 0) delete I.aoefrag; I.aoe = (I.aoe || 0) + 1; this.emit({k: 'montou'}); return ''; }
  trocarPontos(k, q) { const I = this.S.itens; q = int(q, 1, 9999, 1); if (!Object.hasOwn(LOJA, k)) return 'Esse item não está na loja de troca.'; if (!(I.bosspt >= LOJA[k] * q)) return 'Faltam Boss Points.'; if ((I.bosspt -= LOJA[k] * q) <= 0) delete I.bosspt; I[k] = (I[k] || 0) + q; return ''; }
  montarZ() { const I = this.S.itens; if (!(I.zfrag >= AOE.pecas)) return `Faltam fragmentos: são ${AOE.pecas} por disco.`; if ((I.zfrag -= AOE.pecas) <= 0) delete I.zfrag; I.zmove = (I.zmove || 0) + 1; this.emit({k: 'montou', z: true}); return ''; }
  aplicarAoe(id) {                      // gasta 1 disco; é para sempre, e quem recebe vai para a Coleção, como no refino, para não ser vendido sem querer
    const S = this.S, p = this.achar(id); if (!p) return 'Pokémon não encontrado.'; if (p.aoe) return 'Ele já tem o AoE.'; if (!(S.itens.aoe > 0)) return 'Falta 1 Disco AoE.';
    if (p.col == null && this.guardados(true).length >= DEPOT) return 'A Coleção está cheia, e quem recebe o AoE vai para ela.'; if (--S.itens.aoe <= 0) delete S.itens.aoe; p.aoe = true; if (p.col == null) p.col = 0; this.emit({k: 'aoe', p}); return '';
  }
  aplicarZ(id, tipo) {                  // gasta 1 disco; também para sempre, e também leva para a Coleção
    const S = this.S, p = this.achar(id); if (!p) return 'Pokémon não encontrado.'; if (p.z) return 'Ele já tem o Z-move de um disco.'; if (!this.cat.por[p.n].tipos.includes(tipo)) return 'O Z-move tem de ser de um dos tipos dele.'; if (!(S.itens.zmove > 0)) return 'Falta 1 Disco Z-move.';
    if (p.col == null && this.guardados(true).length >= DEPOT) return 'A Coleção está cheia, e quem recebe o Z-move vai para ela.'; if (--S.itens.zmove <= 0) delete S.itens.zmove; p.z = tipo; if (p.zt) p.zt = tipo; if (p.col == null) p.col = 0; this.emit({k: 'zmove', p}); return '';
  }
  trocarZ(id, tipo, fis) {              // a raça do golpe e se ele é Físico (ATK contra DEF) ou Especial (SP.ATK contra SP.DEF), numa troca só
    const p = this.S.time.find(p => p.id === id); if (!p) return 'Leve o pokémon para a equipe para trocar.'; const e = this.cat.por[p.n], z = zDe(p, e); if (!z) return 'Ele não tem o Z-move.'; if (!racasZ(p, e).includes(tipo)) return 'O Z-move tem de ser de uma das raças dele.'; if (z.tipo === tipo && z.fis === !!fis) return 'O Z-move dele já está assim.'; if (p.cd.zf > 0) return `Espere ${Math.ceil(p.cd.zf / 1000)} s para trocar de novo.`;
    if (fis) p.zf = true; else delete p.zf; if (z.tipo !== tipo) p.zt = tipo; p.cd.zf = ZMOVE.espera; return '';
  }
  fabricarMega(n, sh) {                 // 5 fragmentos viram a Mega Stone da forma escolhida; sh: a versão shiny, com os fragmentos dela
    const I = this.S.itens, e = this.cat.por[n], k = kf(sh); if (!e || !e.selos.includes('MEGA')) return 'Essa Mega não existe.'; if (!(I[k] >= MEGA.pecas)) return `Faltam fragmentos: são ${MEGA.pecas} por Mega Stone.`;
    if ((I[k] -= MEGA.pecas) <= 0) delete I[k]; I[km(n, sh)] = (I[km(n, sh)] || 0) + 1; this.emit({k: 'megaPedra', n, sh: !!sh}); return '';
  }
  virar(p, n) { this.st(p); p.n = n; p.cd = p.cd.zf ? {zf: p.cd.zf} : {}; this.st(p); if (p.col == null) p.col = 0; }   // st() corta a vida no máximo da forma: ela nunca sobe, só desce se não couber
  megaevoluir(id, n) {
    const S = this.S, p = this.achar(id); if (!p) return 'Pokémon não encontrado.'; if (!this.cat.megas[p.n]?.includes(n)) return 'Ele não tem essa Mega.'; const k = km(n, p.shiny); if (!(S.itens[k] > 0)) return `Falta 1 ${p.shiny ? 'Shiny ' : ''}Mega Stone dessa forma.`;
    if (p.col == null && this.guardados(true).length >= DEPOT) return 'A Coleção está cheia, e quem megaevolui vai para ela.'; if (--S.itens[k] <= 0) delete S.itens[k]; this.virar(p, n); (S.dex[n] ??= [0, 0])[1]++; this.emit({k: 'mega', p}); return '';
  }
  retroceder(id) {                      // a Mega volta à espécie base; a pedra gasta não volta
    const S = this.S, p = this.achar(id), e = p && this.cat.por[p.n]; if (!p) return 'Pokémon não encontrado.'; if (!e.selos.includes('MEGA')) return 'Ele não é uma Mega.'; if (S.ouro < MEGA.voltar) return 'Ouro insuficiente.';
    if (p.col == null && this.guardados(true).length >= DEPOT) return 'A Coleção está cheia.'; S.ouro -= MEGA.voltar; this.virar(p, e.base); this.emit({k: 'desmega', p}); return '';
  }
  venderTudo() { const S = this.S, l = S.depot.filter(p => p.col == null && !p.ini); let t = 0; for (const p of l) t += preco(p); S.ouro += t; S.depot = S.depot.filter(p => !l.includes(p)); return {q: l.length, t}; }
  vender(id) { const S = this.S, j = S.depot.findIndex(p => p.id === id); if (j < 0) return 'Só se vende quem está no Depot.'; if (S.depot[j].col != null) return 'Está na Coleção. Devolva ao Depot para vender.'; if (S.depot[j].ini) return 'O pokémon inicial não pode ser vendido.'; S.ouro += preco(S.depot[j]); S.depot.splice(j, 1); return ''; }
  maxCompra(k) { return Math.min(9999, Math.floor(this.S.ouro / ITENS[k].preco)); }
  /* venda de itens ao NPC. Sempre abaixo do preço de compra: comprar e vender nunca dá lucro */
  valorItem(k, q) { return Math.floor(ITENS[k].preco * q * REVENDA); }
  venderItem(k, q) {
    const S = this.S, i = Object.prototype.hasOwnProperty.call(ITENS, k) ? ITENS[k] : null; if (!i || !VENDE.includes(i.tipo)) return 'Esse item não se vende no Market.'; if (!Number.isSafeInteger(q) || q < 1) return 'Escolha quantos quer vender.'; if (!(S.itens[k] >= q)) return 'Você não tem tudo isso.';
    S.ouro += this.valorItem(k, q); if ((S.itens[k] -= q) <= 0) delete S.itens[k]; return '';
  }
  maxPedra() { return Math.min(9999, Math.floor(this.S.ouro / PRECO_PEDRA)); }
  comprarPedra(k, q) {                  // k: nome da pedra, ex. 'Fire'. Vai para S.pedras, junto com as que caem
    const S = this.S; if (!Object.values(PEDRA).includes(k)) return 'Essa pedra não existe.'; if (!Number.isInteger(q) || q < 1 || q > 9999) return 'Escolha de 1 a 9.999 pedras.'; if (S.ouro < PRECO_PEDRA * q) return 'Ouro insuficiente.';
    S.ouro -= PRECO_PEDRA * q; S.pedras[k] = (S.pedras[k] || 0) + q; return '';
  }
  comprar(k, q) { const i = ITENS[k], S = this.S; q = int(q, 1, 9999, 1); if (!i) return 'Item desconhecido.'; if (!i.preco) return 'Esse item não está à venda.'; if (S.ouro < i.preco * q) return 'Ouro insuficiente.'; S.ouro -= i.preco * q; S.itens[k] = (S.itens[k] || 0) + q; return ''; }
  evoluir(id, n) {
    const S = this.S, p = [...S.time, ...S.depot].find(x => x.id === id), o = p && this.cat.evolucoes(p).find(x => x.n === n); if (!o) return 'Essa evolução não existe.'; if (o.shiny) return 'Shiny evolui só com Shiny Stone, que vem da Outland e ainda não existe aqui.'; if (nivel(p.xp) < o.nivel) return `Precisa estar no nível ${o.nivel}.`; if (!(S.pedras[o.pedra] > 0)) return `Falta 1 ${o.pedra} Stone.`;
    const f = p.hp / this.st(p).max; if (--S.pedras[o.pedra] <= 0) delete S.pedras[o.pedra]; p.n = n; p.cd = p.cd.zf ? {zf: p.cd.zf} : {}; p.hp = 1e15; p.hp = Math.round(this.st(p).max * f); (S.dex[n] ??= [0, 0])[1]++; this.emit({k: 'evoluiu', p}); return '';
  }
  andar(ms) { this.resto += ms; let n = 0; while (this.resto >= DT && n++ < 40000) { this.resto -= DT; this.tick(); } if (n >= 40000) this.resto = 0; }
}
/* Hunt Analyser: joga alguns minutos daquela hunt numa cópia, sem tela, e mede */
function medidor(cat, S, n, min, comItens, bici) {   // comItens: gasta as poções e os Revives que a pessoa tem; bici: a que está em uso. Devolve uma função que joga mais alguns tiques e, no fim, dá o resultado: a tela divide a conta em pedaços para não travar
  const c = JSON.parse(JSON.stringify({...S, depot: [], hunt: null})); c.sessao = sessao(); delete c.vip; c.auto = {...c.auto, bola: false, voltar: false}; for (const p of c.time) { p.hp = 1e15; p.cd = {}; } c.xp = Math.max(c.xp, xpTotal(cat.porHunt[n].nv)); c.itens = comItens ? {...S.itens} : {};
  const j = new Jogo(cat, c, null, M.semente(n)); j.bici = bici || ''; if (j.entrar(n, true)) return null; let t = 0; const fim = (min || 6) * 60000, tem = () => doTipo('pocao').reduce((a, k) => a + (c.itens[k] || 0), 0), antes = tem();
  return tiques => {
    while (tiques-- > 0 && t < fim && c.hunt) { j.tick(); t += DT; } if (t < fim && c.hunt) return null;
    const s = c.sessao, k = 3600000 / t; return {xp: s.xpT * k, ouro: s.ouro * k, abates: s.abates * k, caiu: !c.hunt, dura: t, pocoes: (antes - tem()) * k, gasto: s.gasto * k};
  };
}
function estimar(...a) { const m = medidor(...a); return m && m(1e9); }
raiz.HuntMotor = {LOJA, SUPOSTO, BICICLETAS, kb, CASAS, JUNTA, kc, LARG, ALT, VEZES, MAPA, DT, CORPO, INICIAIS, INICIAL, REGIOES, ITENS, PEDRA, PRECO_PEDRA, REVENDA, VENDE, TIME, xpTotal, nivel, xpSelvagem, ouroSelvagem, catalogo, novo, limpar, sessao, terreno, Jogo, estimar, medidor, RENDER, efic, preco, doTipo, nota, custoRefino, PASTAS, AOE, areaDe, ZMOVE, zDe, racasZ, VIP, MEGA, km, kf, BOSS, BOSSES, TRIOS, PREMIOS, premioBoss, penalidade, SAFARI, tempoSafari, MISTICA};
})(typeof window === 'undefined' ? globalThis : window);
