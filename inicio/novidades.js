/* NOVIDADES: uma lista só, usada na caixa que abre para os jogadores a cada atualização e na página inicial.
   Antes de CADA publicação: copie um bloco de atualização, cole no TOPO e troque tudo. Um item por mudança.
   id: nunca repetir (use a data e um número). É ele que faz a caixa abrir de novo para todo mundo.
   data: AAAA-MM-DD, o dia em que chega aos jogadores, no horário de Brasília. A caixa junta tudo do mesmo dia e as setas trocam de dia. icone: um dos desenhos de ICONES, no inicio.js. titulo e texto: palavras simples, do ponto de vista do jogador.
   raca: cenário do fundo (FIRE, WATER, GRASS, ELECTRIC...). pokemon: número na Pokedex.
   Só entra o que já funciona para os jogadores. Nada do site de teste nem de projetos futuros. */
window.ATUALIZACOES = [
  {id: '2026-12-31.vivo', data: '2026-12-31', itens: [
    {icone: 'raio', titulo: 'Duelo de Treinadores: agora você comanda a luta', texto: 'Uma aba nova no PvP. Leve 3 pokémons, escolha 3 golpes para cada um e enfrente outro jogador ao vivo. A cada rodada os dois escolhem em segredo: atacar, defender, guardar energia, trocar ou soltar o Z-Move. O menor nível vale para os dois lados, então ganha quem pensa melhor. Dá para treinar contra o computador antes.', raca: 'FIRE', pokemon: 6},
    {icone: 'alvo', titulo: 'Arena Tática: mova o time pelo tabuleiro', texto: 'Outra aba nova no PvP. Com 3 ou 4 pokémons e 2 ações por vez, você decide quem anda e quem ataca, e vê o dano exato antes do golpe. Vence quem derrubar o outro time ou dominar o centro. A luta também é nivelada pelo menor nível, e dá para treinar contra o computador ou desafiar um amigo.', raca: 'FIGHTING', pokemon: 68}
  ]},
  {id: '2026-12-31.loja', data: '2026-12-31', itens: [
    {icone: 'cofre', titulo: 'Loja de troca: use os seus Boss Points', texto: 'Cada vitória contra um boss dá 1 Boss Point, e agora eles têm uso. Abra Bosses e toque em Loja de troca para escolher: Fragmento de Mega Stone por 150, Fragmento de Mega Shiny Stone por 200, Fragmento de Z-Move por 200 ou Safari Ticket por 200. Os pontos que você já juntou valem, e os prêmios que caem na luta continuam iguais.', raca: 'PSYCHIC', pokemon: 150}
  ]},
  {id: '2026-12-31.venda', data: '2026-12-31', itens: [
    {icone: 'cofre', titulo: 'Vender muitos pokémons de uma vez', texto: 'Quem vendia mais de mil pokémons de uma só vez podia ficar sem salvar, e a venda era desfeita ao recarregar a página. Corrigimos: agora até um Depot cheio, com 5.000 pokémons, pode ser vendido de uma vez.', raca: 'NORMAL', pokemon: 52}
  ]},
  {id: '2026-12-31.mochila', data: '2026-12-31', itens: [
    {icone: 'raio', titulo: 'Mochila mais leve durante a hunt', texto: 'Abrir a Mochila na aba de pokémons fazia a caçada dar uma travada, principalmente para quem tem muitos pokémons ou muitos shinies. Agora ela abre bem mais rápido e a hunt continua fluida atrás. A lista de venda do Market também ficou mais leve. Nada mudou nos seus pokémons.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-31.safari', data: '2026-12-31', itens: [
    {icone: 'novo', titulo: 'O Safari abriu', texto: 'Use o Safari Ticket na Mochila, na aba Itens, e entre por 60 minutos em um mapa em que cada selvagem é de uma espécie sorteada, entre 991. Os tickets que você já guardou valem. Eles caem do boss de tickets de cada região.', raca: 'GRASS', pokemon: 128},
    {icone: 'alvo', titulo: 'Um lugar feito para capturar', texto: 'Lá dentro a chance de captura e a de shiny ficam 15% maiores, e o pokémon capturado nasce com o dobro do nível de captura da espécie, até o 200. Os selvagens vêm no nível 1 e não dão XP, ouro nem itens.', raca: 'BUG', pokemon: 123},
    {icone: 'cofre', titulo: 'O que saber antes de entrar', texto: 'O tempo não pausa. Se a conexão cair ou você recarregar a página, volta para o mesmo ponto enquanto houver tempo. Se você sair ou o time cair, o Safari acaba e o ticket não volta, mas ninguém perde XP e as capturas ficam com você. Leve bastante pokébola.', raca: 'GROUND', pokemon: 115}
  ]},
  {id: '2026-12-31.mistica', data: '2026-12-31', itens: [
    {icone: 'porta', titulo: 'A Arena Mística abriu', texto: 'O Mystic Ticket guardado na sua Mochila agora tem uso. Clique em Usar, no Centro Pokémon, e enfrente 1 de 111 lendários e míticos, sorteado na hora e no seu nível de treinador. Prepare a equipe com poções e revives: ele é muito forte.', raca: 'PSYCHIC', pokemon: 150},
    {icone: 'alvo', titulo: 'Uma única bola para capturar um lendário', texto: 'Se a sua equipe vencer, você tem 25 segundos para escolher a pokébola. A chance vai de 0,13% com a Poke Ball a 0,52% com a Ultra Ball. É bem difícil, e por isso quem consegue leva um pokémon raríssimo, no nível 100, direto para a Coleção. O ticket é gasto na entrada e não volta.', raca: 'DRAGON', pokemon: 384},
    {icone: 'lupa', titulo: 'Mystic Ticket mais fácil de conseguir', texto: 'A chance de um boss soltar o Mystic Ticket subiu 44% em todas as regiões. A Pokedex e a Wiki mostram quais bosses dão o Mystic Ticket, a chance em cada região e a chance de cada bola.', raca: 'WATER', pokemon: 249}
  ]},
  {id: '2026-12-31.wiki', data: '2026-12-31', itens: [
    {icone: 'livro', titulo: 'O PokeShow agora tem uma Wiki', texto: 'Abra Wiki no menu e encontre tudo sobre o jogo: captura, evolução, shiny, casas, bosses, PvP e muito mais, com as contas e as chances de cada coisa. Ela abre por cima da tela, e a sua hunt continua.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'lupa', titulo: 'Listas completas, com busca e filtro', texto: 'Todas as hunts com experiência, ouro e pedra, as evoluções, as Megas, os 27 bosses com os prêmios e todos os golpes. Escreva o nome de um pokémon ou de uma pedra e veja só o que interessa.', raca: 'GRASS', pokemon: 3},
    {icone: 'nota', titulo: 'Sempre com os números de hoje', texto: 'A Wiki lê os números das próprias regras do jogo. Quando algo mudar, ela muda junto, e cada página mostra o que já mudou naquele assunto.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-31.drops', data: '2026-12-31', itens: [
    {icone: 'trofeu', titulo: 'Veja o que o boss pode dar antes de desafiar', texto: 'Os prêmios tinham sumido da janela dos bosses e voltaram. E, ao clicar em Desafiar, a tela agora mostra todos os prêmios daquele boss e a chance de cada um, além do Boss Point e da experiência que você ganha em toda vitória. Assim dá para escolher bem onde usar o seu Boss Token.', raca: 'WATER', pokemon: 382}
  ]},
  {id: '2026-12-30.destrava', data: '2026-12-30', itens: [
    {icone: 'raio', titulo: 'A hunt não trava mais perto dos lagos', texto: 'Às vezes o selvagem mais próximo ficava cercado pelo próprio bando, e o seu pokémon parava sem achar caminho. Agora ele vai até quem consegue alcançar e a caçada continua. Se a sua hunt estava parada, ela volta sozinha ao atualizar.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-30.pvptoken', data: '2026-12-30', itens: [
    {icone: 'trofeu', titulo: 'Vença no PvP e ganhe Boss Tokens', texto: 'Cada vitória no PvP ranqueado dá 1 Boss Token, a entrada para desafiar um boss. Ele chega sozinho à sua Mochila em alguns minutos, com o jogo aberto, ou na próxima vez que você entrar. Dá para ganhar até 100 por dia. Amistosos e lutas que não valem pontos não dão prêmio.', raca: 'DRAGON', pokemon: 150}
  ]},
  {id: '2026-12-30.raros2', data: '2026-12-30', itens: [
    {icone: 'trofeu', titulo: 'Shinies e P5 do servidor inteiro', texto: 'Na Pokedex, as abas Shinies e Potência P5 agora mostram as capturas de todos os jogadores, e todas têm o botão Ver ficha. Quem saiu do ranking ou ainda não aceitou os textos novos aparece como “Um jogador”, sem o nick e sem a hora.', raca: 'FIRE', pokemon: 6}
  ]},
  {id: '2026-12-30.pvp150', data: '2026-12-30', itens: [
    {icone: 'alvo', titulo: 'A fila do PvP agora abre no nível 150', texto: 'O nível de treinador para procurar adversário passou de 10 para 150. Os pontos e as equipes de quem já lutou continuam guardados. O PvP amistoso com os amigos e o Treinamento seguem abertos como antes.', raca: 'FIGHTING', pokemon: 68}
  ]},
  {id: '2026-12-30.pvp', data: '2026-12-30', itens: [
    {icone: 'alvo', titulo: 'PvP contra outros jogadores', texto: 'Abra o PvP e use a aba Ranqueado. Escolha até 5 pokémons seus, coloque cada um em uma casa do tabuleiro e clique em Procurar adversário. A fila abre no nível 150 de treinador. Pode fechar a janela: a sua hunt continua enquanto a busca acontece.', raca: 'FIGHTING', pokemon: 68},
    {icone: 'trofeu', titulo: 'Suba de Bronze a Challenger', texto: 'Vencer dá pontos e perder tira alguns. As 5 primeiras lutas da semana mostram o seu rank, e a tabela recomeça todo sábado, às 23h59 de Brasília. Perder não tira XP, ouro nem pokémon.', raca: 'DRAGON', pokemon: 149},
    {icone: 'nota', titulo: 'Assista às suas lutas', texto: 'Cada luta pode ser vista de novo por 24 horas, com os golpes e o dano de cada pokémon. Guarde até 5 formações e veja qual delas vence mais.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'gente', titulo: 'Chame um amigo para lutar', texto: 'Na lista de amigos, abra a conversa e clique em PvP amistoso. Ele tem 5 minutos para aceitar. Não vale pontos, e quem ainda não montou uma equipe de PvP luta com a da hunt.', raca: 'FAIRY', pokemon: 36}
  ]},
  {id: '2026-12-30.celular', data: '2026-12-30', itens: [
    {icone: 'novo', titulo: 'Agora dá para jogar no celular', texto: 'Abra o PokeShow no navegador do celular e entre na mesma conta. A cena da hunt fica em cima, e embaixo você escolhe o que ver: Equipe, Auto, Sessão, Registro ou Chat. Funciona em pé e deitado. No computador, tudo continua como estava.', raca: 'ELECTRIC', pokemon: 25},
    {icone: 'alvo', titulo: 'Tudo com o dedo', texto: 'Mapa, Mochila, Market e Bosses ficam no pé da tela, e o resto está no botão Mais. Segure um card da equipe e arraste para mudar a ordem. Abra e feche dois dedos na cena para aproximar e afastar.', raca: 'GRASS', pokemon: 3},
    {icone: 'raio', titulo: 'Tela sempre acesa', texto: 'Quando a tela apaga ou você abre outro aplicativo, a hunt segue por até 5 minutos. Para caçar por mais tempo, abra Mais e ligue Tela sempre acesa. Para gastar menos bateria, use junto o modo Ultra econômico.', raca: 'STEEL', pokemon: 376}
  ]},
  {id: '2026-12-30.raros', data: '2026-12-30', itens: [
    {icone: 'trofeu', titulo: 'Todos os shinies do servidor, na Pokedex', texto: 'Abra a Pokedex e clique na aba Shinies. Ela mostra os shinies que os jogadores capturaram, com o dia, a hora, a hunt e quem capturou. Clique no nick para abrir o perfil, ou em Ver ficha para conhecer o pokémon.', raca: 'FIRE', pokemon: 6},
    {icone: 'nota', titulo: 'E todos os P5 também', texto: 'P5 é a potência máxima, e sai em média em 1 a cada 20.000 capturas. A aba Potência P5 mostra quem já conseguiu o seu.', raca: 'DRAGON', pokemon: 149},
    {icone: 'cofre', titulo: 'Você escolhe se o seu nick aparece', texto: 'Quem saiu do ranking aparece nessas listas só como “Um jogador”, sem a hora e sem a hunt. As capturas de antes de 30/12/2026 entram sem data, porque ela só passou a ser anotada nesse dia.', raca: 'STEEL', pokemon: 376}
  ]},
  {id: '2026-12-30.perfil', data: '2026-12-30', itens: [
    {icone: 'nick', titulo: 'Agora você tem um perfil', texto: 'Clique no seu avatar, no topo da tela. O perfil mostra o seu nível, o seu primeiro pokémon, a equipe da hunt, a Pokedex, as capturas, os derrotados, os shinys, os P5 e o ouro. Os outros jogadores podem ver o seu, e você pode ver o deles.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'novo', titulo: 'Crie o seu avatar', texto: 'São 20 trajes, com cor da pele, do cabelo e da roupa à sua escolha, tudo de graça. O avatar aparece no perfil e no ranking, e também é ele quem anda na sua hunt. Mude quando quiser.', raca: 'FAIRY', pokemon: 35},
    {icone: 'trofeu', titulo: 'Vitrine e frase', texto: 'Escolha até 6 pokémons para exibir no seu perfil e escreva uma frase para quem passar por lá. Se quiser guardar segredo, dá para esconder os seus shinys e P5.', raca: 'FIRE', pokemon: 6},
    {icone: 'lupa', titulo: 'Clique em um nick para abrir o perfil', texto: 'No Ranking e na ficha de um shiny, o nick do jogador leva ao perfil dele. Clique em qualquer pokémon do perfil para ver a ficha. Quem escolheu não aparecer no ranking continua sem perfil para os outros.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-30.chat1', data: '2026-12-30', itens: [
    {icone: 'gente', titulo: 'O chat global chegou', texto: 'Converse com todos os jogadores sem sair da caçada. O chat fica embaixo das automações, à direita do mapa, e um clique no título abre ou recolhe. Para escrever, chegue ao nível 10 de treinador. Dá para mandar uma mensagem a cada 30 segundos.', raca: 'PSYCHIC', pokemon: 196},
    {icone: 'nick', titulo: 'Clique no nick de alguém', texto: 'Você pode ver o perfil, responder, denunciar ou bloquear. Escreva @ e o nick para chamar uma pessoa: a mensagem aparece destacada para ela.', raca: 'FAIRY', pokemon: 700},
    {icone: 'cofre', titulo: 'Um lugar tranquilo para conversar', texto: 'Links e ofensas pesadas não passam, e a equipe analisa as denúncias. A conversa recomeça do zero a cada 6 horas (à meia-noite, às 6h, ao meio-dia e às 18h, no horário de Brasília), e você pode apagar as suas quando quiser. Não escreva dados pessoais nem senhas no chat.', raca: 'STEEL', pokemon: 376}
  ]},
  {id: '2026-12-30.amigos', data: '2026-12-30', itens: [
    {icone: 'novo', titulo: 'Lista de amigos', texto: 'Abra Amigos no menu, procure um jogador pelo nick e envie um pedido, com um recado se quiser. Quando ele aceitar, vocês veem quando o outro está online e há quanto tempo jogou. Cabem 300 amigos, e a lista abre no nível 10 de treinador.', raca: 'FAIRY', pokemon: 36},
    {icone: 'nota', titulo: 'Converse com os seus amigos', texto: 'Clique em um amigo para trocar mensagens enquanto a hunt continua. As conversas ficam guardadas por 7 dias, e os dois tracinhos azuis mostram que a mensagem foi lida.', raca: 'ELECTRIC', pokemon: 25},
    {icone: 'cofre', titulo: 'Você escolhe quem fala com você', texto: 'Só quem você aceitou vê se você está online e pode escrever para você. Dá para recusar pedidos, remover amigos, bloquear jogadores e denunciar uma mensagem. Ninguém é avisado quando você bloqueia ou remove.', raca: 'STEEL', pokemon: 376}
  ]},
  {id: '2026-12-30.textos3', data: '2026-12-30', itens: [
    {icone: 'cofre', titulo: 'Privacidade atualizada, um aceite só', texto: 'Os textos agora explicam o perfil, os amigos, o chat e as listas de shinies e P5 da Pokedex, com o que cada um guarda e por quanto tempo. Também há regras simples de respeito nas conversas. Você aceita uma vez só. O seu e-mail e a sua senha nunca aparecem para outros jogadores.', raca: 'STEEL', pokemon: 376}
  ]},
  {id: '2026-12-30.aoe5', data: '2026-12-30', itens: [
    {icone: 'alvo', titulo: 'O golpe em área só puxa quem ele acerta', texto: 'Com o AoE ou o AoE2, só os selvagens atingidos pelo golpe correm até o seu pokémon. O alcance do AoE agora é o círculo que você vê na tela, e quem está fora dele não é mais puxado. Em troca, os selvagens aparecem em grupos maiores para quem usa golpe em área, e assim cada golpe continua pegando vários de uma vez.', raca: 'FIGHTING', pokemon: 66}
  ]},
  {id: '2026-12-30.boss4', data: '2026-12-30', itens: [
    {icone: 'trofeu', titulo: 'Os bosses chegaram', texto: 'São 27 lendários, três em cada região, de Kanto a Paldea. Abra o botão Bosses, no topo da hunt, e desafie um deles em uma arena só sua. Kanto abre no nível 300 do treinador.', raca: 'WATER', pokemon: 382},
    {icone: 'novo', titulo: 'Boss Token: a sua entrada', texto: 'Cada luta gasta 1 Boss Token. Ele cai em qualquer hunt: em média, 1 a cada 10.000 selvagens derrotados. Na Outland a chance dobra, 1 a cada 5.000. Se o boss vencer, o token não volta, mas ninguém perde XP.', raca: 'GROUND', pokemon: 383},
    {icone: 'cofre', titulo: 'Escolha o boss pelo prêmio', texto: 'Em cada região, um boss dá fragmentos de Mega Stone comum e shiny, outro dá fragmentos de Z-Move e de AoE, e outro dá tickets do Safari e da Arena Mística. O prêmio de cada um é sempre o mesmo, e a chance aparece na janela. Quanto mais avançada a região, maior ela é. Os tickets ficam guardados na Mochila até essas áreas chegarem.', raca: 'ELECTRIC', pokemon: 145},
    {icone: 'alvo', titulo: 'Leve pelo menos 5 pokémons no nível do boss', texto: 'Com menos que isso, o boss bate ainda mais forte. Eles são difíceis: para vencer com folga, leve uma equipe acima do nível dele. A janela mostra quanto, quem da sua equipe já chegou ao nível e contra quais tipos o boss é fraco.', raca: 'FIRE', pokemon: 146},
    {icone: 'nota', titulo: 'Shiny também megaevolui, e a Casa Lendária existe', texto: 'Junte 5 Fragmentos de Mega Shiny Stone e monte a pedra do seu shiny. E cada vitória contra um boss tem 0,005% de chance de dar a Casa Lendária.', raca: 'DRAGON', pokemon: 3384},
    {icone: 'lupa', titulo: 'Diagnóstico no fim de cada luta', texto: 'Quando a luta acaba, um quadro mostra o que caiu e o que não caiu, a experiência do treinador e do pokémon, o dano que você causou e levou e quanto tempo durou. Dá para rever a última luta na janela dos bosses.', raca: 'STEEL', pokemon: 376},
    {icone: 'passo', titulo: 'VIP luta em sequência', texto: 'Com o VIP, ligue a repetição e uma luta começa depois da outra, com a equipe curada, até os seus tokens acabarem. Um quadro no canto soma o que você ganhou, e no fim aparece o resumo completo.', raca: 'PSYCHIC', pokemon: 150}
  ]},
  {id: '2026-12-30.mh3', data: '2026-12-30', itens: [
    {icone: 'alvo', titulo: 'Melhor Hunt mais certeira', texto: 'A lista podia mostrar só hunts bem abaixo do nível do seu pokémon, como a de Caterpie. Agora ela procura até completar as 10 melhores. E, se as poções não derem para muito tempo, ela confere quais hunts ele aguenta sem poção e mostra as melhores entre elas. Com mais poções na mochila, a lista ainda melhora.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-30.aba', data: '2026-12-30', itens: [
    {icone: 'cofre', titulo: 'Hunt mais firme com a aba escondida', texto: 'Quando você deixava o jogo em outra aba, uma captura podia fazer a hunt voltar alguns instantes ou parar numa tela de aviso depois de uma atualização. Corrigimos isso: ela segue caçando enquanto você faz outras coisas. O seu progresso continua guardado.', raca: 'STEEL', pokemon: 376}
  ]},
  {id: '2026-12-30.mh2', data: '2026-12-30', itens: [
    {icone: 'alvo', titulo: 'Melhor Hunt mais rápida', texto: 'Com ela ligada, o jogo agora leva você para a primeira da lista em poucos segundos, em XP, ouro ou abates. Antes, a troca podia demorar bastante em hunts com muitos selvagens por perto, e a conta do XP levava mais tempo.', raca: 'ELECTRIC', pokemon: 466},
    {icone: 'aviso', titulo: 'Você sempre sabe se ela está ligada', texto: 'Quando você clica em Caçar na lista, a janela continua aberta e avisa se a Melhor Hunt segue ligada ou se foi desligada porque você escolheu outra hunt.', raca: 'GRASS', pokemon: 3}
  ]},
  {id: '2026-12-30.12', data: '2026-12-30', itens: [
    {icone: 'lupa', titulo: 'Veja a ficha sem trocar de pokémon', texto: 'Cada card da equipe, ao lado do mapa, ganhou um botão com uma interrogação. Clique nele para abrir a ficha daquele pokémon, e quem está lutando continua em campo. Clicar no resto do card ainda coloca o pokémon para lutar.', raca: 'PSYCHIC', pokemon: 65}
  ]},
  {id: '2026-12-30.11', data: '2026-12-30', itens: [
    {icone: 'trofeu', titulo: 'Alguém capturou um shiny? Todo mundo fica sabendo', texto: 'Um alerta aparece no canto da tela com o card do pokémon e o nick de quem capturou. A sua hunt continua rodando, e ele some sozinho. Se não quiser receber, desligue em Alerta de shiny, nas Automações.', raca: 'FIRE', pokemon: 6},
    {icone: 'lupa', titulo: 'Veja a ficha do shiny e o perfil do jogador', texto: 'No alerta, clique em Ver ficha para conhecer o shiny: nota, IV, atributos e onde foi capturado. Em Ver perfil aparecem o nível do treinador, a posição no ranking, a equipe da hunt e os shinys dele. Quem escolheu não aparecer no ranking também fica sem nome no alerta.', raca: 'PSYCHIC', pokemon: 150},
    {icone: 'novo', titulo: 'Shiny no nome, em todo lugar', texto: 'Todo pokémon shiny agora leva ✨ Shiny na frente do nome, como em ✨ Shiny Charizard. Vale para a hunt, a Mochila, o Market, o ranking e o PvP.', raca: 'ELECTRIC', pokemon: 466}
  ]},
  {id: '2026-12-30.10', data: '2026-12-30', itens: [
    {icone: 'alvo', titulo: 'Melhor Hunt: o jogo escolhe onde caçar', texto: 'Quem é VIP ganhou uma automação nova. Ela mede as hunts que você já abriu e mostra as 10 que mais rendem para o pokémon em campo. Você escolhe o que quer mais: XP, ouro ou abates.', raca: 'ELECTRIC', pokemon: 466},
    {icone: 'passo', titulo: 'Ela troca de hunt sozinha', texto: 'Ligue a Melhor Hunt em Automações e ela leva você para a primeira da lista. Se outra passar a render pelo menos 10% a mais, ela troca sozinha, sempre fora da luta e sem perda de XP. Se você escolher uma hunt no Mapa, ela se desliga e respeita a sua escolha.', raca: 'GRASS', pokemon: 3},
    {icone: 'vida', titulo: 'Sem mandar o seu pokémon para o perigo', texto: 'Hunts em que ele cairia, ou em que as suas poções acabariam logo, ficam fora da lista. Se o VIP vencer, ela para e a sua escolha fica guardada para quando ele voltar.', raca: 'WATER', pokemon: 131}
  ]},
  {id: '2026-12-30.8', data: '2026-12-30', itens: [
    {icone: 'passo', titulo: 'Arraste a equipe para mudar a ordem', texto: 'Segure um card da equipe, no painel ao lado do mapa ou na Mochila, e solte onde quiser. O 1º é o principal, e quando alguém desmaia entra o primeiro da ordem que estiver de pé. Dá para mudar a cada 10 segundos. Quem está lutando continua lutando: para trocar, clique no card de outro pokémon.', raca: 'FIGHTING', pokemon: 68},
    {icone: 'cofre', titulo: 'Jogue com menos pokémons', texto: 'Agora você fecha as vagas da equipe que não quer usar. Clique em uma vaga livre para fechar e clique de novo para abrir. Com a vaga fechada, as próximas capturas vão direto para o Depot. Se a equipe estiver cheia, toque em Jogar com menos pokémons e escolha quem sai.', raca: 'NORMAL', pokemon: 143}
  ]},
  {id: '2026-12-30.7', data: '2026-12-30', itens: [
    {icone: 'nick', titulo: 'Nick colorido é da equipe', texto: 'No ranking, só a conta da equipe do PokeShow pode ter o nick colorido. E ninguém mais consegue criar uma conta nova com nick parecido com o dela, então fica fácil saber quem é quem. O seu nick continua como está.', raca: 'PSYCHIC', pokemon: 150},
    {icone: 'raio', titulo: 'Fim dos bônus mais certinho', texto: 'Quando a equipe encerra um bônus do servidor antes da hora, o contador na hunt mostra os últimos segundos e o bônus acaba ali. A sua caçada segue normal, sem parar.', raca: 'ELECTRIC', pokemon: 101}
  ]},
  {id: '2026-12-30.6', data: '2026-12-30', itens: [
    {icone: 'nota', titulo: 'Digite quanto você quer comprar', texto: 'No Market, cada pokébola, poção, revive, pedra e disco agora tem um campo de quantidade. Digite o número que quiser, ou use os atalhos, e o botão já mostra quanto vai custar.', raca: 'NORMAL', pokemon: 143},
    {icone: 'novo', titulo: 'Venda pokébolas, poções e revives', texto: 'Sobrou item na Mochila? Abra o Market, na aba Vender, e troque por ouro. Você recebe metade do preço de compra.', raca: 'ELECTRIC', pokemon: 52},
    {icone: 'cofre', titulo: 'Toda venda pede a sua confirmação', texto: 'Antes de vender qualquer coisa, uma janela mostra o que vai embora e quanto ouro você recebe. Se houver um shiny, um lendário ou outro pokémon especial, ele aparece em destaque e o botão de vender espera 2 segundos, para você conferir com calma.', raca: 'PSYCHIC', pokemon: 150}
  ]},
  {id: '2026-12-30.sem-conexao', data: '2026-12-30', itens: [
    {icone: 'salvo', titulo: 'Caiu a internet? A hunt continua', texto: 'Se a luz acabar, a internet cair ou você fechar o jogo, a sua hunt segue por mais 5 minutos. O pokémon continua ganhando XP, ouro e capturas, usando as suas pokébolas, poções e revives como sempre. Quando você voltar, um quadro mostra tudo o que ele conseguiu.', raca: 'WATER', pokemon: 131}
  ]},
  {id: '2026-12-30.calc', data: '2026-12-30', itens: [
    {icone: 'nota', titulo: 'Chegou a Calculadora Pokémon', texto: 'Ela fica no menu do topo. Escolha a espécie, o IV, a qualidade, a potência e se é shiny, e veja a nota na hora. Ela mostra de onde vem cada ponto, qual atributo pesa mais e a nota que ele teria na evolução final e na Mega.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'alvo', titulo: 'Compare dois pokémons', texto: 'Na aba Comparar Pokémons, monte os dois lados e veja quem vence em 300 duelos simulados, com o melhor golpe de cada um. Os botões Calcular e Comparar, na ficha dos seus pokémons, já abrem com os números dele.', raca: 'FIGHTING', pokemon: 68}
  ]},
  {id: '2026-12-30.5', data: '2026-12-30', itens: [
    {icone: 'novo', titulo: 'Seu shiny tem aura na hunt', texto: 'O shiny que está em campo agora anda pelo mapa com uma aura dourada em volta dele e estrelas que sobem. No Centro Pokémon, todos os shinys da equipe brilham. No modo Econômico a aura fica parada, para não pesar no computador.', raca: 'FIRE', pokemon: 6}
  ]},
  {id: '2026-12-30.4', data: '2026-12-30', itens: [
    {icone: 'janela', titulo: 'Cards da equipe mais limpos', texto: 'Os selos de AoE e Z-move agora ficam embaixo da figura do pokémon. O nome, os selos e a vida aparecem inteiros, mesmo em quem tem tudo ao mesmo tempo.', raca: 'FIRE', pokemon: 6}
  ]},
  {id: '2026-12-30.3', data: '2026-12-30', itens: [
    {icone: 'lupa', titulo: 'Cada pokémon agora tem um código só dele', texto: 'Todo pokémon ganha um código único assim que é capturado. Abra a ficha para ver o dele. Na aba Status e refino, a parte Identidade conta quando e em qual hunt ele foi capturado e quando evoluiu. Os que você já tinha também ganharam código, só que sem o local da captura, que antes não era anotado.', raca: 'PSYCHIC', pokemon: 137}
  ]},
  {id: '2026-12-30.2', data: '2026-12-30', itens: [
    {icone: 'raio', titulo: 'Os golpes do seu pokémon na ficha', texto: 'A ficha ganhou a aba Golpes. Ela mostra cada golpe dele, com a raça, o poder, se é físico ou especial, o tempo de recarga e o nível em que libera. O AoE e o Z-move agora também ficam nessa aba.', raca: 'ELECTRIC', pokemon: 135}
  ]},
  {id: '2026-12-30.1', data: '2026-12-30', itens: [
    {icone: 'novo', titulo: 'Seu shiny agora brilha de verdade', texto: 'Todo shiny ganhou uma estrela dourada ao lado do nome e um card com borda colorida e brilho. Você reconhece na hora, na equipe, na Mochila, no Market e na ficha.', raca: 'ELECTRIC', pokemon: 466},
    {icone: 'trofeu', titulo: 'Capturou um shiny? Você vai saber', texto: 'Uma animação toma a tela, com o nome dele, a nota e onde ele foi guardado. Ela some sozinha e a sua hunt continua. Depois, um aviso no canto do mapa espera você clicar para abrir a ficha. Nos modos econômicos, aparece uma versão mais leve.', raca: 'PSYCHIC', pokemon: 150},
    {icone: 'raio', titulo: 'Som de shiny', texto: 'Um som especial toca quando você captura um shiny, mesmo com o jogo em outra aba. Em Automações dá para ligar, desligar e ver um exemplo. O navegador só libera o som depois do seu primeiro clique na página.', raca: 'FAIRY', pokemon: 36}
  ]},
  {id: '2026-12-29.31', data: '2026-12-30', itens: [
    {icone: 'raio', titulo: 'Chegou a megaevolução', texto: 'As 95 formas Mega estão liberadas. O seu pokémon ganha outro visual e outros atributos, e alguns até mudam de raça. Ele mantém o nível, o IV, a qualidade, a potência e o refino, e a nota dele sempre sobe, se já não for 10.', raca: 'FIRE', pokemon: 3006},
    {icone: 'lupa', titulo: 'Fragmentos de Mega Stone na Outland', texto: 'Cada derrota na Outland tem 0,0012% de chance de soltar um Fragmento de Mega Stone, a mesma do Fragmento de Disco AoE. Junte 5, abra a Mochila, em Itens, e escolha a Mega Stone que você quiser. Não tem sorteio.', raca: 'PSYCHIC', pokemon: 3150},
    {icone: 'nota', titulo: 'E os shinys?', texto: 'Pokémon shiny usa outra pedra, a Shiny Mega Stone, que virá só dos bosses. Como os bosses ainda não existem no jogo, por enquanto só os pokémons comuns megaevoluem.', raca: 'GHOST', pokemon: 3094},
    {icone: 'passo', titulo: 'Como megaevoluir', texto: 'Com a pedra pronta, abra a ficha do pokémon, na aba Evoluções, e toque em Megaevoluir. Ele vai para a Coleção, para não ser vendido sem querer. Mudou de ideia? Dá para voltar à forma normal por 1 bilhão de ouro, mas a pedra gasta não volta.', raca: 'DRAGON', pokemon: 3445}
  ]},
  {id: '2026-12-29.30', data: '2026-12-30', itens: [
    {icone: 'lupa', titulo: 'As Megas apareceram na ficha', texto: 'A aba Evoluções da ficha agora mostra também a forma Mega de quem tem uma. Toque nela e veja como ficariam os atributos, a vida e a nota do seu pokémon.', raca: 'GHOST', pokemon: 94}
  ]},
  {id: '2026-12-29.29', data: '2026-12-29', itens: [
    {icone: 'nota', titulo: 'Ficha do pokémon mais completa', texto: 'Abra a ficha de um pokémon seu e veja, na aba Status e refino, quanto ele tem agora em cada atributo, com o IV ao lado. Dá para trocar entre Hunt e PvP. Logo abaixo ficam a base da espécie, o seu refino e o peso de cada atributo na nota. Números e barras usam a cor da nota dele.', raca: 'ELECTRIC', pokemon: 466},
    {icone: 'lupa', titulo: 'Veja como ele fica quando evoluir', texto: 'A aba Evoluções mostra a linha inteira do seu pokémon. Toque em uma evolução e compare os atributos, a vida e a nota de agora com os de depois, já com o IV, a qualidade, a potência e o refino dele.', raca: 'FIRE', pokemon: 6}
  ]},
  {id: '2026-12-29.28', data: '2026-12-29', itens: [
    {icone: 'novo', titulo: 'Todas as novidades, dia a dia', texto: 'Esta janela agora guarda a história inteira do PokeShow. Use as setas ao lado da data, ou as do teclado, para voltar aos dias anteriores e ver o que chegou em cada um. Para reabrir quando quiser, clique em Novidades, no menu do topo.', raca: 'PSYCHIC', pokemon: 196}
  ]},
  {id: '2026-12-29.27', data: '2026-12-29', itens: [
    {icone: 'carrinho', titulo: 'Pedras de refino à venda no Market', texto: 'Faltou pedra para refinar ou evoluir? Agora todas estão no Market, na aba Pedras, por 50 mil de ouro cada uma. Compre 1, 100, 500 ou o máximo que o seu ouro permitir. Elas vão direto para a Mochila, junto com as que você já tem, e as pedras continuam caindo nas hunts como antes.', raca: 'FIRE', pokemon: 5}
  ]},
  {id: '2026-12-29.26', data: '2026-12-29', itens: [
    {icone: 'nota', titulo: 'Aviso quando você ganhar gold da equipe', texto: 'Se a equipe do PokeShow enviar gold para você, um aviso aparece na tela com o valor e fica ali até você clicar em OK. A sua hunt continua rodando atrás dele. Se você estiver fora do jogo, o gold espera e chega quando você entrar.', raca: 'NORMAL', pokemon: 52}
  ]},
  {id: '2026-12-29.25', data: '2026-12-29', itens: [
    {icone: 'porta', titulo: 'Saia da hunt quando quiser', texto: 'Agora dá para ir ao Centro Pokémon mesmo no meio de uma batalha. Nesse caso você perde 3,5% do XP do nível atual do treinador e 1% do XP do nível atual do pokémon em campo. Um aviso mostra a perda e pergunta antes, e ninguém perde um nível por isso. Fora da batalha, sair continua de graça.', raca: 'PSYCHIC', pokemon: 63}
  ]},
  {id: '2026-12-29.24', data: '2026-12-29', itens: [
    {icone: 'lupa', titulo: 'O mapa avisa quando a raça não combina', texto: 'Algumas raças não causam dano em outras, como Elétrico contra Terra. Agora, ao escolher uma hunt, um aviso mostra quando isso acontece com o seu pokémon e quais raças usar no lugar.', raca: 'GROUND', pokemon: 104},
    {icone: 'nota', titulo: 'De quem são os valores por hora', texto: 'XP, ouro e derrotados por hora são uma estimativa para o seu pokémon principal, e agora isso está escrito ao lado deles. Trocou o principal? Os valores mudam junto.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-29.23', data: '2026-12-29', itens: [
    {icone: 'alvo', titulo: 'AoE mais perto do seu pokémon', texto: 'O golpe do AoE ficou mais concentrado: agora pega até 4 casas em volta, e o desenho encolheu junto. Para compensar, os selvagens em volta vêm de um pouco mais longe e correm mais rápido até ele, então as derrotas por hora continuam altas.', raca: 'FIGHTING', pokemon: 67},
    {icone: 'raio', titulo: 'Chegou o Z-move', texto: 'Um golpe a mais, o mais forte de todos: sai mais ou menos uma vez por minuto, acerta o alvo e quem estiver colado nele, e cada raça tem a sua cena na hunt. Quem tem o AoE também pode ter o Z-move.', raca: 'ELECTRIC', pokemon: 25},
    {icone: 'trofeu', titulo: 'De graça para o seu inicial', texto: 'Quando o seu primeiro pokémon derrotar 80 mil selvagens, ele libera o Z-move da raça dele, com metade da força, sem gastar nada. O que ele já derrotou está contado, e a Jornada do inicial, na ficha dele, mostra quanto falta.', raca: 'FIRE', pokemon: 6},
    {icone: 'carrinho', titulo: 'Disco Z-move no Market', texto: 'O disco dá o Z-move com a força inteira a qualquer pokémon, até ao seu inicial. Custa 20 milhões de ouro na aba AoE/Z-move. Você escolhe quem aprende e, se ele tiver duas raças, qual será a do golpe. É para sempre.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'passo', titulo: 'Você decide como o Z-move bate', texto: 'Na ficha de quem está na equipe, escolha se o Z-move usa o ATK ou o SP.ATK, com o maior já marcado. Se ele tiver duas raças, escolha também a do golpe. Vale para o Z-move do inicial e para o do disco. Depois de trocar, espere 5 minutos para mudar de novo.', raca: 'FIGHTING', pokemon: 68}
  ]},
  {id: '2026-12-29.22', data: '2026-12-29', itens: [
    {icone: 'trofeu', titulo: 'Chegou o VIP, comprado com ouro do jogo', texto: 'Com o VIP, o seu treinador e os seus pokémons ganham 50% a mais de XP em cada derrota, e você usa 5 casas ao mesmo tempo, no lugar de 4. Escolha no Market, na aba VIP: 30 dias por 1 milhão de ouro, 60 dias por 1 milhão e 800 mil ou 90 dias por 2 milhões e 500 mil.', raca: 'ELECTRIC', pokemon: 26},
    {icone: 'nota', titulo: 'Renovou antes de acabar? Os dias somam', texto: 'Se você comprar outro pacote com o VIP valendo, os dias novos entram depois dos que faltam.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'trofeu', titulo: 'Um selo de metal para quem é VIP', texto: 'O selo VIP aparece ao lado do seu nível, junto dos bônus da hunt, com o tempo que falta, e ao lado do seu nick no ranking. Os outros jogadores veem só o selo, nunca até quando ele vale.', raca: 'STEEL', pokemon: 81},
    {icone: 'raio', titulo: 'Os bônus de XP se multiplicam', texto: 'VIP e bônus do servidor juntos rendem mais do que a soma dos dois: +50% com +100% dá +200%. Clique nos indicadores de bônus, no canto do mapa, para ver o que está valendo, quanto tempo falta e a conta explicada.', raca: 'ELECTRIC', pokemon: 135}
  ]},
  {id: '2026-12-29.21', data: '2026-12-29', itens: [
    {icone: 'janela', titulo: 'A sua equipe, de cara nova', texto: 'No painel da equipe, cada pokémon ganhou o cenário animado da raça dele, e os cards ficaram mais compactos. No alto aparecem as casas em uso: a acesa está dando XP, e a que tem um sinal de mais espera um morador. Clique em qualquer uma para abrir as suas casas.', raca: 'FIRE', pokemon: 6},
    {icone: 'casa', titulo: 'Casas: seus pokémons sobem de nível sem lutar', texto: 'O pokémon que mora em uma casa ganha parte do XP de cada selvagem que você derrota: 25% na Comum, 40% na Incomum e 75% na Rara. É XP a mais, e quem está lutando continua com 100% do dele. Compre no Market, na aba Casas, por 3, 10 ou 50 milhões de ouro.', raca: 'NORMAL', pokemon: 133},
    {icone: 'janela', titulo: 'Quatro casas ao mesmo tempo', texto: 'O botão Casas, no topo da hunt, mostra as suas casas e quem mora em cada uma. Pode ser alguém da equipe ou da Coleção, e dá para trocar quando quiser. Cinco casas iguais podem ser juntadas em uma melhor.', raca: 'GRASS', pokemon: 1},
    {icone: 'trofeu', titulo: 'Casa Mítica: 100% do XP', texto: 'Quem mora nela ganha o XP inteiro de cada derrota. Não está à venda: cada derrota nas hunts acima do nível 100 tem 0,005% de chance de soltar uma, a mesma da Bicicleta Lendária. É uma por conta. A Casa Lendária, com 2 moradores, vai cair só de boss, e os bosses ainda não chegaram.', raca: 'ELECTRIC', pokemon: 145}
  ]},
  {id: '2026-12-29.18', data: '2026-12-29', itens: [
    {icone: 'carrinho', titulo: 'Seus itens sempre à vista', texto: 'As suas pokébolas, poções e revives agora aparecem no topo da hunt, ao lado do ouro, e o número muda na hora. A pokébola em uso tem borda dourada. Clique em qualquer um deles para comprar mais no Market.', raca: 'WATER', pokemon: 7},
    {icone: 'alvo', titulo: 'Capturar agora é tudo automático', texto: 'Não é mais preciso clicar em cada pokémon derrotado, e o quadro Caídos saiu da tela. Ligue a Pokébola em Automações e o jogo captura por você. Quer parar no primeiro? Ligue também Parar ao capturar.', raca: 'GRASS', pokemon: 2},
    {icone: 'sol', titulo: 'Indicadores menores e mais coloridos', texto: 'No canto do mapa, a hora, a bicicleta, o VIP e os bônus do servidor ficaram pequenos e brilhantes, cada um com a sua cor. Agora nenhum cobre o outro, e sobra mais mapa para ver a luta.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-29.17', data: '2026-12-29', itens: [
    {icone: 'alvo', titulo: 'Golpes em área derrotam ainda mais', texto: 'O AoE e o AoE2 agora atraem os selvagens em volta: eles correm até o seu pokémon, e cada golpe pega mais deles de uma vez. O resultado são mais derrotas por hora. E ele só recebe dano de um por vez: aquele com quem está lutando.', raca: 'FIGHTING', pokemon: 66}
  ]},
  {id: '2026-12-29.15', data: '2026-12-29', itens: [
    {icone: 'trofeu', titulo: 'Jornada do inicial', texto: 'A ficha do seu primeiro pokémon ganhou um painel com o total de selvagens que ele derrotou, uma barra que enche a cada vitória e quanto falta para o AoE2. Quando ele conseguir, a medalha acende. Tudo o que ele já derrotou está contado.', raca: 'FIRE', pokemon: 4}
  ]},
  {id: '2026-12-29.14', data: '2026-12-29', itens: [
    {icone: 'alvo', titulo: 'Chegou o AoE: golpes que acertam o bando', texto: 'Com um Disco AoE, todo golpe do seu pokémon acerta todos os selvagens até 5 casas em volta dele. O disco custa 50 milhões de ouro no Market, na aba AoE/Z-move. Abra a Mochila, escolha quem vai recebê-lo, e é para sempre.', raca: 'FIRE', pokemon: 6},
    {icone: 'lupa', titulo: 'Fragmentos de disco na Outland', texto: 'Prefere caçar a comprar? Cada derrota na Outland tem 0,0012% de chance de soltar um Fragmento de Disco AoE. Junte 10 e monte o seu disco na Mochila.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'trofeu', titulo: 'AoE2: um presente para o seu inicial', texto: 'Quando o seu primeiro pokémon derrotar 100 mil selvagens, os golpes dele passam a acertar também mais 1, colado no alvo, menos na Outland. Tudo o que ele já derrotou conta: veja quanto falta na ficha dele.', raca: 'GRASS', pokemon: 1},
    {icone: 'novo', titulo: 'Magias novas, e shinys explosivos', texto: 'Cada raça ganhou a sua onda de energia: labaredas, cristais, raios, rachaduras no chão. Os shinys atacam com anéis de arco-íris, chuva de estrelas e uma explosão dourada.', raca: 'DRAGON', pokemon: 149}
  ]},
  {id: '2026-12-29.13', data: '2026-12-29', itens: [
    {icone: 'salvo', titulo: 'Você fica sabendo de toda atualização', texto: 'O aviso de versão nova agora aparece em qualquer atualização, grande ou pequena, poucos minutos depois de ela sair. A sua caçada continua rodando atrás dele, guardada como sempre, e você atualiza quando quiser.', raca: 'WATER', pokemon: 143}
  ]},
  {id: '2026-12-29.12', data: '2026-12-29', itens: [
    {icone: 'raio', titulo: 'Modo Econômico: o jogo mais leve', texto: 'Se o jogo trava ou o notebook esquenta, clique em Economia, ao lado do Market. O mapa, a luta e os números de dano continuam na tela, com menos animações, e o computador trabalha bem menos.', raca: 'ELECTRIC', pokemon: 25},
    {icone: 'janela', titulo: 'Modo Ultra econômico: só os números', texto: 'Para deixar caçando enquanto você faz outra coisa. A cena dá lugar a um painel com XP, ouro, capturas e a sua equipe, e o jogo quase não pesa. A caçada e os ganhos são iguais em todos os modos, e dá para voltar quando quiser.', raca: 'NORMAL', pokemon: 143}
  ]},
  {id: '2026-12-29.11', data: '2026-12-29', itens: [
    {icone: 'raio', titulo: 'A pé, 25% mais rápido', texto: 'Com mapas maiores, o seu pokémon e o seu treinador agora andam mais rápido mesmo sem bicicleta. As bicicletas aceleram junto e continuam com a mesma vantagem.', raca: 'ELECTRIC', pokemon: 135}
  ]},
  {id: '2026-12-29.10', data: '2026-12-29', itens: [
    {icone: 'lupa', titulo: 'Mapas com mais que o dobro do tamanho', texto: 'Todas as hunts ficaram bem maiores, com mais lagos e mais cenário para explorar. Há também mais bandos de selvagens, para o seu ritmo de caçada continuar o mesmo. Se você estava caçando, a sua equipe continua no centro do mapa novo, com tudo o que já ganhou.', raca: 'GRASS', pokemon: 3}
  ]},
  {id: '2026-12-29.9', data: '2026-12-29', itens: [
    {icone: 'salvo', titulo: 'A hunt não para mais nas atualizações', texto: 'Quando sair uma versão nova, o aviso aparece e a sua caçada continua rodando atrás dele, guardada como sempre. Atualize quando quiser: a hunt segue de onde estava. Se você estiver longe, o jogo se atualiza sozinho mais tarde.', raca: 'WATER', pokemon: 143}
  ]},
  {id: '2026-12-29.8', data: '2026-12-29', itens: [
    {icone: 'bicicleta', titulo: 'Bicicletas mais rápidas', texto: 'De bicicleta, o seu pokémon agora vai direto até o próximo selvagem, sem parar no caminho. Cada raridade anda mais rápido que a anterior: corrigimos as que estavam mais lentas do que deviam. Riscos de vento e um selo no mapa mostram a bicicleta em uso.', raca: 'FLYING', pokemon: 18}
  ]},
  {id: '2026-12-29.7', data: '2026-12-29', itens: [
    {icone: 'bicicleta', titulo: 'Chegaram as bicicletas', texto: 'Com uma bicicleta, o seu pokémon e o seu treinador andam bem mais rápido na hunt. No Market há quatro para comprar com ouro: Comum (300 mil), Incomum (1 milhão), Rara (5 milhões) e Mítica (25 milhões).', raca: 'FLYING', pokemon: 18},
    {icone: 'trofeu', titulo: 'Bicicleta Lendária: só caçando', texto: 'A mais rápida do jogo não está à venda. Ela pode cair em todas as hunts acima do nível 100, com 0,005% de chance a cada pokémon derrotado, ou 1 a cada 20 mil em média.', raca: 'DRAGON', pokemon: 149}
  ]},
  {id: '2026-12-29.6', data: '2026-12-29', itens: [
    {icone: 'carrinho', titulo: 'Confirme antes de comprar', texto: 'O Market agora mostra quantas unidades você já tem, quanto ouro a compra gasta e com quanto você fica. Nada é comprado sem você confirmar.', raca: 'NORMAL', pokemon: 52}
  ]},
  {id: '2026-12-29.5', data: '2026-12-29', itens: [
    {icone: 'raio', titulo: 'Golpes sempre visíveis', texto: 'Em alguns computadores, os golpes e os números de dano ficavam escondidos na hunt e no PvP. Agora eles aparecem para todo mundo. Se o jogo ficar lento, desligue os efeitos em Automações.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-29.4', data: '2026-12-29', itens: [
    {icone: 'tour', titulo: 'Tour guiado para conhecer o jogo', texto: 'Quem chega agora é levado passo a passo: escolher o primeiro pokémon, achar uma boa hunt, capturar e montar a equipe. Ele abre sozinho no seu primeiro acesso, e o botão Tour mostra tudo de novo quando você quiser.', raca: 'FLYING', pokemon: 18},
    {icone: 'trofeu', titulo: 'Ranking dos jogadores', texto: 'Veja quem tem o maior nível de treinador, o pokémon de maior nível e mais ouro, e descubra a sua posição. Se preferir não aparecer, use o botão com o seu nick.', raca: 'FIGHTING', pokemon: 68},
    {icone: 'gente', titulo: 'Quantos jogadores estão online', texto: 'O topo da tela mostra quantas pessoas estão jogando agora. No mapa, cada hunt mostra quantos jogadores estão nela.', raca: 'FAIRY', pokemon: 35},
    {icone: 'raio', titulo: 'Bônus para o servidor inteiro', texto: 'Em alguns momentos, a equipe vai ligar bônus de XP, de captura ou de Shiny Lure para todos ao mesmo tempo. Um selo no canto do mapa da hunt mostra quanto é e quanto tempo falta.', raca: 'ELECTRIC', pokemon: 125}
  ]},
  {id: '2026-12-29.3', data: '2026-12-29', itens: [
    {icone: 'janela', titulo: 'Tudo abre por cima da hunt', texto: 'Pokedex, PvP e Market agora abrem em janelas, e a sua hunt continua acontecendo atrás delas. Para fechar, use o X ou a tecla Esc.', raca: 'GRASS', pokemon: 1},
    {icone: 'carrinho', titulo: 'Venda pokémons no Market', texto: 'Na aba Vender pokémon, escolha vários de uma vez e veja o total antes de confirmar. A equipe e o seu inicial não aparecem, e a Coleção fica protegida.', raca: 'NORMAL', pokemon: 52},
    {icone: 'sol', titulo: 'O mapa segue a hora do dia', texto: 'Nascer do sol, manhã, tarde, pôr do sol e noite, no horário de Brasília. De noite o mapa escurece um pouco e aparecem vagalumes.', raca: 'FIRE', pokemon: 196},
    {icone: 'novo', titulo: 'Botões com ícones e golpes menores', texto: 'Mapa, Mochila e Market ganharam ícones. A barra de golpes ficou menor, para sobrar mais espaço para a caçada.', raca: 'GRASS', pokemon: 25}
  ]},
  {id: '2026-12-29.2', data: '2026-12-29', itens: [
    {icone: 'novo', titulo: 'Quem chega já fica por dentro', texto: 'Toda conta nova agora vê as últimas novidades ao entrar pela primeira vez. Para reler quando quiser, use o botão Novidades, no menu do topo.', raca: 'NORMAL', pokemon: 133},
    {icone: 'nick', titulo: 'O nick é escolhido uma vez só', texto: 'Capriche na escolha ao criar a conta, porque depois ele não muda. Quem já joga continua com o nick de sempre.', raca: 'WATER', pokemon: 7},
    {icone: 'cofre', titulo: 'Privacidade e termos atualizados', texto: 'Mudamos os textos para explicar a regra do nick. Ao entrar, o jogo pede que você leia e aceite a versão nova. O seu progresso continua guardado.', raca: 'STEEL', pokemon: 82}
  ]},
  {id: '2026-12-29.1', data: '2026-12-29', itens: [
    {icone: 'nota', titulo: 'Nota do pokémon corrigida', texto: 'A nota de 0 a 10 agora tem dez cores, uma para cada faixa. E evoluir sempre aumenta a nota em pelo menos 0,1, até o limite de 10.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'raio', titulo: 'Lendários e míticos com GLITCH', texto: 'Eles são fortes demais para a régua de 0 a 10. Por isso o cartão deles mostra GLITCH e a ficha mostra INESTIMÁVEL, no lugar do número.', raca: 'DRAGON', pokemon: 150},
    {icone: 'lupa', titulo: 'Zoom na hunt', texto: 'Role a bolinha do mouse em cima do mapa para aproximar ou afastar. O jogo lembra o zoom que você deixou.', raca: 'GRASS', pokemon: 16},
    {icone: 'vida', titulo: 'Seu time volta sozinho', texto: 'Se todos caírem, em 5 segundos o seu pokémon principal volta para a mesma hunt com metade da vida, sem gastar item. Os outros esperam a cura no Centro Pokémon.', raca: 'FAIRY', pokemon: 113},
    {icone: 'alvo', titulo: 'Derrotados contados na hora', texto: 'Com a ficha aberta durante a caçada, o número de derrotados e o XP sobem na sua frente. Antes era preciso fechar e abrir a ficha.', raca: 'FIGHTING', pokemon: 68},
    {icone: 'salvo', titulo: 'Recarregar não apaga mais o seu avanço', texto: 'Corrigimos uma falha que podia desfazer até 2 minutos de jogo quando você recarregava a página.', raca: 'STEEL', pokemon: 81},
    {icone: 'cofre', titulo: 'Cópia de segurança todo dia', texto: 'O progresso dos jogadores agora é copiado diariamente para um lugar separado e trancado. As senhas não entram na cópia.', raca: 'ROCK', pokemon: 95},
    {icone: 'porta', titulo: 'Entrar com o Google ficou mais claro', texto: 'A janela do Google agora mostra o nome PokeShow, e você entra sem sair da página.', raca: 'ELECTRIC', pokemon: 25}
  ]},
  {id: '2026-12-28.3', data: '2026-12-28', itens: [
    {icone: 'janela', titulo: 'Página inicial nova', texto: 'Quem chega ao PokeShow conhece os 15 iniciais, vê o que dá para fazer na Hunt, no PvP e na Pokedex e acompanha as novidades do jogo.', raca: 'GRASS', pokemon: 1},
    {icone: 'gente', titulo: 'Conta grátis, aberta para todos', texto: 'Qualquer pessoa com 18 anos ou mais já pode criar a sua conta e jogar. O progresso fica guardado nela.', raca: 'FAIRY', pokemon: 35}
  ]},
  {id: '2026-12-29.0', data: '2026-12-28', itens: [
    {icone: 'porta', titulo: 'Cada jogador com a sua conta', texto: 'Entre com e-mail e senha, Discord ou Google. Seus pokémons, itens e ouro ficam guardados na conta e aparecem em qualquer computador.', raca: 'PSYCHIC', pokemon: 150}
  ]},
  {id: '2026-12-28.1', data: '2026-12-28', itens: [
    {icone: 'passo', titulo: 'Pokémon de costas, de lado e de frente', texto: 'Na hunt, cada pokémon vira para onde está andando. O passo também ficou mais calmo, com pausas.', raca: 'FLYING', pokemon: 18},
    {icone: 'raio', titulo: 'Símbolo da raça em cada golpe', texto: 'A barra da hunt mostra os golpes do seu pokémon, a raça de cada um e quanto falta para usar de novo.', raca: 'ELECTRIC', pokemon: 25},
    {icone: 'nota', titulo: 'Ficha nova do pokémon', texto: 'Quatro abas, gráfico com os valores e uma régua que mostra de quais raças ele apanha mais.', raca: 'DRAGON', pokemon: 149},
    {icone: 'aviso', titulo: 'Aviso de hunt perigosa', texto: 'O mapa simula a caçada antes de você ir e marca com anel verde as hunts boas para o seu pokémon.', raca: 'BUG', pokemon: 46}
  ]},
  {id: '2026-12-28.0', data: '2026-12-28', itens: [
    {icone: 'trofeu', titulo: 'O PokeShow está no ar', texto: 'O primeiro dia do jogo: Hunt, PvP e Pokedex, grátis e direto no navegador, sem instalar nada.', raca: 'FIRE', pokemon: 6},
    {icone: 'alvo', titulo: 'Hunt: escolha o seu inicial e vá caçar', texto: 'São 15 pokémons iniciais, todos de Kanto. Escolha um, abra o Mapa e ele anda e luta sozinho. São dez regiões, de Kanto a Paldea, que se abrem conforme o seu treinador sobe de nível.', raca: 'GRASS', pokemon: 1},
    {icone: 'sol', titulo: 'Cada raça tem o seu cenário', texto: 'Nas hunts de fogo há lava, vulcões e árvores em chamas. As outras raças também têm paisagem própria, e ela muda de uma região para outra.', raca: 'FIRE', pokemon: 38},
    {icone: 'gente', titulo: 'Equipe de até 7 pokémons', texto: 'Capture nas hunts, monte a equipe e troque quem está em campo com um clique, no meio da caçada.', raca: 'WATER', pokemon: 9},
    {icone: 'raio', titulo: 'Refino e evolução', texto: 'As pedras que caem nas hunts deixam os atributos do seu pokémon mais fortes e servem para evoluir.', raca: 'ELECTRIC', pokemon: 26},
    {icone: 'cofre', titulo: 'Coleção: os favoritos protegidos', texto: 'Quem você marca com a estrela vai para a Coleção e fica protegido da venda. Com o Auto Coleção, o jogo guarda sozinho os shinys e os de potência P4 ou mais, e você pode mudar essas regras.', raca: 'NORMAL', pokemon: 133},
    {icone: 'trofeu', titulo: 'Simulador de PvP', texto: 'Monte dois times de cinco, escolha IV, qualidade, potência e shiny, posicione na arena e assista à luta. Ou simule 100 lutas de uma vez para ver quem vence mais.', raca: 'FIGHTING', pokemon: 68},
    {icone: 'nota', titulo: 'Análise do time', texto: 'O montador mostra as fraquezas e as coberturas do seu time, a nota de cada pokémon e o poder dele no ranking.', raca: 'PSYCHIC', pokemon: 65},
    {icone: 'lupa', titulo: 'Pokedex com 1.285 pokémons', texto: 'Stats, golpes, evolução, drops e chance de captura de cada um. Busque pelo nome ou pelo golpe e filtre por raça, alcance no PvP e nível de hunt.', raca: 'DRAGON', pokemon: 149},
    {icone: 'aviso', titulo: 'Contra quem ele é bom ou ruim', texto: 'A ficha de todos os pokémons mostra as raças em que ele bate mais, as que batem mais nele e as que ele aguenta bem.', raca: 'STEEL', pokemon: 81}
  ]}
];
/* a página inicial lê a lista corrida */
window.NOVIDADES = window.ATUALIZACOES.flatMap(a => a.itens.map(i => ({...i, data: a.data})));
