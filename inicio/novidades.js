/* NOVIDADES: uma lista só, usada na caixa que abre para os jogadores a cada atualização e na página inicial.
   Antes de CADA publicação: copie um bloco de atualização, cole no TOPO e troque tudo. Um item por mudança.
   id: nunca repetir (use a data e um número). É ele que faz a caixa abrir de novo para todo mundo.
   data: AAAA-MM-DD. icone: um dos desenhos de ICONES, no inicio.js. titulo e texto: palavras simples, do ponto de vista do jogador.
   raca: cenário do fundo (FIRE, WATER, GRASS, ELECTRIC...). pokemon: número na Pokedex.
   Só entra o que já funciona para os jogadores. Nada do site de teste nem de projetos futuros. */
window.ATUALIZACOES = [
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
  {id: '2026-12-29.0', data: '2026-12-29', itens: [
    {icone: 'porta', titulo: 'Cada jogador com a sua conta', texto: 'Entre com e-mail e senha, Discord ou Google. Seus pokémons, itens e ouro ficam guardados na conta e aparecem em qualquer computador.', raca: 'PSYCHIC', pokemon: 150}
  ]},
  {id: '2026-12-28.1', data: '2026-12-28', itens: [
    {icone: 'passo', titulo: 'Pokémon de costas, de lado e de frente', texto: 'Na hunt, cada pokémon vira para onde está andando. O passo também ficou mais calmo, com pausas.', raca: 'FLYING', pokemon: 18},
    {icone: 'raio', titulo: 'Símbolo da raça em cada golpe', texto: 'A barra da hunt mostra os golpes do seu pokémon, a raça de cada um e quanto falta para usar de novo.', raca: 'ELECTRIC', pokemon: 25},
    {icone: 'nota', titulo: 'Ficha nova do pokémon', texto: 'Quatro abas, gráfico com os valores e uma régua que mostra de quais raças ele apanha mais.', raca: 'DRAGON', pokemon: 149},
    {icone: 'aviso', titulo: 'Aviso de hunt perigosa', texto: 'O mapa simula a caçada antes de você ir e marca com anel verde as hunts boas para o seu pokémon.', raca: 'BUG', pokemon: 46}
  ]}
];
/* a página inicial lê a lista corrida */
window.NOVIDADES = window.ATUALIZACOES.flatMap(a => a.itens.map(i => ({...i, data: a.data})));
