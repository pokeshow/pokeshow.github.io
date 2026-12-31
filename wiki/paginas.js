/* Textos da Wiki do PokeShow. O funcionamento fica em wiki.js.
   REGRA DE OURO: número do jogo nunca é escrito à mão. Ele vem do motor (H = HuntMotor, M = PvPMotor), dos dados (cat, dados) ou de N (numeros.js, lido do código).
   Assim, quando a regra muda, a página muda junto. Se o número não existe em nenhum deles, acrescente a busca em atualizar.js.
   MUDOU ALGO NO JOGO: 1) acerte aqui a página do assunto; 2) aponte a novidade em WIKI_MUDANCAS, no fim deste arquivo; 3) rode node wiki/atualizar.js --revisado.
   Marcação: veja o comentário de "Texto" em wiki.js. Só entra o que os jogadores já podem usar. O arquivo é público. */
(function (raiz) {
'use strict';
const L = [], mi = v => v >= 1e9 ? `${(v / 1e9).toLocaleString('pt-BR')} ${v === 1e9 ? 'bilhão' : 'bilhões'}` : v >= 1e6 ? `${(v / 1e6).toLocaleString('pt-BR')} ${v === 1e6 ? 'milhão' : 'milhões'}` : v >= 1e4 && v % 1e3 === 0 ? `${v / 1e3} mil` : v.toLocaleString('pt-BR');
const p = (id, g, t, r, pk, raca, c) => L.push({id, g, t, r, pk, raca, c}), seg = ms => (ms / 1000).toLocaleString('pt-BR'), tab = l => l.map(x => '| ' + x.join(' | ') + ' |').join('\n');
raiz.WIKI_GRUPOS = {comeco: 'Comece aqui', pokemon: 'O seu pokémon', caca: 'Caçada', mundo: 'Mundo', ouro: 'Ouro e itens', pvp: 'PvP', gente: 'Jogadores', ref: 'Consulta rápida'};

/* ================= COMECE AQUI ================= */
p('inicio', 'comeco', 'O que é o PokeShow', 'Um jogo de navegador em que os seus pokémons caçam sozinhos enquanto você decide o caminho.', 25, 'ELECTRIC', ({H, cat, dados, nf}) => `
No PokeShow você escolhe um pokémon, manda ele para uma **hunt** e ele luta por conta própria. Cada selvagem derrotado rende XP e ouro, e pode virar uma captura. O seu trabalho é decidir: onde caçar, quem levar, o que guardar e em que gastar.

São **${nf(dados.length)} pokémons** na Pokedex, **${nf(cat.hunts.length)} hunts** em ${H.REGIOES.length} regiões, **${Object.keys(H.BOSSES).length} bosses** e lutas de PvP contra outros jogadores.

> Os números desta Wiki são os do PokeShow. Outros jogos parecidos têm regras e valores diferentes, que não valem aqui.

## Por onde começar
1. Leia [[primeiros-passos]] para sair do nível 1.
2. Entenda [[hunt]] e [[captura]], que são o coração do jogo.
3. Veja [[racas]] para escolher hunts em que o seu pokémon bate forte.
4. Quando tiver ouro sobrando, passe em [[bicicletas]], [[casas]] e [[vip]].

## Como a Wiki se mantém em dia
Os números são lidos das próprias regras do jogo. Quando uma regra muda, o número daqui muda na mesma atualização. No fim de cada página, a parte **O que já mudou neste assunto** mostra as novidades daquele tema, com a data. A lista completa está em [[historico]].

## O que ainda não existe
Para ninguém procurar à toa: ainda não há ovos, torre, guildas nem troca de pokémons entre jogadores.`);

p('primeiros-passos', 'comeco', 'Primeiros passos', 'Do nível 1 à primeira evolução, na ordem certa.', 4, 'FIRE', ({H, N, nf, cat}) => `
Toda conta nova começa com **${nf(H.SUPOSTO.OURO)} de ouro**, **${H.SUPOSTO.BOLAS} ${H.ITENS.poke.nome}** e **${H.SUPOSTO.POCOES} ${H.ITENS.small.nome}**, além do pokémon que você escolher.

1. **Escolha o inicial.** Todos nascem com a mesma força. Veja [[iniciais]].
2. **Abra o Mapa.** O anel verde marca as hunts boas para o seu pokémon. Toque em uma e depois em Caçar aqui.
3. **Ligue a Pokébola** em Automações. O jogo joga uma em cada selvagem derrotado.
4. **Confira a Poção.** Ela já vem ligada e segura o pokémon de pé nas lutas mais longas.
5. **Reponha o estoque.** Sem pokébolas não há captura. Compre no [[market]].
6. **Monte a equipe.** As capturas entram nas ${H.TIME} vagas até encher, e depois vão para o Depot.
7. **Suba de região** quando os selvagens caírem rápido. Hunt de nível maior dá mais XP e ouro.

## Enquanto você é novato
Até o treinador chegar ao nível ${H.SUPOSTO.NOVATO.ate}, os selvagens têm menos vida e batem mais fraco. A vida deles é multiplicada por ${nf(H.SUPOSTO.NOVATO.vida, 1)} em vez de ${nf(N.selvagemVida, 1)}, e o dano por ${nf(H.SUPOSTO.NOVATO.dano, 1)} em vez de ${nf(N.selvagemDano, 1)}.

## Erros comuns no começo
- **Caçar em lugar difícil demais.** Se o time todo cair, você perde XP de treinador. Veja [[desmaiar]].
- **Ignorar a raça.** Um Elétrico não machuca um Terra. Veja [[racas]].
- **Vender sem olhar.** Quem está na Coleção nunca é vendido. Marque com a estrela o que quiser guardar.
- **Gastar tudo em refino cedo.** Guarde pedras para evoluir: cada evolução pede uma. Veja [[evolucao]].

## O que cada nível de treinador abre
${tab([['Nível de treinador', 'O que abre'], ['10', '[[amigos|Lista de amigos]] e [[chat|chat global]]'], ...H.REGIOES.slice(1).map(([r, n]) => [nf(n), 'Região ' + r]), [nf(N.fila), 'Fila do [[ranqueado|PvP ranqueado]]']].sort((a, b) => (parseInt(a[0].replace(/\D/g, '')) || 0) - (parseInt(b[0].replace(/\D/g, '')) || 0)))}

Cada hunt também pede o seu próprio nível: para entrar, o treinador precisa ter pelo menos o nível dela.`);

p('iniciais', 'comeco', 'Pokémon inicial', 'Os 15 que você pode escolher e o que só o seu primeiro pokémon ganha.', 7, 'WATER', ({H, M, N, nf}) => `
O inicial é o único pokémon que você escolhe. Todos começam iguais: **nível ${H.INICIAL.nivel}**, **IV ${H.INICIAL.iv} em cada atributo**, **qualidade ${nf(H.INICIAL.q, 3)}** e **potência P${H.INICIAL.pot}**. A diferença está na raça e na espécie.

{{iniciais}}

> Não existe escolha errada. Fique com o que você mais gosta: capturas melhores chegam logo.

## Vantagens só do inicial
- **Sempre pode lutar**, mesmo muito acima do nível do treinador.
- **Nunca pode ser vendido.**
- **Jornada do inicial:** ao derrotar selvagens ele ganha dois golpes especiais de graça. O progresso aparece na ficha dele.

${tab([['Derrotados por ele', 'O que ganha'], [mi(H.ZMOVE.abates), `[[z-move|Z-move]] da raça dele, com metade da força (poder ${nf(H.ZMOVE.inicial)})`], [mi(H.AOE.abates), '[[aoe|AoE2]]: os golpes acertam também mais um selvagem colado no alvo, menos na Outland']])}

Tudo o que ele já derrotou conta. Um Disco AoE ou Disco Z-move comprado no Market substitui essas versões pela força inteira.`);

p('tela', 'comeco', 'A tela do jogo', 'Onde fica cada coisa, no computador.', 137, 'NORMAL', ({H, N, nf}) => `
A hunt é a tela principal. Pokedex, PvP, Market e as outras janelas abrem **por cima** dela, e a caçada continua rodando atrás.

## Partes da hunt
- **Topo:** nível do treinador, ouro, estoque de bolas, poções e revives, e os botões Mapa, Mochila, Market, Bosses, Casas e Economia.
- **Cena:** o mapa onde o seu pokémon caça. A roda do mouse aproxima e afasta.
- **Em campo:** vida e XP de quem está lutando, com o botão da ficha.
- **Golpes:** cada ícone mostra a raça do golpe e quantos segundos faltam para usar de novo.
- **Automações:** o que o jogo faz por você. Veja [[automacoes]].
- **Sessão:** XP, ouro e capturas desde que você abriu a hunt.
- **Equipe:** os pokémons que estão com você e as casas em uso.

## Equipe
Cabem até ${H.TIME} pokémons. O primeiro da ordem é o **principal**. Quando alguém desmaia, entra o próximo que estiver de pé.

- **Mudar a ordem:** arraste os cards, uma vez a cada ${seg(N.ORDEM)} segundos.
- **Trocar quem luta:** clique no card de outro pokémon. A troca leva ${seg(N.TROCA)} segundos.
- **Fechar vagas:** clique em uma vaga livre. Com a vaga fechada, as capturas novas vão direto para o Depot.

## Hora do dia
O mapa segue o horário de Brasília: nascer do sol, manhã, tarde, pôr do sol e noite. É só visual e não muda nenhum número.

## Rever o tour
O tour guiado mostra cada parte da tela funcionando. Quando sai uma função nova, o jogo convida você a ver só o que ainda não viu.`);

p('celular', 'comeco', 'Jogar no celular', 'As mesmas funções, com a cena em cima e os botões ao alcance do dedo.', 233, 'NORMAL', ({N, nf}) => `
Abra o mesmo endereço no navegador do celular e entre com a mesma conta. Não há nada para instalar.

## Como a tela se organiza
- **Em cima:** a cena da hunt.
- **No meio:** uma parte por vez: Equipe, Auto, Sessão, Registro ou Chat. Toque de novo na mesma parte para fechar e ver a cena inteira.
- **Embaixo:** Mapa, Mochila, Market, Bosses e **Mais**, onde ficam todas as outras funções.

## Gestos
- Abra e feche dois dedos na cena para aproximar e afastar.
- Segure um card da equipe para arrastar.
- Toque em um ícone para ler a explicação dele.

## Tela sempre acesa
Quando a tela apaga ou você troca de aplicativo, o celular suspende a página. A hunt então rende por até **${nf(N.ausente / 60000)} minutos**, a mesma regra de [[sem-conexao|ficar sem conexão]]. Para continuar caçando, ligue **Tela sempre acesa** em Mais e deixe o aparelho carregando.

> Se o celular esquentar, use o modo Econômico ou o Ultra econômico. Os ganhos são iguais. Veja [[economia]].`);

p('conta', 'comeco', 'Conta, nick e privacidade', 'Como criar, proteger, baixar e excluir a sua conta.', 143, 'NORMAL', ({N}) => `
A conta é gratuita e só para **maiores de 18 anos**. Dá para entrar com Google, Discord ou e-mail e senha.

## Nick
- De 3 a 16 caracteres, com letras, números e _.
- É escolhido **uma vez só**. Pense com calma antes de confirmar.
- Cada conexão de internet pode ter até ${N.contasIp} contas.

## Para manter a conta segura
1. Use uma senha de pelo menos 10 caracteres, que você não usa em outro lugar.
2. Nunca passe a senha para ninguém. A equipe do PokeShow jamais pede.
3. Saia da conta quando usar um computador que não é seu.

## O seu progresso
Ele fica salvo na conta, não no aparelho. Você pode parar em um computador e continuar no celular.

## O que você controla
Clique no seu nick, no topo da tela:
- **Baixar meus dados:** um arquivo com tudo o que o jogo guarda sobre você.
- **Sair do ranking:** você some das listas e o seu perfil deixa de aparecer para os outros. Nas capturas raras, vira “Um jogador”. Dá para voltar quando quiser.
- **Excluir minha conta:** apaga o login, os pokémons, os itens e o ouro. Não tem volta.

As regras completas estão nos Termos de uso e na página de Privacidade, no fim da página inicial.`);

/* ================= POKÉMON ================= */
p('niveis', 'pokemon', 'Níveis e XP', 'Quanto falta para subir, quem recebe e como a conta é feita.', 143, 'NORMAL', ({H, N, nf}) => `
O treinador e cada pokémon têm o seu próprio nível, e a tabela de XP é a mesma para os dois. Não há nível máximo.

## Quem recebe XP em cada derrota
${tab([['Quem', 'Quanto'], ['Treinador', '100%'], ['Pokémon em campo', '100%'], ['Os outros da equipe, de pé', nf(N.fatiaEquipe * 100) + '%'], ['Quem mora em uma casa', 'De ' + nf(H.CASAS.comum.xp * 100) + '% a 100%, no lugar dos ' + nf(N.fatiaEquipe * 100) + '%. Veja [[casas]]']])}

O XP dos outros é extra: ninguém tira nada de quem está lutando. Quem está desmaiado na equipe não recebe.

## O pokémon não pode passar muito do treinador
Um pokémon só luta se estiver até **${N.folgaNivel} níveis acima do treinador**. O inicial é a exceção e sempre pode lutar.

## XP e ouro por selvagem
${tab([['Nível do selvagem', 'XP', 'Ouro'], ...[1, 10, 50, 100, 150, 500, 1000, 5000, 25000, 75000, 160300].map(n => [nf(n), nf(H.xpSelvagem(n)), nf(H.ouroSelvagem(n).total)])])}

## XP total para chegar a cada nível
${tab([['Nível', 'XP total', 'XP para o próximo'], ...[2, 5, 10, 20, 40, 80, 100, 150, 200, 500, 1000, 5000, 10000].map(n => [nf(n), nf(H.xpTotal(n)), nf(H.xpTotal(n + 1) - H.xpTotal(n))])])}

## A conta
= XP total do nível L = 50 ÷ 3 × (L³ − 6 × L² + 17 × L − 12)
= XP do selvagem até o nível 150 = 0,6 × L² + 8
= XP do selvagem acima do nível 150 = 13.500 × (L ÷ 150)^1,25

Os valores são antes dos [[bonus]]. Subir de nível enche a vida do pokémon.`);

p('atributos', 'pokemon', 'Atributos, IV e qualidade', 'O que faz dois pokémons da mesma espécie serem diferentes.', 133, 'NORMAL', ({H, M, N, nf, pc}) => `
Todo pokémon tem seis atributos: **HP** (vida), **ATK** (dano dos golpes físicos), **DEF** (resistência aos físicos), **SP.ATK** (dano dos especiais), **SP.DEF** (resistência aos especiais) e **SPEED** (rapidez).

Cinco coisas definem o valor final: a **base da espécie**, o **IV**, o **refino**, a **qualidade** e a **potência**. O nível multiplica tudo.

## IV
Um número de **1 a 32** em cada atributo, sorteado na captura. Não muda depois. A soma perfeita é ${32 * 6}. Cada ponto de IV vale 2 de base.

## Qualidade
Um multiplicador sorteado na captura, que também não muda.
${tab([['Qualidade', 'Nome', 'Chance'], ...N.qualidade.map(([c, a, b]) => [a === b ? nf(a, 3) : `${nf(a, 3)} a ${nf(b, 3)}`, M.rotuloQ(a === b ? a : (a + b) / 2), nf(c / N.qualidade.reduce((s, x) => s + x[0], 0) * 100, 2) + '%'])])}

## Rapidez na hunt
O SPEED entra de dois jeitos:
- **IV de SPEED:** diminui o intervalo entre golpes. São ${nf(N.pausaGolpe)} milésimos de segundo menos 10 por ponto de IV.
- **Base de SPEED:** reduz a recarga dos golpes em até 7%, na proporção do IV.

## A conta
= Atributo = (base + refino + 2 × IV) × nível ÷ 100 × qualidade^e × potência × shiny × lendário
= e = 0,95 em HP e SPEED, e 0,8 nos outros
= Vida em combate = HP × ${N.hpX}, com mínimo de 24

O multiplicador de [[potencia|potência]] vai de ×${nf(M.POT[0], 2)} a ×${nf(M.POT[4], 2)}. Um [[shiny]] vale ×${N.multShiny} e um [[lendarios|lendário ou mítico]], ×${N.multLenda}.

> Quer testar sem gastar nada? A [[calculadora]] faz essa conta para qualquer pokémon.`);

p('potencia', 'pokemon', 'Potência, de P1 a P5', 'O sorteio mais raro da captura: um P5 dobra todos os atributos.', 150, 'PSYCHIC', ({M, N, nf}) => { const q = N.potencia; return `
Cada pokémon capturado recebe uma potência. Ela multiplica **todos** os atributos e nunca muda.
${tab([['Potência', 'Multiplica por', 'Chance', 'Em média'], ...[[1, 100 - q[3]], [2, q[3] - q[2]], [3, q[2] - q[1]], [4, q[1] - q[0]], [5, q[0]]].map(([k, c]) => ['P' + k, '×' + nf(M.POT[k - 1], 2), nf(c, 3) + '%', `1 em ${nf(100 / c, c > 40 ? 1 : 0)}`])])}

- O pokémon inicial é sempre P2.
- Um P5 aparece para o servidor inteiro na aba **Potência P5** da Pokedex. Veja [[capturas-raras]].
- P4 e P5 vêm marcados para entrar sozinhos na Coleção, para você não vender sem querer. Dá para mudar isso em Auto Coleção.
- Evoluir e megaevoluir mantêm a potência.

> P5 e shiny são sorteios separados. Um pokémon pode ser os dois, mas é raríssimo.`; });

p('nota', 'pokemon', 'Nota de 0 a 10', 'Um número só para saber se o pokémon nasceu bem.', 149, 'DRAGON', ({M, N, nf}) => `
A nota compara o seu pokémon com o **pior e o melhor nascimento possível da mesma espécie**. Ela junta IV, qualidade, potência, shiny e refino, e dá mais peso ao atributo em que a espécie é forte.

${tab([['Nota', 'Nome'], ...M.FAIXAS.map((f, i) => [i ? `Acima de ${i} até ${i + 1}` : 'Até 1', f])])}

## Como ler
- A nota **não depende do nível**. Um pokémon de nível 5 pode ter nota maior que um de nível 100.
- Ela **não compara espécies**. Nota 5 em um Pidgey não vence nota 3 em um Dragonite.
- Refinar aumenta a nota.
- Evoluir nunca derruba: a nova forma fica com pelo menos ${nf(N.piso, 1)} a mais do que o mínimo da anterior.

## Lendários e míticos
Eles valem ×${N.multLenda} em tudo e passam do topo da escala. No lugar da nota aparece **GLITCH** ou **INESTIMÁVEL**.

## Ver de onde vem cada ponto
Abra a ficha do pokémon e toque em Calcular. A [[calculadora]] mostra quanto IV, qualidade, potência, shiny e refino somaram.`);

p('shiny', 'pokemon', 'Shiny', 'Outra cor, três vezes a força e um aviso para o servidor inteiro.', 130, 'WATER', ({H, N, nf}) => `
Um shiny tem cor diferente e **todos os atributos multiplicados por ${N.multShiny}**. É a captura mais comemorada do jogo.

## Como conseguir
Cada pokébola jogada é um sorteio: em **1 a cada ${nf(N.shinyUm)}**, o selvagem é shiny. Ele ainda precisa ser **capturado** por aquela mesma bola. Mais derrotados por hora significa mais bolas e mais sorteios.

- Uma bola melhor não faz aparecer mais shiny, mas aumenta a chance de ele **não escapar**. Veja [[captura]].
- O bônus **Shiny Lure**, quando está ligado para o servidor, aumenta a chance. Veja [[bonus]].
- Na **Outland não nasce shiny**.
- Algumas espécies não têm forma shiny. A Pokedex mostra quais.
- Todo shiny nasce com a soma de IV acima de ${N.shinyIV}.

## O que muda em um shiny
${tab([['O quê', 'No shiny'], ['Atributos', `×${N.multShiny}`], ['Preço de venda', `×${N.precoShiny}`], ['Evolução', 'Ainda não evolui'], ['Megaevolução', 'Sim, com a Mega Shiny Stone, feita de fragmentos de [[bosses]]'], ['Visual', 'Aura dourada na hunt, card brilhoso e golpes com efeitos próprios']])}

## Avisos
Quando você captura um, aparece uma animação e toca um som. Os outros jogadores recebem um alerta no canto da tela, com a ficha do pokémon e o seu perfil. O som e o alerta podem ser desligados em Automações. Todos os shinies ficam registrados em [[capturas-raras]].

> Shiny já vem marcado para ir direto à Coleção, onde nunca é vendido.`);

p('arena-mistica', 'mundo', 'Arena Mística', 'Um lendário ou mítico sorteado, uma luta difícil e uma única bola.', 150, 'PSYCHIC', ({H, N, cat, nf}) => { const A = H.MISTICA, pct = (v, c = 2) => (v * 100).toFixed(c).replace('.', ',') + '%', t = H.TRIOS.map(([r, nv, , l]) => { const n = l.find(b => H.premioBoss(b).id === 'ticket'); return [r, cat.por[n].nome, nf(nv), '1 em ' + nf(Math.round(1 / H.premioBoss(n).l.find(x => x[0] === 'mystic')[1]))]; }), T = cat.misticos.length; return `
A Arena Mística é o único lugar onde se captura um lendário ou mítico. A entrada custa **1 Mystic Ticket**.

## Como entrar
1. Volte para o Centro Pokémon e cure a equipe.
2. Abra **Mochila**, aba **Itens**, e clique em **Usar** no Mystic Ticket.
3. Confirme. O ticket é gasto nessa hora e não volta.

Você precisa de pelo menos 1 pokébola, de 1 pokémon de pé e de uma vaga na Coleção. Não dá para entrar no meio de uma hunt, de um boss ou da fila do PvP.

## Quem aparece
O servidor sorteia **1 de ${T}** lendários e míticos, todos com a mesma chance: ${pct(1 / T)} cada um. Ele vem no **seu nível de treinador**, com todos os atributos multiplicados por ${N.multLenda}.

## A luta
A sua equipe luta sozinha, como na hunt, e as recargas começam zeradas. Poções e revives automáticos funcionam e fazem muita diferença. A luta **não dá XP, ouro nem itens**, e ninguém perde XP se a equipe cair.

## A captura
Quando ele cai, você tem **${A.escolha / 1000} segundos** para escolher a pokébola. É **uma tentativa só**. Se o tempo acabar, o jogo lança a sua melhor bola.

| Bola | Chance |
${Object.entries(A.bolas).map(([k, c]) => `| ${H.ITENS[k].nome} | ${pct(c)} |`).join('\n')}

Um bônus de captura do servidor multiplica essas chances. O lendário capturado nasce no nível ${A.nivel}, com qualidade ${A.q.toFixed(2).replace('.', ',')} ou mais e IV somado de ${A.iv} ou mais, e vai direto para a Coleção. Ele também pode ser [[shiny]], com a chance normal.

## Onde conseguir o Mystic Ticket
Ele cai de um boss por região. Vale a chance por vitória:

| Região | Boss | Nível | Mystic Ticket |
${tab(t)}

## Se algo der errado
- **A equipe caiu ou você saiu:** a arena fecha e o ticket não volta.
- **A internet caiu:** a luta fica parada e espera você por ${A.volta / 60000} minutos. Depois disso, a arena fecha.
- **Fechar a aba sem querer:** o navegador pergunta antes.`; });
p('lendarios', 'pokemon', 'Lendários e míticos', 'Os mais fortes do jogo e o que se pode fazer com eles hoje.', 144, 'ICE', ({H, N, dados, M, nf}) => { const l = dados.filter(M.lendario), c = l.filter(d => d.nv != null); return `
Lendários e míticos têm **todos os atributos multiplicados por ${N.multLenda}**. A Pokedex registra ${nf(l.length)} formas com esses selos.

## Dá para capturar?
${c.length ? `Alguns aparecem em hunts: ${c.slice(0, 30).map(d => `${d.nome} (nível ${nf(d.nv)})`).join(', ')}.` : 'Nenhum lendário ou mítico aparece em hunt.'} O caminho é a [[arena-mistica|Arena Mística]]: com 1 **Mystic Ticket** você enfrenta 1 de ${H.catalogo(dados).misticos.length}, sorteado, e tem uma chance de captura. Os ${Object.keys(H.BOSSES).length} [[bosses]] são lendários, mas boss **não pode ser capturado**: ele dá fragmentos, tickets e XP.

## Nota
Eles passam do topo da escala de nota. No lugar do número aparece **GLITCH** ou **INESTIMÁVEL**.

> Na Calculadora e no Treinamento do PvP você pode montar um lendário e testar a força dele.`; });

p('evolucao', 'pokemon', 'Evolução', 'Nível certo, uma pedra e pronto: ele evolui sem perder nada.', 133, 'NORMAL', ({H, cat, nf, pc}) => `
Para evoluir, o pokémon precisa do **nível** pedido e de **1 pedra** da raça certa. Abra a ficha dele e vá na aba Evoluções.

## O que continua igual
IV, qualidade, potência, refino, nível, golpes em área e Z-move seguem com ele. Os atributos aumentam porque a base da nova espécie é maior.

## Pedra de cada raça
${tab([['Raça', 'Pedra'], ...Object.entries(H.PEDRA).map(([k, v]) => [NOMES[k], v + ' Stone'])])}

Pássaros das raças Normal e Voador usam a **Feather Stone**.

## Onde conseguir pedras
- **Caçando:** cada selvagem derrotado pode soltar a pedra da raça dele. A chance é de ${pc(cat.chancePedra(cat.por[1]))} na primeira forma, ${pc(cat.chancePedra(cat.por[2]))} na do meio e ${pc(cat.chancePedra(cat.por[3]))} na última. A lista por hunt está em [[hunts]].
- **Comprando:** ${mi(H.PRECO_PEDRA)} de ouro cada, no Market, aba Pedras.

## Casos especiais
- **Eevee** evolui no nível ${cat.evolucoes({n: 133})[0].nivel} para qualquer uma das formas, e a pedra decide qual.
- **Shiny ainda não evolui.** Ele pode megaevoluir, se a espécie tiver Mega.
- Evoluir não tem volta.

## Todas as evoluções
{{evolucoes}}`);

p('refino', 'pokemon', 'Refino', 'Gaste pedras para somar pontos na base de um atributo.', 68, 'FIGHTING', ({H, N, nf}) => { const t = n => { let s = 0; for (let i = 1; i <= n; i++) s += H.custoRefino(i); return s; }; return `
Cada refino soma **+1 na base** de um atributo à sua escolha: HP, ATK, DEF, SP.ATK ou SP.DEF. **SPEED não refina.** O limite é **+${N.refinoMax}** em cada um.

## Quanto custa
O custo sobe a cada ponto e é pago em pedras da raça do pokémon.
${tab([['Chegar a', 'Este ponto custa', 'Total gasto no atributo'], ...[1, 2, 3, 5, 10, 20, 50, 100].filter(n => n <= N.refinoMax).map(n => ['+' + n, nf(H.custoRefino(n)), nf(t(n))])])}
= Total até +N = ${nf(N.refino)} × N³

! O refino não tem volta, e as pedras não voltam. Pokémon refinado vai para a Coleção sozinho, para não ser vendido por engano.

## Vale a pena?
- Refine quem você vai usar por muito tempo.
- Evoluir quase sempre rende mais do que os primeiros pontos de refino.
- Refinar o atributo em que a espécie já é forte rende mais na nota. A [[calculadora]] mostra o peso de cada um.
- O refino continua com o pokémon ao evoluir e megaevoluir.`; });

p('mega', 'pokemon', 'Megaevolução', 'Cinco fragmentos da Outland viram uma Mega Stone à sua escolha.', 6, 'FIRE', ({H, cat, pc, nf}) => { const q = Object.values(cat.megas).flat().length; return `
São **${q} formas Mega**. Elas têm base muito maior que a forma normal, e a mudança vale o tempo todo: não acaba no fim da luta.

## Passo a passo
1. Cace na [[outland]]. Cada derrota tem ${pc(H.MEGA.chance)} de chance de soltar um **Fragmento de Mega Stone**. Bosses do prêmio Mega também dão, e a loja de troca dos [[bosses]] aceita Boss Points.
2. Junte **${H.MEGA.pecas} fragmentos**.
3. Abra a Mochila, na aba Itens, e troque pela Mega Stone da espécie que quiser.
4. Abra a ficha do pokémon e megaevolua.

## Shiny
Um shiny usa a **Mega Shiny Stone**, feita com ${H.MEGA.pecas} **Fragmentos de Mega Shiny Stone**. Esses só vêm dos [[bosses]]: caem na vitória ou saem da loja de troca.

## O que fica com ele
Nível, IV, qualidade, potência, refino, golpes em área e Z-move. Depois de megaevoluir, ele vai para a Coleção.

## Voltar à forma normal
Custa **${mi(H.MEGA.voltar)} de ouro**, e a pedra **não volta**. Escolha com calma.

## Todas as Megas
{{megas}}`; });

p('ficha', 'pokemon', 'Ficha e código único', 'Tudo sobre um pokémon em um lugar só.', 137, 'NORMAL', () => `
Clique em qualquer pokémon da equipe, da Mochila ou de um perfil para abrir a ficha.

- **Status e refino:** os atributos de agora na hunt e no PvP, a base da espécie, o IV e o peso de cada um na nota.
- **Evoluções:** todas as formas, o que cada uma pede e como os números dele ficariam.
- **Golpes:** o que ele usa na luta, com raça, poder e recarga.
- **Identidade:** o código dele, quando chegou, em qual hunt foi capturado e quando evoluiu.

## Código único
Cada pokémon recebe um código só dele no momento da captura. Ele não muda com evolução, refino ou megaevolução. É a certidão de nascimento do seu pokémon.

## Botões da ficha
Colocar em campo, guardar na Coleção, evoluir, refinar, megaevoluir, escolher o Z-move, e levar o pokémon para a [[calculadora]].`);

p('calculadora', 'pokemon', 'Calculadora Pokémon', 'Teste combinações e compare dois pokémons sem gastar nada.', 65, 'PSYCHIC', ({N}) => `
Fica no menu do topo. Tem duas abas.

## Calcular
Escolha espécie, nível, IV, refino, qualidade, potência e shiny. Você vê na hora a nota, de onde vem cada ponto, o peso de cada atributo, a vida em combate e a nota que ele teria na evolução final e na Mega.

## Comparar
Monte dois pokémons e veja quem vence em **${N.duelos} duelos simulados**, com o melhor golpe de cada um.

> Nos seus pokémons, use os botões Calcular e Comparar da ficha: a calculadora já abre com os números dele.

A calculadora usa as mesmas contas do jogo. Os duelos não incluem posição no tabuleiro nem passivas, que só existem no [[pvp]].`);

/* ================= CAÇADA ================= */
p('hunt', 'caca', 'Como funciona a hunt', 'O pokémon anda, luta e captura sozinho. Entenda o ritmo.', 58, 'FIRE', ({H, N, nf}) => `
Cada hunt é o território de **uma espécie**, com um nível fixo. O seu pokémon procura o selvagem mais perto, luta e segue para o próximo, sem parar.

## O mapa
- Tamanho: ${H.LARG} por ${H.ALT} casas, com cenário da raça e da região.
- **${N.BANDOS_AQUI} bandos de ${H.SUPOSTO.POR_BANDO}** selvagens, ${N.BANDOS_AQUI * H.SUPOSTO.POR_BANDO} ao todo.
- Quando um bando cai, outro aparece em ${seg(H.SUPOSTO.ONDA)} segundos.

## Andar
A pé, o treinador leva ${seg(N.PASSO_TREINADOR)} segundo por casa. Uma [[bicicletas|bicicleta]] acelera bastante, e menos caminhada quer dizer mais derrotas por hora.

## Tempos da hunt
${tab([['Ação', 'Tempo'], ['Trocar o pokémon em campo', seg(N.TROCA) + ' s'], ['Mudar a ordem da equipe', 'uma vez a cada ' + seg(N.ORDEM) + ' s'], ['Mudar de hunt', seg(N.AREA) + ' s'], ['Entre uma pokébola e outra', seg(N.ENTRE_BOLAS) + ' s'], ['Entre uma poção e outra', seg(H.SUPOSTO.POCAO) + ' s'], ['Corpo no chão, esperando a bola', seg(H.CORPO) + ' s']])}

## Escolher onde caçar
No Mapa, toque em uma hunt para ver XP, ouro e derrotados por hora, calculados para o seu pokémon principal. O mapa também avisa se ele cairia lá ou se a raça dele não causa dano.

Quem é VIP pode deixar a [[melhor-hunt]] escolher.

## Sair da hunt
Fora da luta, sair é de graça. **No meio da luta** você perde ${nf(N.FUGA.treinador * 100, 1)}% do XP que o nível atual do treinador pede, e ${nf(N.FUGA.pokemon * 100, 1)}% no caso do pokémon. Nunca perde um nível inteiro. O jogo avisa antes.

A luta termina quando ninguém causa dano por ${seg(N.TRAVA)} segundos.

## Centro Pokémon
Fora da hunt, a equipe é curada de graça.`);

p('combate', 'caca', 'Combate e dano', 'Como o dano é calculado e por que o golpe certo decide.', 6, 'FIRE', ({H, N, nf}) => `
O pokémon escolhe sozinho o golpe que causa mais dano entre os que estão prontos.

## Tipos de golpe
- **Físico:** usa ATK contra a DEF do alvo.
- **Especial:** usa SP.ATK contra a SP.DEF.
- **Investida:** golpe básico, de poder ${N.investida}, usado quando os outros estão em recarga. Volta em cerca de ${seg(N.investidaRec)} segundos.

Um pokémon só usa os golpes que o nível dele já liberou. A lista completa está em [[golpes]].

## A conta do dano
= Dano = ((2 × nível ÷ 5 + 2) × poder × ataque ÷ defesa ÷ 50 + 2) × raça × vantagem × sorte
= raça = 1,5 quando o golpe é da mesma raça de quem usa
= vantagem = de 0 a ${nf(H.efic('GRASS', ['WATER', 'GROUND']), 1)}, conforme [[racas]]
= sorte = de 0,85 a 1

## Os selvagens
- Vida multiplicada por ${nf(N.selvagemVida, 1)} e dano por ${nf(N.selvagemDano, 1)}.
- Atacam a cada ${seg(N.selvagemPausa)} segundo.
- Enquanto o treinador está abaixo do nível ${H.SUPOSTO.NOVATO.ate}, são bem mais fracos.

## Mais dano por hora
1. Vantagem de raça vale mais do que alguns níveis.
2. Golpes da própria raça ganham 50%.
3. [[aoe]] acerta o bando de uma vez.
4. [[z-move]] derruba o alvo a cada minuto.`);

p('racas', 'caca', 'Raças: vantagens e fraquezas', 'A tabela das 18 raças e quanto cada vantagem vale na hunt.', 1, 'GRASS', ({H, M, nf}) => `
Cada golpe tem uma raça. Quando ela é forte contra o alvo, o dano sobe muito. Quando é fraca, quase some.

## Como ler a tabela
Procure a raça do **golpe** na linha e a raça de **quem recebe** na coluna. ×2 é vantagem, ½ é desvantagem e 0 não causa dano. Se o alvo tem duas raças, multiplique as duas.

{{racas}}

## Quanto isso vale
Na hunt e nos bosses, a vantagem pesa mais do que no PvP.
${tab([['Tabela', 'Na hunt', 'No PvP'], ['×4, vantagem dupla', '×' + nf(H.efic('GRASS', ['WATER', 'GROUND']), 1), '×4'], ['×2, vantagem', '×' + nf(H.efic('WATER', ['FIRE']), 1), '×2'], ['×1, normal', '×1', '×1'], ['½, desvantagem', '×' + nf(H.efic('FIRE', ['WATER']), 3), '×0,5'], ['¼, desvantagem dupla', '×' + nf(H.efic('GRASS', ['FIRE', 'FLYING']), 3), '×0,25'], ['0, não machuca', '×0', '×0']])}

> Se nenhum golpe do seu pokémon machuca o selvagem, o Mapa avisa antes de você entrar e mostra quais raças usar.`);

p('captura', 'caca', 'Captura', 'A bola é automática. A escolha dela muda a sua chance e o seu bolso.', 113, 'NORMAL', ({H, N, nf, pc}) => `
Com a **Pokébola** ligada em Automações, o jogo joga **uma bola em cada selvagem derrotado**. Não dá para tentar de novo no mesmo corpo.

## As bolas
${tab([['Bola', 'Preço', 'Força', 'Custo por ponto de força'], ...H.doTipo('bola').map(k => { const b = H.ITENS[k]; return [b.nome, nf(b.preco), '×' + b.ef, nf(b.preco / b.ef, 1)]; })])}

A chance depende da espécie e da bola. Com a bola mais forte ela sobe, mas o custo sobe mais rápido. O mínimo é **${pc(N.pisoCaptura)}** e o máximo é **${pc(N.tetoCaptura)}**.

> Poke Ball é a mais barata por captura. Ultra Ball compensa quando você quer uma espécie específica ou caça shiny em hunt de poucos derrotados.

## O que é sorteado
Na captura, o jogo sorteia [[atributos|IV e qualidade]], [[potencia]] e [[shiny]]. O bônus de captura do servidor aumenta a chance de pegar, não a qualidade.

## Nível em que ele chega
Cada espécie tem um nível de captura, que está na tabela do fim da página. De Hoenn em diante, a regra é simples: 20 na primeira forma, 40 na do meio e 100 na última ou em quem não evolui.

## Para onde ele vai
Para uma vaga aberta da equipe. Sem vaga, para o **Depot**, que guarda ${nf(N.DEPOT)}. Quem passa nas regras da **Auto Coleção** já entra protegido na Coleção.

## Chance por espécie
{{captura}}`);

p('desmaiar', 'caca', 'Desmaiar e voltar', 'O que acontece quando um pokémon cai e quando o time todo cai.', 143, 'NORMAL', ({H, N, nf}) => `
## Um pokémon caiu
Entra o próximo da ordem que estiver de pé. Com o **Revive** ligado nas Automações, o jogo usa um da Mochila, se houver.

## O time todo caiu
1. O treinador perde **${nf(N.perdaTime * 100)}% do XP que o nível atual dele pede**. Ele nunca fica abaixo do nível que a hunt exige.
2. Depois de ${seg(H.SUPOSTO.VOLTA)} segundos, o pokémon principal volta sozinho com ${nf(N.voltaVida * 100)}% da vida.
3. A caçada continua no mesmo lugar.

Os pokémons **não perdem** XP nesse caso.

## Para não cair
- Escolha hunts com o anel verde no Mapa.
- Ligue a Poção e confira o estoque no topo da tela.
- Leve pokémons com resistência à raça do selvagem.
- Se cair toda hora, desça uma hunt. Derrotas constantes atrasam mais do que uma hunt menor.

No boss, cair não tira XP. Veja [[bosses]].`);

p('itens', 'caca', 'Poções e revives', 'Preço, cura e qual compensa em cada fase.', 113, 'NORMAL', ({H, nf}) => `
## Poções
${tab([['Poção', 'Cura', 'Preço', 'Vida por 1 de ouro'], ...H.doTipo('pocao').map(k => { const i = H.ITENS[k]; return [i.nome, i.pct ? nf(i.pct * 100) + '% da vida' : nf(i.cura), nf(i.preco), i.pct ? 'Depende da vida' : nf(i.cura / i.preco, 2)]; })])}

A **${H.ITENS.golden.nome}** passa a valer mais que a ${H.ITENS.ultimate.nome} quando o pokémon tem mais de ${nf(H.ITENS.ultimate.cura / H.ITENS.golden.pct * H.ITENS.golden.preco / H.ITENS.ultimate.preco)} de vida em combate, contando o preço.

## Revives
${tab([['Item', 'Volta com', 'Preço'], ...H.doTipo('revive').map(k => { const i = H.ITENS[k]; return [i.nome, nf(i.pct * 100) + '% da vida', nf(i.preco)]; })])}

## Como o jogo usa
A automação usa a poção mais barata primeiro, uma a cada ${seg(H.SUPOSTO.POCAO)} segundo. Você escolhe com quanta vida ela começa a agir.

Sobrou? O Market compra bolas, poções e revives por ${nf(H.REVENDA * 100)}% do preço.`);

p('automacoes', 'caca', 'Automações', 'Tudo o que o jogo pode fazer por você, e o que cada botão liga.', 137, 'NORMAL', ({H, N, nf}) => `
${tab([['Botão', 'O que faz'], ['Pokébola', 'Joga a bola escolhida em cada derrotado. Veja [[captura]]'], ['Parar ao capturar', 'Desliga a Pokébola depois da primeira captura. Bom para pegar só um'], ['Poção', 'Cura quando a vida baixa do ponto que você escolheu'], ['Revive', 'Levanta quem desmaiou, enquanto houver revive'], ['Melhor Hunt', 'Escolhe onde caçar. Só VIP. Veja [[melhor-hunt]]'], ['Som de shiny', 'Liga ou desliga o som da sua captura'], ['Alerta de shiny', 'Avisa quando outro jogador captura um shiny']])}

## Auto Coleção
Fica na Mochila. Quem passar em **qualquer** regra ligada entra na Coleção no momento da captura e nunca é vendido. As regras são: shiny, potência mínima, qualidade mínima, IV mínimo e nota mínima. De início, guardam shiny e P4 para cima.

## O que ainda é com você
Evoluir, refinar, comprar e vender. Nada que gasta ouro ou pedras acontece sem o seu clique, fora as bolas, poções e revives que você já comprou.`);

p('melhor-hunt', 'caca', 'Melhor Hunt', 'A automação VIP que leva o seu pokémon para onde ele rende mais.', 65, 'PSYCHIC', ({N, nf}) => `
Ela mede as hunts que você já pode abrir e mostra as **10 que mais rendem** para o pokémon em campo. É só para [[vip]].

## Como usar
1. Abra **Melhor Hunt** nas Automações.
2. Escolha o que quer mais: **XP**, **ouro** ou **abates**.
3. Toque em Caçar em uma da lista, ou ligue a troca automática.

## Quando ela troca sozinha
Só quando outra hunt rende pelo menos **${nf((N.mhTroca - 1) * 100)}% a mais** e sempre **fora da luta**, sem perda de XP.

## O que ela considera
- A raça, o nível, os golpes e a velocidade do seu pokémon.
- O ouro já desconta as poções que ele gastaria.
- Hunts em que ele cairia, ou em que as poções acabariam logo, ficam de fora.

## Quando ela se desliga
Se você escolher uma hunt no Mapa, ela respeita a sua escolha. Se o VIP vencer, ela para e guarda a configuração para quando ele voltar.`);

p('aoe', 'caca', 'AoE, o golpe em área', 'Um disco que faz todo golpe acertar o bando inteiro.', 145, 'ELECTRIC', ({H, nf, pc}) => `
Com o AoE, cada golpe acerta **todos os selvagens até ${H.AOE.raio} casas** em volta do seu pokémon. É o maior salto em derrotas por hora, e com ele mais XP, ouro e capturas.

${tab([['', 'AoE', 'AoE2'], ['Quem pode ter', 'Qualquer pokémon', 'Só o inicial'], ['Como conseguir', `Disco AoE: ${mi(H.ITENS.aoe.preco)} de ouro ou ${H.AOE.pecas} fragmentos`, `Derrotar ${mi(H.AOE.abates)} selvagens com ele`], ['O que acerta', `Todos até ${H.AOE.raio} casas`, 'O alvo e mais 1 colado nele'], ['Funciona na Outland', 'Sim', 'Não']])}

## Conseguir os fragmentos
- **Outland:** ${pc(H.AOE.chance)} por derrota.
- **Bosses** do prêmio Z-Move e AoE. Veja [[bosses]].

Junte ${H.AOE.pecas} e monte o disco na Mochila.

## Bom saber
- O disco é **para sempre** naquele pokémon e segue com ele ao evoluir ou megaevoluir.
- Os selvagens em volta correm até o seu pokémon, mas **só o alvo revida**.
- No PvP, o AoE não faz diferença.`);

p('z-move', 'caca', 'Z-move', 'O golpe mais forte do jogo, uma vez por minuto.', 150, 'PSYCHIC', ({H, N, nf}) => `
O Z-move tem poder **${nf(H.ZMOVE.poder)}**, recarga de **${seg(H.ZMOVE.rec)} segundos**, e acerta o alvo e quem estiver colado nele. Quem tem AoE também pode ter o Z-move.

${tab([['', 'Pelo disco', 'Pelo inicial'], ['Como conseguir', `Disco Z-move: ${mi(H.ITENS.zmove.preco)} de ouro ou ${H.AOE.pecas} fragmentos, que vêm dos [[bosses]] e da loja de troca`, `Derrotar ${mi(H.ZMOVE.abates)} selvagens com ele`], ['Poder na hunt', nf(H.ZMOVE.poder), nf(H.ZMOVE.inicial)], ['Poder no PvP', nf(N.pvpZ), nf(N.pvpZini)]])}

O disco é para sempre naquele pokémon.

## Você escolhe como ele bate
Na ficha de quem está na equipe:
- **Raça do golpe:** qualquer uma das raças do pokémon.
- **Físico ou especial:** usa ATK ou SP.ATK. O maior já vem marcado.

Depois de trocar, espere ${nf(H.ZMOVE.espera / 60000)} minutos para mudar de novo.`);

p('sem-conexao', 'caca', 'Sem conexão ou com a aba escondida', 'O que continua valendo quando você não está olhando.', 94, 'GHOST', ({N, nf}) => `
## Aba escondida, no computador
A hunt continua normalmente enquanto o jogo estiver aberto, mesmo em outra aba ou com a janela minimizada.

## Internet caiu, luz acabou ou você fechou o jogo
A hunt segue por mais **${nf(N.ausente / 60000)} minutos**, com XP, ouro e capturas, gastando as suas bolas, poções e revives como sempre. Quando você volta, um quadro mostra o que ele conseguiu.

## No celular
Tela apagada ou troca de aplicativo contam como sair. Veja [[celular]] para manter a tela acesa.

## Atualizações do jogo
Uma versão nova **não para a sua hunt**. O aviso aparece e a caçada segue por trás.

> Vai deixar o computador caçando por horas? Use o modo [[economia|Ultra econômico]] e confira o estoque antes.`);

p('economia', 'caca', 'Modos Econômico e Ultra econômico', 'Os mesmos ganhos, com o aparelho trabalhando bem menos.', 143, 'NORMAL', () => `
${tab([['Modo', 'O que aparece', 'Para quê'], ['Completo', 'Tudo, com todas as animações', 'Assistir à caçada'], ['Econômico', 'Mapa, luta e números, com menos animações', 'Aparelho que trava ou esquenta'], ['Ultra econômico', 'Só um painel com XP, ouro, capturas e equipe', 'Deixar caçando enquanto você faz outra coisa']])}

A caçada e os ganhos são **iguais** nos três. Troque quando quiser no botão Economia.`);

/* ================= MUNDO ================= */
p('regioes', 'mundo', 'Regiões', 'As dez regiões, em ordem de nível.', 249, 'FLYING', ({H, cat, nf}) => `
O nível do treinador abre as regiões. Dentro delas, cada hunt tem o próprio nível de entrada.
${tab([['Região', 'Abre no nível', 'Hunts', 'Níveis das hunts', 'Ouro por selvagem'], ...H.REGIOES.map(([r, n]) => { const l = cat.hunts.filter(h => h.regiao === r).map(h => h.nv), a = Math.min(...l), b = Math.max(...l), o = v => nf(H.ouroSelvagem(v).total); return [r, nf(n), nf(l.length), a === b ? nf(a) : `${nf(a)} a ${nf(b)}`, a === b ? o(a) : `${o(a)} a ${o(b)}`]; })])}

A [[outland]] é diferente das outras: um só nível, formas que só existem lá e os fragmentos mais raros. A lista de cada hunt está em [[hunts]].`);

p('hunts', 'mundo', 'Todas as hunts', 'Nível, XP, ouro e pedra de cada uma. Busque, filtre e ordene.', 16, 'FLYING', ({cat, nf}) => `
São **${nf(cat.hunts.length)} hunts**. XP e ouro são por selvagem derrotado, antes dos [[bonus]]. A chance da pedra também é por derrota.

> Procurando uma pedra? Escreva o nome dela na busca, como Fire Stone, e ordene pela chance.

{{hunts}}`);

p('outland', 'mundo', 'Outland', 'Formas especiais de nível 150, fragmentos raros e mais Boss Tokens.', 149, 'DRAGON', ({H, cat, nf, pc}) => `
A Outland reúne **${cat.hunts.filter(h => h.regiao === 'Outland').length} hunts de nível ${H.REGIOES.find(r => r[0] === 'Outland')[1]}** com formas especiais, que só existem lá.

## O que só ela tem
${tab([['Prêmio', 'Chance por derrota', 'Para que serve'], ['Fragmento de Disco AoE', pc(H.AOE.chance), `${H.AOE.pecas} montam um [[aoe|Disco AoE]]`], ['Fragmento de Mega Stone', pc(H.MEGA.chance), `${H.MEGA.pecas} montam uma [[mega|Mega Stone]]`], ['Boss Token', pc(H.BOSS.outland), 'Entrada de um [[bosses|boss]]. Nas outras hunts é ' + pc(H.BOSS.chance)]])}

## O que não funciona nela
- Não nasce **shiny**.
- O **AoE2** do inicial não vale. O Disco AoE vale.

> Vá com vantagem de raça e estoque de poções. O Mapa mostra se o seu pokémon aguenta.

## Hunts da Outland
{{outland}}`);

p('bosses', 'mundo', 'Bosses', 'Os 27 lendários: entrada, regras da luta e a chance de cada prêmio.', 384, 'DRAGON', ({H, N, nf, pc}) => `
São ${H.TRIOS.length} arenas com 3 bosses cada, uma por região. Cada boss tem um prêmio fixo: escolha pelo que você precisa.

## Entrada
Cada luta custa **1 Boss Token**. Perder não devolve. Ele vem de:
- **Hunts comuns:** ${pc(H.BOSS.chance)} por derrota, 1 em ${nf(1 / H.BOSS.chance)}.
- **Outland:** ${pc(H.BOSS.outland)}, 1 em ${nf(1 / H.BOSS.outland)}.
- **PvP ranqueado:** ${N.tokenVitoria} por vitória que vale pontos, até ${N.tokenDia} por dia.

## A luta
- O nível do boss é fixo e não há captura.
- Ele usa **${H.BOSS.golpes[0].nome}** (poder ${H.BOSS.golpes[0].poder}, a cada ${seg(H.BOSS.golpes[0].rec)} s) e **${H.BOSS.golpes[1].nome}** (poder ${H.BOSS.golpes[1].poder}, a cada ${seg(H.BOSS.golpes[1].rec)} s).
- Cair no boss **não tira XP**.
- No fim, um diagnóstico mostra quem causou dano, quem caiu e o que faltou.

## Leve pelo menos 5 pokémons no nível dele
O dano do boss triplica para cada pokémon que falta. Quem está abaixo do nível conta em parte: metade do nível vale meio pokémon.
${tab([['Pokémons no nível do boss', 'Dano do boss'], ...[5, 4, 3, 2, 1].map(k => [k === 5 ? '5 ou mais' : k, '×' + nf(3 ** (5 - k))])])}

## Prêmios por vitória
Toda vitória dá **1 Boss Point**, XP e uma tentativa em cada prêmio. A chance cresce com a posição da região, de Kanto a Paldea. Todo boss também tem ${pc(H.CASAS.lendaria.boss)} de chance de soltar a [[casas|Casa Lendária]].

{{bosses}}

## Repetir
Quem é [[vip]] pode lutar em sequência, com ${seg(H.BOSS.espera)} segundos entre as lutas, enquanto houver tokens.

## Loja de troca
Na janela Bosses, a aba **Loja de troca** transforma **Boss Points** em itens. Você escolhe o item e a quantidade, e a troca não tem volta. O ponto é o mesmo em qualquer região.
${tab([['Item', 'Boss Points', 'Para que serve'], ...Object.entries(H.LOJA).map(([k, v]) => [H.ITENS[k].nome, nf(v), {megafrag: `${H.MEGA.pecas} viram uma Mega Stone. Veja [[mega]]`, megafragsh: `${H.MEGA.pecas} viram uma Mega Shiny Stone. Veja [[mega]]`, zfrag: `${H.AOE.pecas} viram um Disco Z-move. Veja [[z-move]]`, safari: `Abre o [[safari]] por ${H.SAFARI.minutos} minutos`}[k]])])}

## Tickets
O **Mystic Ticket** abre a [[arena-mistica|Arena Mística]]. O **Safari Ticket** abre o [[safari]].`);

p('safari', 'mundo', 'Safari', 'Um mapa com hora para acabar, em que cada selvagem é de uma espécie sorteada.', 128, 'GRASS', ({H, N, cat, nf, pc}) => {
  const T = H.SAFARI, t = q => { const m = H.tempoSafari(q) / 60000, h = Math.floor(m / 60); return `${h} h${m % 60 ? ` ${m % 60} min` : ''}`; }, tk = Object.values(H.BOSSES).filter(b => H.premioBoss(b.n).id === 'ticket'), ch = b => H.premioBoss(b.n).l.find(x => x[0] === 'safari')[1];
  return `
O **Safari Ticket** abre o Safari por **${T.minutos} minutos**. Lá, cada selvagem é de uma espécie sorteada entre **${nf(cat.safari.length)}**, todas com a mesma chance: ${pc(Math.round(1e5 / cat.safari.length) / 1e5)} cada. Ficam de fora a Outland, as Megas, os lendários e os míticos. É o lugar para **capturar**.

## De onde vem o ticket
Da vitória contra o boss de tickets de cada região, ou da loja de troca, por ${H.LOJA.safari} Boss Points. Veja [[bosses]].
${tab([['Boss', 'Região', 'Nível', 'Chance por vitória', 'Uma a cada'], ...tk.map(b => [cat.por[b.n].nome, b.regiao, nf(b.nv), pc(ch(b)), nf(Math.round(1 / ch(b)))])])}

## Como entrar
1. Abra a [[mochila]], na aba **Itens**, e toque em **Usar** no Safari Ticket.
2. Escolha quantos tickets usar, até ${T.max} de uma vez.
3. Confira o aviso das pokébolas e entre.

Dá para entrar do Centro Pokémon ou de uma hunt, com alguém da equipe de pé, pelo menos uma pokébola e espaço no Depot. De uma hunt, vale a espera de ${seg(N.AREA)} segundos para trocar de área.

A cada ${T.cada} tickets usados juntos, vêm **${T.gratis} minutos de graça**:
${tab([['Tickets', 'Tempo de Safari'], ...[1, T.cada, 12, T.max].map(q => [q, t(q)])])}

## O que muda lá dentro
- **Selvagens no nível ${T.nv}**, para todo treinador. Eles caem fácil.
- **Capturado mais forte:** nasce no dobro do nível de captura da espécie, até o nível ${T.teto}. Quem sai no 40 em uma hunt sai no 80 no Safari.
- **Mais chance:** +${nf((T.bonus - 1) * 100)}% de captura e +${nf((T.bonus - 1) * 100)}% de shiny, multiplicando com os [[bonus|bônus do servidor]]. O teto da captura continua em ${pc(N.tetoCaptura)}.
- **Sem XP, ouro, pedras ou itens.** O que você derrota conta na Pokedex e na [[iniciais|Jornada do inicial]].
- As pokébolas são as suas, com a automação de sempre. Veja [[captura]].
- Quem é imune a todos os golpes do seu pokémon em campo vai embora, para a caçada não travar.

## Quando acaba
${tab([['O que aconteceu', 'O ticket volta?'], ['O tempo terminou', 'Não'], ['Você saiu, ou foi para outra hunt', 'Não. O jogo pergunta antes'], ['O time inteiro caiu', 'Não. Ninguém perde XP'], ['O Depot encheu', 'As horas inteiras que ainda não tinham começado voltam. O tempo de graça não']])}

O que você capturou fica na conta em todos os casos.

## Se a conexão cair
O Safari não acaba. Voltando antes do fim, você encontra os mesmos selvagens, com a mesma vida. **O tempo não para:** ele corre no relógio, também com o jogo fechado. Enquanto você está fora, a luta fica parada.

> Antes de usar o ticket, compre pokébolas: são até ${nf(Math.floor(3600000 / N.ENTRE_BOLAS))} arremessos por hora. E abra espaço no Depot.`; });

/* ================= OURO ================= */
p('market', 'ouro', 'Market', 'O que se compra com ouro e por quanto.', 52, 'NORMAL', ({H, nf}) => `
Tudo no PokeShow se compra com **ouro do jogo**. Antes de cada compra o jogo mostra o total e pede confirmação.
${tab([['Item', 'Preço', 'Saiba mais'], ...Object.entries(H.ITENS).filter(([, i]) => i.preco).map(([, i]) => [i.nome, nf(i.preco), {bola: '[[captura]]', pocao: '[[itens]]', revive: '[[itens]]', disco: i.nome.includes('AoE') ? '[[aoe]]' : '[[z-move]]'}[i.tipo]]), ['Pedra de qualquer raça', nf(H.PRECO_PEDRA), '[[evolucao]]'], ...Object.values(H.BICICLETAS).filter(b => b.preco).map(b => ['Bicicleta ' + b.nome, nf(b.preco), '[[bicicletas]]']), ...Object.values(H.CASAS).filter(c => c.preco).map(c => ['Casa ' + c.nome, nf(c.preco), '[[casas]]']), ...Object.entries(H.VIP.pacotes).map(([d, v]) => [`VIP por ${d} dias`, nf(v), '[[vip]]'])])}

Nos itens que se compram em quantidade, digite o número que quiser. O botão já mostra quanto vai custar.

## Em que gastar primeiro
1. Bolas e poções, sempre.
2. A **Bicicleta Comum**, que acelera todas as hunts.
3. O **VIP de 30 dias**, se você joga todo dia.
4. A primeira **casa**, para subir outro pokémon junto.
5. O **Disco Z-move** e o **Disco AoE**.

Para saber quanto recebe ao vender, veja [[vender]].`);

p('vender', 'ouro', 'Vender pokémons e itens', 'Como o preço é calculado e o que nunca é vendido.', 52, 'NORMAL', ({H, N, nf}) => `
## Pokémons
Abra o Market, na aba Vender. O preço depende da espécie, do nível, da qualidade e de ser shiny.
= Preço = valor da espécie × (1 + nível ÷ 50) × qualidade × ${N.precoShiny} se for shiny
= O valor da espécie vai até ${nf(N.precoTeto)}, e o nível conta até 100

A potência e o IV não mudam o preço.

## Bolas, poções e revives
O Market paga **${nf(H.REVENDA * 100)}%** do preço de compra. Pedras, discos, bicicletas e casas não são vendidos de volta.

## O que está protegido
- O pokémon **inicial**.
- Quem está na **Coleção**.
- Quem está na equipe: só se vende quem está no Depot.

Toda venda abre uma janela com o que vai embora e quanto você recebe. Shiny, lendário e outros especiais aparecem em destaque, e o botão de vender espera 2 segundos. **Depois de confirmada, a venda não volta.** Dá para vender o Depot cheio de uma vez, com ${nf(N.DEPOT)} pokémons.`);

p('mochila', 'ouro', 'Mochila, Depot e Coleção', 'Onde fica cada pokémon e cada item.', 143, 'NORMAL', ({H, N, nf}) => `
${tab([['Aba', 'O que guarda', 'Pode vender?'], ['Equipe', `Até ${H.TIME} pokémons`, 'Não'], ['Depot', `Até ${nf(N.DEPOT)} capturas`, 'Sim'], ['Coleção', `Até ${nf(N.DEPOT)} favoritos, em pastas`, 'Não'], ['Pedras', 'Pedras de evolução e refino', 'Não'], ['Itens', 'Bolas, poções, revives, discos, fragmentos, tokens e tickets', 'Só bolas, poções e revives'], ['Bicicletas', 'As que você tem, e qual está em uso', 'Não']])}

## Coleção
Toque na **estrela** para proteger um pokémon. Toque de novo para devolver ao Depot. Além da pasta Geral, você pode criar até ${H.PASTAS}, com o nome que quiser.

## Achar alguém
Busque pelo nome, filtre por raça e ordene por nota, nível, potência, IV ou número.

! Depot cheio não recebe captura nova. Venda ou guarde na Coleção antes de deixar caçando por muito tempo.`);

p('bicicletas', 'ouro', 'Bicicletas', 'Menos tempo andando, mais tempo lutando.', 77, 'FIRE', ({H, N, nf, pc}) => `
Com uma bicicleta em uso, o treinador anda mais rápido e não faz as paradas da caminhada.
${tab([['Bicicleta', 'Velocidade', 'Como conseguir'], ...Object.values(H.BICICLETAS).map(b => [b.nome, `+${b.vel}%`, b.preco ? nf(b.preco) + ' de ouro' : `${pc(b.chance)} por derrota em hunts acima do nível ${b.acima}`])])}

- A compra é única e vale para sempre.
- Trocar de bicicleta tem espera de ${seg(N.ESPERA_BICI)} segundos.
- Ela ajuda mais nas hunts em que você derruba rápido, porque ali a caminhada ocupa a maior parte do tempo.`);

p('casas', 'ouro', 'Casas', 'Quem mora em uma casa sobe de nível sem lutar.', 131, 'WATER', ({H, N, nf, pc}) => `
O morador ganha uma parte do XP de cada selvagem que você derrota. É XP **a mais**: quem está lutando continua com 100% do dele.
${tab([['Casa', 'XP do morador', 'Moradores', 'Como conseguir'], ...Object.values(H.CASAS).map(c => [c.nome, nf(c.xp * 100) + '%', c.postos, c.preco ? nf(c.preco) + ' de ouro' : c.chance ? `${pc(c.chance)} por derrota em hunts acima do nível ${c.acima}. Uma por conta` : `${pc(c.boss)} por vitória em [[bosses|boss]]`])])}

## Quantas ao mesmo tempo
**${N.casas} casas** em uso, ou **${N.casasVip} com [[vip]]**. Se o VIP vencer, a quinta para de render e guarda o morador até ele voltar.

## Quem pode morar
Pokémons da equipe ou da Coleção. Quem é da equipe recebe o da casa no lugar dos ${nf(N.fatiaEquipe * 100)}%, sem somar os dois.

## Juntar casas
- ${H.JUNTA} Comuns viram 1 Incomum.
- ${H.JUNTA} Incomuns viram 1 Rara.

Comprar ${H.JUNTA} Comuns custa ${mi(H.CASAS.comum.preco * H.JUNTA)}, e uma Incomum custa ${mi(H.CASAS.incomum.preco)}. Se o plano é ter a Incomum, compre direto. Juntar serve para aproveitar as que ficaram para trás.`);

p('vip', 'ouro', 'VIP', 'Comprado com ouro do jogo. Veja tudo o que ele dá.', 52, 'NORMAL', ({H, N, nf}) => `
O VIP é pago só com ouro do jogo. Não existe compra com dinheiro de verdade.
${tab([['Pacote', 'Preço', 'Por dia'], ...Object.entries(H.VIP.pacotes).map(([d, v]) => [`${d} dias`, nf(v), nf(v / d)])])}

## O que ele dá
- **+${nf((H.VIP.xp - 1) * 100)}% de XP** para o treinador e para os pokémons.
- **${N.casasVip} casas** em uso, no lugar de ${N.casas}.
- **[[melhor-hunt]]**, que escolhe onde caçar.
- **Repetição de boss**, sem precisar clicar a cada luta.
- **Fila automática** no PvP ranqueado.
- **Selo de metal** ao lado do nick.

Comprou de novo antes de acabar? Os dias somam. Os outros jogadores veem o selo, nunca a data em que ele vence.`);

p('bonus', 'ouro', 'Bônus do servidor', 'Quando a equipe liga um bônus, ele vale para todo mundo.', 113, 'NORMAL', ({H, nf}) => `
De tempos em tempos a equipe do PokeShow liga um bônus para o servidor inteiro. Ele aparece no canto do mapa, com a porcentagem e o tempo que falta.
${tab([['Bônus', 'O que aumenta'], ['XP', 'O XP de treinador e pokémons em cada derrota'], ['Captura', 'A chance de a bola capturar, até o máximo da [[captura]]'], ['Shiny Lure', 'A chance de [[shiny]]']])}

## Os bônus de XP se multiplicam
VIP (+${nf((H.VIP.xp - 1) * 100)}%) junto com um bônus de +100% dá **+${nf((H.VIP.xp * 2 - 1) * 100)}%**, e não +${nf((H.VIP.xp - 1) * 100 + 100)}%.
= XP final = XP do selvagem × ${nf(H.VIP.xp, 1)} (VIP) × (1 + bônus do servidor)

Toque nos indicadores de bônus para ver a conta explicada.`);

/* ================= PVP ================= */
p('pvp', 'pvp', 'Como funciona o PvP', 'Lute sozinho contra outros times ou comande cada golpe, ao vivo.', 448, 'FIGHTING', ({H, M, N, nf}) => `
Há dois tipos de PvP. No **automático**, você monta o time e assiste. No **ao vivo**, você dá as ordens e o adversário responde na hora.

## Ao vivo: você comanda
- **[[duelo-de-treinadores|Duelo de Treinadores]]:** 3 pokémons, um em campo por vez. Os dois escolhem em segredo.
- **[[arena-tatica|Arena Tática]]:** no tabuleiro, um de cada vez. Você anda e escolhe o alvo.

Nos dois, a luta é nivelada pelo menor nível, e só contam a espécie, os golpes e as suas decisões. O resto desta página é sobre o PvP automático.

## Automático: você monta, eles lutam
Você escolhe até **5 pokémons** e a posição de cada um. A luta acontece sozinha, com os seus próprios pokémons: nível, IV, refino e tudo o que você construiu contam.

- **[[ranqueado|Ranqueado]]:** fila contra outros jogadores, valendo pontos.
- **[[amistoso|Amistoso]]:** convite a um amigo, sem valer pontos.
- **[[amistoso|Treinamento]]:** simulador livre, com qualquer pokémon.

## O tabuleiro
Cada lado tem ${M.META} fileiras, com ${M.SUPOSTO.FILEIRAS.join(', ')} casas, da frente para trás. Quem bate de perto deve ficar na frente. Quem bate de longe rende mais atrás, protegido.

## O que é diferente da hunt
${tab([['Regra', 'No PvP'], ['Nível', `Até ${N.pvpNivel} vale inteiro. Depois disso conta menos`], ['Vida', `×${nf(N.pvpVida, 1)}`], ['Vantagem de raça', 'De ×0 a ×4. Veja [[racas]]'], ['Passivas', 'Só funcionam aqui. Veja [[passivas]]'], ['Z-move', `Poder ${nf(N.pvpZ)} pelo disco e ${nf(N.pvpZini)} pelo inicial, só no alvo`], ['AoE', 'Não vale'], ['Poções e revives', 'Não valem']])}

## Nível ajustado
Acima de ${N.pvpNivel}, o nível é comprimido, para que o mais antigo não vença só pelo nível.
${tab([['Nível do pokémon', 'Nível na luta'], ...[100, 150, 300, 500, 1000, 5000, 20000, 100000].map(n => [nf(n), nf(M.nivelPvP(n))])])}
= Nível na luta = ${N.pvpNivel} × (nível ÷ ${N.pvpNivel})^${nf(N.pvpExpo, 2)}

## Como a luta acaba
Vence quem derrubar o time todo. Se passarem **${nf(M.SUPOSTO.TETO / 60000)} minutos**, vence quem tiver mais pokémons de pé e, no empate, mais vida.`);

p('passivas', 'pvp', 'Passivas', 'Os efeitos especiais que só alguns pokémons têm, e só no PvP.', 94, 'GHOST', ({dados, nf}) => `
**${nf(dados.filter(d => d.passiva).length)} espécies** têm uma passiva. Ela não precisa ser ligada: acontece sozinha durante a luta de PvP automático. Na [[arena-tatica|Arena Tática]] elas têm efeitos próprios, e no [[duelo-de-treinadores|Duelo de Treinadores]], na hunt e nos bosses não têm efeito.

{{passivas}}`);

p('ranqueado', 'pvp', 'PvP ranqueado', 'Da classificação ao Challenger, com 1 Boss Token por vitória.', 6, 'FIRE', ({H, N, nf}) => `
## Entrar na fila
1. Chegue ao **nível ${N.fila}** de treinador.
2. Abra PvP e monte uma formação. Dá para guardar 5.
3. Toque em procurar luta. Pode fechar a janela: a hunt continua.

## Pontos
Em uma luta entre iguais, vencer dá **+${N.eloK / 2}** e perder tira **${nf(N.eloK / 2 * N.eloPerde)}**. Vencer alguém com mais pontos dá mais, e vencer alguém com menos dá menos.

As primeiras **${N.classifica} lutas** são de classificação e definem onde você começa.

## Ranks
${tab([['Rank', 'Pontos'], ...['Bronze', 'Prata', 'Ouro', 'Platina', 'Diamante'].map((r, i) => [r, `${nf(i * N.rankPontos)} a ${nf((i + 1) * N.rankPontos - 1)}`]), ['Mestre', `${nf(5 * N.rankPontos)} ou mais, entre os 500 primeiros`], ['Grão Mestre', `${nf(5 * N.rankPontos)} ou mais, entre os 250 primeiros`], ['Challenger', `${nf(5 * N.rankPontos)} ou mais, entre os 100 primeiros`]])}

- De Bronze a Diamante, cada rank tem 3 divisões.
- Ao subir de rank, você ganha um escudo: a primeira derrota que faria cair de volta não derruba.
- Com ${nf(5 * N.rankPontos)} pontos ou mais, quem passa 24 horas sem lutar volta para o Diamante.
- A tabela da semana zera no sábado, às 23h59 de Brasília.

## Prêmio
Cada vitória que vale pontos dá **${N.tokenVitoria} Boss Token**, até **${N.tokenDia} por dia**. Depois disso você continua ganhando pontos. O limite vira à meia-noite de Brasília.

## Tempos
${tab([['Regra', 'Tempo'], ['Entre uma luta e outra', N.entreLutas + ' segundos'], ['Enfrentar o mesmo jogador de novo', N.mesmoRival + ' minutos'], ['Mudar o time de uma formação', `a cada ${N.mudaTime} minutos`], ['Rever uma luta', 'por 24 horas']])}

Quem é [[vip]] pode ligar a fila automática.`);

p('amistoso', 'pvp', 'Amistoso e Treinamento', 'Lute com amigos ou teste times sem valer nada.', 107, 'FIGHTING', ({N}) => `
## Amistoso
1. Abra **Amigos** e entre na conversa com quem quiser desafiar.
2. Envie o convite. O amigo tem **${N.convite} minutos** para aceitar.
3. A luta usa a formação de cada um. Quem não montou formação luta com a equipe da hunt.

Não vale pontos nem Boss Token, e não pede nível mínimo.

## Treinamento
É o simulador livre, dentro da janela de PvP. Monte os dois lados com qualquer pokémon, do jeito que quiser, e assista. A análise mostra quem causou mais dano, quem recebeu e qual lado tende a vencer.

> Use o Treinamento para testar posição e passivas antes de mexer na formação do ranqueado.`);

/* o que vale igual para o Duelo de Treinadores e para a Arena Tática */
const AOVIVO = `## Onde lutar
- **Procurar adversário:** a partir do nível **${raiz.WIKI_N.vivoNivel}** de treinador. Pode fechar a janela enquanto espera: a hunt continua, e a luta abre quando alguém aparecer.
- **Desafiar um amigo:** ele precisa estar com o jogo aberto e tem ${raiz.WIKI_N.vivoConvite} minutos para aceitar. Não vale pontos.
- **Treinar contra o computador:** no fácil, normal ou difícil, sem valer pontos.

## Pontos
Cada um dos dois modos tem a sua própria tabela da semana, separada do [[ranqueado|Ranqueado]]. Entre iguais, vencer dá **+${raiz.WIKI_N.vivoK / 2}**. A tabela zera no sábado, às 23h59 de Brasília. Estes modos ainda não dão prêmio.

Se a conexão cair, volte à aba: a luta continua de onde está enquanto houver tempo.`;

/* duelo-de-treinadores: início */
p('duelo-de-treinadores', 'pvp', 'Duelo de Treinadores', 'Um contra um, com 3 pokémons. Você e o adversário escolhem em segredo, e tudo acontece junto.', 143, 'NORMAL', ({nf}) => { const V = raiz.VivoModos.duelo, R = V.R, pc = v => `${nf(Math.round(v * 100))}%`; return `
Aqui a luta não é automática. A cada rodada você dá uma ordem ao pokémon em campo, e o adversário faz o mesmo sem você ver. Quando os dois escolhem, as duas ordens acontecem.

## O seu time
- São **${V.max} pokémons** seus, com até **3 golpes** cada um. Você escolhe os golpes antes da luta.
- A luta é nivelada por baixo: o **menor nível** entre todos os pokémons vale para os dois lados.
- IV, qualidade, potência, refino e shiny não mudam a força. Aqui contam a espécie, os golpes e as suas decisões.
- No começo os dois escolhem em segredo quem entra primeiro. O time do outro fica à vista.

## O que dá para fazer em cada rodada
${tab([['Ordem', 'Energia', 'O que acontece'],
  ['Atacar', 'Depende do golpe', 'O mais rápido bate primeiro. Se derrubar, o outro não chega a atacar'],
  ['Defender', `Ganha 1 se segurar um golpe`, `Segura ${pc(R.DEFESA[0])} do dano. Na segunda vez seguida segura ${pc(R.DEFESA[1])}, e na terceira nada`],
  ['Guardar energia', `Ganha ${R.CARGA}`, `Naquela rodada você sofre ${pc(R.ABERTO - 1)} mais dano`],
  ['Trocar', 'De graça', 'Quem entra leva o golpe do adversário'],
  ['Z-Move', `Gasta ${R.Z}`, `Uma vez por luta. A defesa segura só ${pc(R.DEFZ)} dele`]])}

São **${V.prazo} segundos** por rodada. Se o tempo acabar, o seu pokémon só guarda energia, e **2 vezes seguidas** assim é derrota.

## Energia e golpes
Cada lado começa com **${R.INICIO} de energia** e guarda até ${R.MAXE}. Ela é do treinador, não do pokémon: trocar não faz perder. Quem perde um pokémon ganha 1.
${tab([['Classe', 'Poder na Pokedex', 'Energia'], ['Leve', 'até 60', 'De graça'], ['Médio', '61 a 100', 'Gasta 1'], ['Forte', '101 a 150', 'Gasta 2'], ['Supremo', '151 ou mais', 'Gasta 3']])}

- **Desequilíbrio:** se o seu golpe Forte, Supremo ou Z-Move bater em uma defesa, você sofre ${pc(R.DESEQ - 1)} mais dano na rodada seguinte.
- **Raças:** a vantagem conta como no resto do PvP. Veja [[racas]]. Golpe da própria raça causa ${pc(R.RACA - 1)} mais.
- **Limite por golpe:** nenhum golpe tira mais de ${pc(R.TETO)} da vida cheia. O Z-Move tira até ${pc(R.TETOZ)}.
- **Sorte:** cada golpe varia até 7% para cima ou para baixo.

## Como vencer
Derrube os ${V.max} pokémons do outro. Depois de ${R.RODADAS} rodadas, vence quem tiver mais pokémons de pé e, no empate, mais vida.

> Defender é forte contra quem gasta tudo, e fraco contra quem guarda energia ou troca. Tente adivinhar a próxima ordem do outro.

${AOVIVO}`; });
/* duelo-de-treinadores: fim */

/* arena-tatica: início */
p('arena-tatica', 'pvp', 'Arena Tática', 'Você move cada pokémon e escolhe o alvo, turno a turno, contra outro jogador.', 68, 'FIGHTING', ({nf}) => { const T = raiz.TaticaMotor, R = T.REGRAS, pc = v => `${nf(Math.round(Math.abs(v - 1) * 100))}%`; return `
Aqui a luta não é automática. Você anda pelo tabuleiro, escolhe o golpe e o alvo, e o adversário responde na vez dele. **Não há sorte:** a tela mostra o dano exato antes de você atacar.

## O seu time
- De **${R.MIN} a ${R.TIME} pokémons** seus, com até **3 golpes** cada um. Você escolhe os golpes antes da luta.
- O time começa nas três fileiras de trás.
- A luta é nivelada por baixo: o **menor nível** entre todos os pokémons vale para os dois lados.
- IV, qualidade, potência, refino e shiny não mudam a força. Aqui contam a espécie, os golpes e as suas decisões.

## A sua vez
1. Você tem **${R.ACOES} ações**. Quem começa a partida tem só 1 na primeira vez.
2. **Cada ação é uma coisa só:** andar, atacar ou defender.
3. Use as ações com o mesmo pokémon, como andar e depois atacar, ou uma com cada um. O mesmo pokémon não ataca nem anda duas vezes na mesma vez.
4. Quando as ações acabam, a vez **se encerra sozinha**. Enquanto sobra uma, dá para desfazer a anterior ou passar a vez.

A faixa acima do tabuleiro mostra de quem é a vez e quantas ações faltam: azul é a sua, vermelha é a do adversário.

São **${R.PRAZO} segundos** por vez. Se o tempo acabar, vale a ação que você já fez. Sem nenhuma, ${R.ACOES} dos seus pokémons só defendem, e **${R.AUSENTE} vezes seguidas** assim é derrota.

## Como vencer
- Derrube todos os pokémons do outro, ou
- faça **${R.META} pontos no centro**. Você ganha 1 ponto ao encerrar a vez com mais pokémons do que o adversário nas 4 casas do meio.

Depois de ${R.TURNOS} vezes, vence quem tiver mais pontos e, no empate, mais vida.

## Os golpes
Cada pokémon ganha **1 de energia** no começo da vez, até ${R.ENERGIA_MAX}. A classe do golpe vem do poder dele na Pokedex.
${tab([['Classe', 'Poder', 'Força', 'Energia', 'O que tem de especial'], ...R.CLASSES.map((c, i) => [c.nome, c.ate > 1e6 ? `${R.CLASSES[i - 1].ate + 1} ou mais` : `até ${c.ate}`, `×${nf(c.x, 2)}`, c.custo ? `Gasta ${c.custo}` : 'De graça', c.mais ? 'Alcança 1 casa a mais' : c.nome === 'Forte' ? 'Ativa a passiva' : '-'])])}

- **Defender** corta o dano pela metade até a sua próxima vez e dá 1 de energia a mais.
- **Força Z:** uma vez por partida, um golpe causa ${pc(R.Z)} mais e ninguém desvia.
- **Raças:** super eficaz é ×${nf(R.EF[2], 1)} e, em dobro, ×${nf(R.EF[4], 1)}. Golpe da própria raça causa ${pc(R.RACA)} mais.

## O tabuleiro
- **Casas coloridas:** quem ataca de cima delas com um golpe daquela raça causa ${pc(R.CASA)} mais.
- **Pedras e inimigos** fecham o caminho. Aliados deixam passar.
- O lugar das pedras e das casas coloridas muda a cada partida e é igual para os dois lados.
- Cada pokémon anda de 2 a 5 casas. Quem tem mais SPD anda mais, e quem só bate de perto anda 1 a mais e bate mais forte.

> Toque em um pokémon do adversário para ver, em vermelho, até onde ele alcança.

## As passivas nesta arena
${tab([['Passiva', 'Quando', 'O que faz'], ...Object.entries(T.PASSIVAS).map(([n, [q, t]]) => [n, q === 'golpe' ? 'Ao acertar um Forte' : 'Sempre', t])])}

${AOVIVO}`; });
/* arena-tatica: fim */

/* ================= JOGADORES ================= */
p('ranking', 'gente', 'Ranking e jogadores online', 'Os 100 primeiros em três listas.', 384, 'DRAGON', () => `
${tab([['Lista', 'O que conta'], ['Treinador', 'Nível do treinador'], ['Pokémon', 'O pokémon de maior nível'], ['Ouro', 'O ouro na carteira']])}

- Cada lista mostra os **100 primeiros** e se atualiza a cada 5 minutos.
- Toque em um nick para abrir o perfil da pessoa.
- O selo de metal marca quem é [[vip]].
- Nick colorido é da equipe do PokeShow.

O PvP tem a sua própria tabela, na janela de [[ranqueado|PvP]].

## Jogadores online
O topo mostra quantos jogaram nos últimos 5 minutos. O Mapa mostra quantos estão em cada hunt, sem dizer quem são.

## Não quer aparecer?
Toque no seu nick e em **Sair do ranking**. Veja [[conta]].`);

p('perfil', 'gente', 'Perfil e avatar', 'A sua página dentro do jogo, com avatar e vitrine.', 25, 'ELECTRIC', ({N}) => `
Clique no seu avatar, no topo da tela.

## O que aparece
Nível, primeiro pokémon, equipe da hunt, Pokedex, capturas, derrotados, shinies, P5 e ouro. Os outros jogadores podem ver o seu perfil, e você o deles.

## O que você personaliza
- **Avatar:** ${N.trajes} trajes, com cor da pele, do cabelo e da roupa. Tudo de graça. É ele quem anda na sua hunt.
- **Vitrine:** até ${N.vitrine} pokémons em destaque.
- **Frase:** até ${N.frase} letras.
- **Segredo:** dá para esconder os seus shinies e P5.

Quem saiu do ranking não tem perfil visível para os outros.`);

p('amigos', 'gente', 'Amigos e mensagens', 'Adicione, converse e desafie, enquanto a hunt continua.', 133, 'NORMAL', ({N}) => `
A lista abre no **nível 10** de treinador e cabe até **${N.amigos} amigos**.

## Adicionar
Abra Amigos, procure pelo nick e envie o pedido, com um recado de até ${N.recado} letras se quiser. Cabem ${N.pedidos} pedidos enviados ao mesmo tempo, e cada um vence em ${N.pedidoDias} dias.

## Conversar
- Até ${N.msgLetras} letras por mensagem, uma a cada ${N.msgEspera} segundos.
- As conversas ficam guardadas por **${N.msgDias} dias**.
- Dois tracinhos azuis mostram que a mensagem foi lida.

## Você no controle
Só quem você aceitou vê se você está online e pode escrever. Você pode recusar, remover, bloquear e denunciar. Ninguém é avisado quando você bloqueia ou remove.

! Nunca passe senha, código de acesso ou dados pessoais por mensagem, nem para amigos.`);

p('chat', 'gente', 'Chat global', 'Um lugar para o servidor inteiro conversar.', 441, 'FLYING', ({N}) => `
${tab([['Regra', 'Valor'], ['Para escrever', 'Nível 10 de treinador'], ['Tamanho', `Até ${N.chatLetras} letras`], ['Entre mensagens', `${N.chatEspera} segundos`], ['Limpeza', `A cada ${N.chatHoras} horas: 0h, 6h, 12h e 18h de Brasília`]])}

Toque no nick de alguém para ver o perfil, adicionar, bloquear ou denunciar.

## Boa convivência
- Trate bem os outros.
- Não divulgue dados pessoais, seus ou de outra pessoa.
- Denuncie o que passar do limite. A equipe pode apagar mensagens e silenciar quem insiste.

Quem escolheu não aparecer no ranking pode ler, mas não escreve.`);

p('pokedex', 'gente', 'Pokedex', 'Todas as espécies, com atributos, golpes, fraquezas e onde achar.', 137, 'NORMAL', ({dados, nf}) => `
A Pokedex mostra **${nf(dados.length)} pokémons**, com as formas Mega, regionais e da Outland.

## Em cada ficha
- Atributos base e a comparação entre eles.
- Raças, fraquezas e resistências.
- Golpes, com nível, poder e recarga.
- Passiva do PvP, se tiver.
- Evoluções e a hunt em que aparece.
- Se tem forma shiny.

## Encontrar rápido
Busque pelo nome, número ou golpe. Combine filtros de raça, alcance no PvP, nível da hunt, geração e passiva, e escolha a ordem da lista.

As abas **Shinies** e **Potência P5** mostram as capturas do servidor inteiro. Veja [[capturas-raras]].`);

p('capturas-raras', 'gente', 'Shinies e P5 do servidor', 'Quem capturou, quando e onde.', 130, 'WATER', () => `
Na Pokedex, as abas **Shinies** e **Potência P5** listam as capturas de todos os jogadores, da mais nova para a mais antiga. Cada uma mostra a espécie, o dia, a hora e quem capturou, com o botão **Ver ficha**.

- Aparece a espécie do momento da captura, mesmo que o pokémon tenha evoluído ou sido vendido depois.
- O pokémon inicial não entra na lista.
- Quem saiu do ranking, ou ainda não aceitou os textos novos, aparece como **“Um jogador”**, só com o dia.
- As capturas de antes de 30 de dezembro de 2026 podem não ter a hora.

Quer que o seu nick apareça, ou não? A escolha é sua, em [[conta]].`);

/* ================= CONSULTA ================= */
p('chances', 'ref', 'Tabela de chances', 'Todas as chances do jogo em uma página só.', 113, 'NORMAL', ({H, N, nf, pc, cat}) => { const um = c => '1 em ' + nf(1 / c, c > .4 ? 1 : 0), q = N.potencia; return `
Cada linha é uma tentativa separada. Uma chance de 1 em 1.000 não garante o prêmio na milésima tentativa: em média, cerca de 63% dos jogadores conseguem até ali.

## Em cada derrota na hunt
${tab([['Prêmio', 'Onde', 'Chance', 'Em média'], ...[['Pedra, primeira forma', 'Todas as hunts', cat.chancePedra(cat.por[1])], ['Pedra, forma do meio', 'Todas as hunts', cat.chancePedra(cat.por[2])], ['Pedra, última forma', 'Todas as hunts', cat.chancePedra(cat.por[3])], ['Boss Token', 'Hunts comuns', H.BOSS.chance], ['Boss Token', 'Outland', H.BOSS.outland], ['Bicicleta Lendária', `Acima do nível ${H.BICICLETAS.lendaria.acima}`, H.BICICLETAS.lendaria.chance], ['Casa Mítica', `Acima do nível ${H.CASAS.mitica.acima}`, H.CASAS.mitica.chance], ['Fragmento de Disco AoE', 'Outland', H.AOE.chance], ['Fragmento de Mega Stone', 'Outland', H.MEGA.chance]].map(([a, b, c]) => [a, b, pc(c), um(c)])])}

## Em cada pokébola
${tab([['O quê', 'Chance'], ['Capturar', `De ${pc(N.pisoCaptura)} a ${pc(N.tetoCaptura)}, conforme a espécie e a bola`], ['Shiny', '1 em ' + nf(N.shinyUm)]])}

## Em cada captura
${tab([['Potência', 'Chance'], ['P1', nf(100 - q[3], 1) + '%'], ['P2', nf(q[3] - q[2]) + '%'], ['P3', nf(q[2] - q[1]) + '%'], ['P4', nf(q[1] - q[0], 1) + '%'], ['P5', nf(q[0], 3) + '%']])}
A tabela da qualidade está em [[atributos]].

## Em cada vitória contra boss
${tab([['Prêmio', ...H.TRIOS.filter((_, i) => i === 0 || i === 4 || i === 8).map(t => t[0])], ...H.PREMIOS.flatMap(x => x.l.map(([k]) => [H.ITENS[k].nome, ...[0, 4, 8].map(i => { const n = H.TRIOS[i][3].find(b => H.premioBoss(b).id === x.id), v = H.premioBoss(n).l.find(l => l[0] === k)[1]; return pc(v); })])), ['Casa Lendária', ...[0, 4, 8].map(() => pc(H.CASAS.lendaria.boss))]])}
As outras regiões ficam entre esses valores. A lista por boss está em [[bosses]].`; });

p('golpes', 'ref', 'Todos os golpes', 'Raça, poder e recarga de cada golpe do jogo.', 6, 'FIRE', () => `
Toque no título de uma coluna para ordenar. O poder é o número que entra na [[combate|conta do dano]].

{{golpes}}`);

p('limites', 'ref', 'Limites e tempos', 'Quanto cabe e quanto demora, tudo junto.', 143, 'NORMAL', ({H, N, nf}) => `
## Quanto cabe
${tab([['O quê', 'Limite'], ['Equipe da hunt', H.TIME], ['Time do PvP', 5], ['Formações salvas', 5], ['Depot', nf(N.DEPOT)], ['Coleção', nf(N.DEPOT)], ['Casas em uso', `${N.casas}, ou ${N.casasVip} com VIP`], ['Refino por atributo', '+' + N.refinoMax], ['Amigos', N.amigos], ['Pedidos enviados', N.pedidos], ['Bloqueados', N.bloqueios], ['Vitrine do perfil', N.vitrine], ['Boss Tokens do PvP por dia', N.tokenDia], ['Contas por conexão de internet', N.contasIp]])}

## Quanto demora
${tab([['Ação', 'Tempo'], ['Trocar o pokémon em campo', seg(N.TROCA) + ' s'], ['Mudar a ordem da equipe', seg(N.ORDEM) + ' s'], ['Mudar de hunt', seg(N.AREA) + ' s'], ['Trocar de bicicleta', seg(N.ESPERA_BICI) + ' s'], ['Mudar a raça ou o jeito do Z-move', nf(H.ZMOVE.espera / 60000) + ' min'], ['Time voltar depois de cair', seg(H.SUPOSTO.VOLTA) + ' s'], ['Hunt sem conexão', 'até ' + nf(N.ausente / 60000) + ' min'], ['Entre lutas ranqueadas', N.entreLutas + ' s'], ['Mudar uma formação', N.mudaTime + ' min'], ['Convite de amistoso', N.convite + ' min'], ['Mensagem no chat global', N.chatEspera + ' s']])}`);

p('duvidas', 'ref', 'Dúvidas frequentes', 'Respostas curtas para o que mais perguntam.', 65, 'PSYCHIC', ({H, N, nf}) => `
### Por que o meu pokémon não pode lutar?
Ele está mais de ${N.folgaNivel} níveis acima do seu treinador. Cace com outro até o treinador alcançar. Veja [[niveis]].

### Por que ele não causa dano?
A raça dos golpes dele não machuca aquele selvagem. Troque de pokémon ou de hunt. Veja [[racas]].

### Por que não estou capturando?
Confira se a Pokébola está ligada, se há bolas no estoque e se o Depot tem espaço. A chance é baixa por bola: de ${nf(N.pisoCaptura * 100, 1)}% a ${nf(N.tetoCaptura * 100)}%.

### Perdi XP. O que houve?
O time inteiro caiu, ou você saiu no meio de uma luta. Veja [[desmaiar]] e [[hunt]].

### Posso jogar com a aba escondida?
No computador, sim. No celular, a página é suspensa. Veja [[sem-conexao]].

### Dá para trocar ou dar um pokémon a um amigo?
Ainda não.

### Dá para mudar o nick?
Não. Ele é escolhido uma vez só.

### Preciso pagar alguma coisa?
Não. Tudo, inclusive o VIP, é comprado com ouro do jogo.

### O meu shiny não evolui. É erro?
Não. Shiny ainda não evolui, mas pode megaevoluir. Veja [[shiny]].

### Para que servem os tickets e os Boss Points?
O Safari Ticket abre o [[safari]]. Os Boss Points, por enquanto, são para guardar. O Mystic Ticket abre a [[arena-mistica|Arena Mística]], onde você enfrenta um lendário ou mítico sorteado e pode capturá-lo.

### Vale mais nível ou nota?
Para caçar agora, nível e vantagem de raça. Para investir em alguém por muito tempo, nota. Veja [[nota]].

### Uma atualização vai parar a minha hunt?
Não. O aviso aparece e a caçada continua.`);

p('historico', 'ref', 'Histórico de mudanças', 'Tudo o que já chegou ao jogo, dia a dia.', 493, 'NORMAL', () => `
Esta lista é a mesma das novidades que aparecem dentro do jogo. O texto de cada item é o do dia em que ele saiu, então algum número pode ter mudado depois. O valor de hoje está sempre na página do assunto.

{{historico}}`);

const NOMES = {NORMAL: 'Normal', FIRE: 'Fogo', WATER: 'Água', GRASS: 'Planta', ELECTRIC: 'Elétrico', ICE: 'Gelo', FIGHTING: 'Lutador', POISON: 'Veneno', GROUND: 'Terra', FLYING: 'Voador', PSYCHIC: 'Psíquico', BUG: 'Inseto', ROCK: 'Pedra', GHOST: 'Fantasma', DRAGON: 'Dragão', DARK: 'Sombrio', STEEL: 'Aço', FAIRY: 'Fada'};
raiz.WIKI_PAGINAS = L;

/* Cada novidade de inicio/novidades.js e a página que explica o assunto: uma página por item, na mesma ordem, separadas por espaço. "-" = não é assunto da Wiki. */
raiz.WIKI_MUDANCAS = {
  '2026-12-31.vivo': 'duelo-de-treinadores arena-tatica',
  '2026-12-31.loja': 'bosses',
  '2026-12-31.venda': 'vender',
  '2026-12-31.mochila': 'tela',
  '2026-12-31.mistica': 'arena-mistica arena-mistica pokedex',
  '2026-12-31.safari': 'safari safari safari',
  '2026-12-31.wiki': 'inicio inicio inicio',
  '2026-12-31.drops': 'bosses',
  '2026-12-30.destrava': 'hunt', '2026-12-30.pvptoken': 'ranqueado', '2026-12-30.raros2': 'capturas-raras', '2026-12-30.pvp150': 'ranqueado', '2026-12-30.pvp': 'pvp ranqueado ranqueado amistoso',
  '2026-12-30.celular': 'celular celular celular', '2026-12-30.raros': 'capturas-raras capturas-raras capturas-raras', '2026-12-30.perfil': 'perfil perfil perfil perfil', '2026-12-30.chat1': 'chat chat chat', '2026-12-30.amigos': 'amigos amigos amigos',
  '2026-12-30.textos3': 'conta', '2026-12-30.aoe5': 'aoe', '2026-12-30.boss4': 'bosses bosses bosses bosses mega bosses vip', '2026-12-30.mh3': 'melhor-hunt', '2026-12-30.aba': 'sem-conexao', '2026-12-30.mh2': 'melhor-hunt melhor-hunt',
  '2026-12-30.12': 'ficha', '2026-12-30.11': 'shiny shiny shiny', '2026-12-30.10': 'melhor-hunt melhor-hunt melhor-hunt', '2026-12-30.8': 'tela tela', '2026-12-30.7': 'ranking bonus', '2026-12-30.6': 'market vender vender',
  '2026-12-30.sem-conexao': 'sem-conexao', '2026-12-30.calc': 'calculadora calculadora', '2026-12-30.5': 'shiny', '2026-12-30.4': 'tela', '2026-12-30.3': 'ficha', '2026-12-30.2': 'ficha', '2026-12-30.1': 'shiny shiny shiny',
  '2026-12-29.31': 'mega mega mega mega', '2026-12-29.30': 'mega', '2026-12-29.29': 'ficha ficha', '2026-12-29.28': 'historico', '2026-12-29.27': 'evolucao', '2026-12-29.26': '-', '2026-12-29.25': 'hunt', '2026-12-29.24': 'racas hunt',
  '2026-12-29.23': 'aoe z-move z-move z-move z-move', '2026-12-29.22': 'vip vip vip bonus', '2026-12-29.21': 'tela casas casas casas', '2026-12-29.18': 'tela captura tela', '2026-12-29.17': 'aoe', '2026-12-29.15': 'iniciais', '2026-12-29.14': 'aoe aoe aoe aoe',
  '2026-12-29.13': 'historico', '2026-12-29.12': 'economia economia', '2026-12-29.11': 'hunt', '2026-12-29.10': 'hunt', '2026-12-29.9': 'sem-conexao', '2026-12-29.8': 'bicicletas', '2026-12-29.7': 'bicicletas bicicletas', '2026-12-29.6': 'market', '2026-12-29.5': 'tela',
  '2026-12-29.4': 'tela ranking ranking bonus', '2026-12-29.3': 'tela vender tela tela', '2026-12-29.2': 'conta conta conta', '2026-12-29.1': 'nota nota tela desmaiar tela conta conta conta', '2026-12-28.3': 'conta conta', '2026-12-29.0': 'conta',
  '2026-12-28.1': '- combate ficha hunt', '2026-12-28.0': 'inicio hunt regioes tela evolucao mochila amistoso amistoso pokedex racas'
};
})(typeof window === 'undefined' ? globalThis : window);
