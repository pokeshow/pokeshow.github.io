/* PARADAS DO TOUR GUIADO, na ordem em que aparecem. O funcionamento fica em tour.js; aqui é só a lista.
   FUNCIONALIDADE NOVA: acrescente um bloco no lugar certo da ordem, na mesma publicação que leva a novidade. É só isso:
   - conta nova vê o tour inteiro, já com a parada nova;
   - quem já fez o tour recebe um convite para ver só o que ainda não viu.
   id: nunca mudar nem repetir. Mudou só o texto? Mantenha o id. Quer que todos vejam de novo? Troque o id.
   titulo e texto: palavras simples, do ponto de vista do jogador. {nick} vira o nick da pessoa.
   alvo: seletor do que fica destacado, ou vários em ordem de preferência. Peça nova na tela: use data-tour="nome" nela.
         Sem alvo, o cartão fica no meio. Se nada for achado na tela, a parada é pulada.
   faca: o que a pessoa precisa fazer. Com ele, o tour espera feito(j) dar verdadeiro e segue sozinho. j é o jogo (Hunt._j) ou null.
         Se já estiver feito quando chegar a vez, a parada é pulada.
   faixa: true deixa o cartão largo e baixo, no topo, quando a pessoa precisa ver o resto da tela.
   tela: 'hunt' se a parada fica na tela da hunt. moldura: true só na abertura e no fim, que não entram no convite de novidades.
   Só entra o que já funciona para os jogadores. Nada do site de teste nem de projetos futuros. */
window.ETAPAS_TOUR = [
  {id: 'ola', moldura: true, titulo: 'Boas-vindas, {nick}!', texto: 'Vou mostrar o jogo em poucos minutos, com você já jogando. Dá para sair quando quiser e rever depois.', botao: 'Começar'},
  {id: 'abrir-hunt', titulo: 'Tudo começa na Hunt', texto: 'É aqui que você caça, captura e evolui os seus pokémons.', alvo: '#nav [data-v=hunt]', faca: 'Clique em Hunt.', feito: () => visivel('#hunt')},
  {id: 'inicial', faixa: true, tela: 'hunt', titulo: 'Escolha o seu primeiro pokémon', texto: 'Clique em um deles para ver contra quem ele é forte e fraco. Todos começam com a mesma qualidade, então vá no que você mais gosta.', alvo: '.hu-gs', faca: 'Escolha um e clique no botão Começar, embaixo.', feito: j => !!j},
  {id: 'escolher-hunt', tela: 'hunt', titulo: 'Agora, um lugar para caçar', texto: 'No mapa, o anel verde marca as hunts boas para o seu pokémon. O número é o nível de quem vive lá.',
    alvo: () => !visivel('.hu-ls') ? '[data-j=mapa]' : visivel('.hu-ls [aria-pressed=true]') ? '[data-ir]' : ['.hu-ls .bom', '.hu-ls'], faca: () => !visivel('.hu-ls') ? 'Clique em Mapa.' : visivel('.hu-ls [aria-pressed=true]') ? 'Clique em Caçar aqui, ou escolha outra no mapa.' : 'Clique em uma hunt com anel verde.', feito: j => !!j?.S.hunt},
  {id: 'golpes', tela: 'hunt', titulo: 'Ele luta sozinho', texto: 'Seu pokémon anda e ataca por conta própria. Aqui ficam os golpes dele, e o número mostra quantos segundos faltam para usar cada um de novo.', alvo: ['#hu-sk', '.hu-pal']},
  {id: 'em-campo', tela: 'hunt', titulo: 'Vida e experiência', texto: 'Acompanhe aqui a vida do pokémon e quanto falta para o próximo nível. Abrir ficha mostra tudo sobre ele, com o refino e a evolução.', alvo: '#hu-campo'},
  {id: 'capturar', tela: 'hunt', titulo: 'Capture quem você derrubar', texto: 'O pokémon derrotado aparece aqui e fica 30 segundos no chão. Clique nele para jogar a pokébola escolhida. Se escapar, tente com o próximo.', alvo: () => document.querySelector('#hu-corpos')?.closest('section')},
  {id: 'automatico', tela: 'hunt', titulo: 'Deixe no automático', texto: 'Ligue a Pokébola para o jogo tentar capturar por você. Poção e Revive cuidam do time durante a caçada, enquanto você tiver esses itens.', alvo: '#hu-auto'},
  {id: 'equipe', tela: 'hunt', titulo: 'Monte a sua equipe', texto: 'Cabem 7 pokémons. Um luta por vez, e se ele cair o próximo entra. Clique em um deles para colocar em campo.', alvo: () => document.querySelector('#hu-time')?.closest('section')},
  {id: 'mochila', tela: 'hunt', titulo: 'O que você já tem', texto: 'Na Mochila ficam os itens, as pedras e o Depot, que guarda quem não coube na equipe. Toque na estrela de um pokémon para ele ir para a Coleção e nunca ser vendido.', alvo: '[data-j=mochila]'},
  {id: 'market', tela: 'hunt', titulo: 'Compre com o seu ouro', texto: 'Cada vitória dá ouro. No Market você troca o ouro por pokébolas, poções e revives.', alvo: '[data-j=market]'},
  {id: 'bicicleta', tela: 'hunt', titulo: 'Ande mais rápido de bicicleta', texto: 'No Market, a aba Bicicletas tem quatro para comprar com ouro. A Lendária não se compra: ela cai nas hunts acima do nível 100, com 0,005% de chance por derrota. Para trocar a que está em uso, abra a Mochila.', alvo: '[data-j=market]'},
  {id: 'golpes-area', tela: 'hunt', titulo: 'Acerte vários de uma vez', texto: 'O Disco AoE faz os golpes de um pokémon acertarem todos os selvagens em volta dele. Compre no Market, na aba AoE/Z-move, ou monte com 10 fragmentos, que caem na Outland. E o seu inicial ganha o AoE2 de graça quando derrotar 100 mil: o golpe pega mais um, ao lado do alvo. Veja quanto falta na ficha dele.', alvo: '[data-j=market]'},
  {id: 'vender', tela: 'hunt', titulo: 'Venda quem sobrou', texto: 'Ainda no Market, a aba Vender pokémon troca por ouro quem está fora da equipe. O seu inicial e quem está na Coleção ficam protegidos.', alvo: '[data-j=market]'},
  {id: 'trocar-hunt', tela: 'hunt', titulo: 'Hunts novas se abrem', texto: 'Quando o seu nível de treinador sobe, mais hunts são liberadas. Volte ao Mapa sempre que quiser trocar.', alvo: '[data-j=mapa]'},
  {id: 'centro', tela: 'hunt', titulo: 'Cura de graça', texto: 'No Centro Pokémon a enfermeira cura a equipe inteira. E se todos caírem na hunt, o principal volta sozinho em 5 segundos com metade da vida.', alvo: ['.hu-sai', '#hu-meio', '.hu-pal']},
  {id: 'hora', tela: 'hunt', titulo: 'O dia passa no mapa', texto: 'O cenário segue o horário de Brasília: nascer do sol, manhã, tarde, pôr do sol e noite. É só visual, a caçada rende igual a qualquer hora.', alvo: '#hu-dia'},
  {id: 'bonus', tela: 'hunt', titulo: 'Fique de olho nos bônus', texto: 'Às vezes o servidor inteiro ganha mais XP, mais chance de captura ou mais shinys. Quando houver um bônus, ele aparece aqui no mapa, com a porcentagem e o tempo que falta.', alvo: ['[data-tour=bonus]', '#hu-pl']},
  {id: 'economia', tela: 'hunt', titulo: 'Deixe o jogo mais leve', texto: 'Se o computador ficar lento, escolha o modo Econômico. Para deixar caçando enquanto faz outra coisa, use o Ultra econômico, que mostra só os números. A caçada rende igual nos três modos.', alvo: '[data-tour=economia]'},
  {id: 'pokedex', titulo: 'Consulte a Pokedex', texto: 'Ela mostra onde achar cada pokémon, os golpes, a chance de captura e contra quem ele é bom ou ruim. Abre em uma janela, e a sua hunt continua.', alvo: '#nav [data-v=dex]'},
  {id: 'pvp', titulo: 'Teste times no PvP', texto: 'Monte dois times de cinco com qualquer pokémon e assista à luta. É um simulador, então perder aqui não custa nada.', alvo: '#nav [data-v=pvp]'},
  {id: 'ranking', titulo: 'Veja quem está na frente', texto: 'O Ranking mostra os 100 primeiros em nível de treinador, nível de pokémon e ouro. Embaixo aparece a sua posição.', alvo: '[data-tour=ranking]'},
  {id: 'online', titulo: 'Quem está jogando agora', texto: 'Este contador mostra quantas pessoas estão no jogo. Clique nele para ver quantas estão em cada hunt.', alvo: '[data-tour=online]'},
  {id: 'conta', titulo: 'O seu progresso fica guardado', texto: 'Ele vai para a sua conta enquanto você joga. Entre com ela em qualquer computador e continue de onde parou.', alvo: '#conta-botao'},
  {id: 'fim', moldura: true, titulo: 'Pronto, é com você!', texto: 'Quando o jogo ganhar uma novidade, eu apareço para mostrar só o que for novo. Para rever tudo, use o botão Tour.', botao: 'Jogar'}
];
/* ajuda para as regras acima: o elemento existe e aparece na tela? */
function visivel(s) { const e = typeof s === 'string' ? document.querySelector(s) : s; return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }
