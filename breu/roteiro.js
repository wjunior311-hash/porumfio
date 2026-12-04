// O roteiro da sessão presencial (sessão 3): da Hora Morta até a aurora.
// Cada passo é uma tela da prancha do mestre: o que fazer, o que ler e os botões daquele momento.
// Ações: ['video', qual] e ['som', trilha] e ['ef', efeito] vão para a TV; ['cena', qual], ['grupo'], ['assombro', id],
// ['revelar', id] e ['forma', nome] vão para a mesa (projetor); ['fase', n] vira a noite e pede o Pavor a todos.
export const FASE_NOME = ['Crepúsculo', 'Breu', 'Hora Morta', 'Antes da aurora', 'Aurora'];

export const ROTEIRO = [
  {
    fase: 2, t: 'Abertura da sessão',
    dica: '<b>Antes de começar:</b> TV ligada (toque em "Ligar o telão"), projetor em tela cheia, cada miniatura no seu círculo. Quando todos estiverem sentados, passe a abertura e deixe terminar em silêncio.',
    acoes: [['som', 'tema'], ['video', 'abertura3']],
    leia: [['Depois do vídeo', 'Ainda é a Hora Morta. A casa de farinha está escura, cheia de gente respirando baixo. Lá fora, o círculo tem um buraco. E ninguém aqui dentro sabe ainda quem fez esse buraco.']],
  },
  {
    fase: 2, t: 'A Celeste e o Zeca apagam o círculo',
    dica: '<b>Os personagens não viram isto.</b> É uma cena só para a mesa: os jogadores sabem, os personagens não. Passe o vídeo e leia por cima do final dele.',
    acoes: [['som', 'horamorta'], ['video', 'circulo'], ['cena', 'vila']],
    leia: [['', 'Enquanto vocês contam os feridos, ninguém vê duas sombras saindo pelos fundos da casa de farinha. A bordadeira se ajoelha em cima da linha de cal. O moço segura a lanterna. Ela passa a mão em meia-lua, devagar, e canta baixinho. Onde a mão passa, a linha some.'],
      ['', 'Do escuro, por cima dela, sai uma coisa curvada, de costas de cinza, maior que um homem agachado. Passa a um palmo do rosto dela. Fareja. E segue em frente. Não toca nela.']],
  },
  {
    fase: 2, t: 'Um barulho nos fundos',
    dica: 'Agora sim, com os personagens. Mostre os fundos da casa de farinha na mesa e ponha o grupo no mapa (depois arraste cada um para perto da porta). Toque o efeito na hora do barulho.',
    acoes: [['cena', 'fundos'], ['grupo'], ['ef', 'bicho']],
    leia: [['', 'Dentro da casa de farinha, ninguém dorme. Então vem um barulho dos fundos: madeira estalando, lenha rolando no chão, e um fungado comprido, fundo, como de bicho grande cheirando a terra.'],
      ['', 'A porta dos fundos está entreaberta. Pela fresta, uma luz amarela balança lá fora. A única luz da noite inteira.'],
      ['Pergunte', '"Quem vai até a porta?"']],
  },
  {
    fase: 2, t: 'A bordadeira e o moço, à vista',
    dica: 'Quem olhar pela porta vê os dois no trecho do círculo, com a lanterna. Eles já mostraram o que são. Ponha a bordadeira e o moço no mapa na forma verdadeira.',
    acoes: [['npc', 'Celeste'], ['npc', 'Zeca'], ['forma', 'Celeste'], ['forma', 'Zeca'], ['ef', 'bordadeira']],
    leia: [['', 'Lá fora, em cima do que sobrou da linha de cal, estão a bordadeira e o moço dos baldes. Ela, sem o chapéu, com as mangas arregaçadas: os braços cobertos de riscos escuros, furados na pele, brilhando fraco como brasa. Ele também.'],
      ['Celeste, olhando para vocês', '"Não precisa ninguém morrer hoje. A porta só está abrindo."']],
  },
  {
    fase: 2, t: 'A Corcunda escuta',
    dica: 'Ela escuta: um grupo em silêncio total não é achado. Dois poderes: <b>Soterrar</b> (enterra quem está perto até a cintura) e a <b>Nuvem de fuligem</b> (anuncie uma rodada antes). Toque nela no mapa para ver as jogadas.',
    acoes: [['assombro', 'cinza-4'], ['revelar', 'cinza-4']],
    leia: [['', 'A Corcunda passa pela brecha abaixada, devagar. Para no meio da vila. A cabeça vai de um lado para o outro. Ela não está olhando: está ouvindo. Qualquer respiração mais forte, qualquer passo, ela vira para lá.'],
      ['Se alguém fizer barulho', 'A cabeça para. Vira. A corcunda solta uma nuvem de fuligem, e o chão começa a tremer na direção de quem fez o barulho.']],
  },
  {
    fase: 2, t: 'A Rosário corre para a linha',
    dica: 'Acontece antes de qualquer jogador alcançar o trecho. É a cena que faz deles inimigos.',
    acoes: [['npc', 'Rosário'], ['ef', 'cai']],
    leia: [['', 'A porta da casa de farinha bate. É a Rosário, correndo para o trecho com o pincel quebrado do pai na mão, gritando para a bordadeira sair de cima da linha.'],
      ['', 'A bordadeira levanta. Abraça a Rosário como quem consola. E vocês veem, à luz da lanterna, a tesoura de bordar entrando nas costas dela. Devagar.'],
      ['Celeste, no ouvido dela', '"Shhh. Seu pai está te esperando do outro lado."'],
      ['', 'A Rosário cai em cima da linha do pai.']],
  },
  {
    fase: 2, t: 'A Dona Lindalva vai com eles',
    dica: 'É a pessoa que os Rasgados levam. Se tentarem segurar, deixe tentar (<b>Prender</b> ou <b>Lábia 15</b>): ela hesita, mas escapa quando a Corcunda investe contra a linha e todo mundo olha para lá. Ela vai.',
    acoes: [['npc', 'Dona Lindalva']],
    leia: [['', 'Lá de dentro, alguém grita. A senhora de luto passou pela porta e está andando para o escuro, descalça, sem olhar para trás. A bordadeira estende a mão para ela.'],
      ['Lindalva', '"Ela disse que ele está esperando. Me deixem ir."']],
  },
  {
    fase: 2, t: 'Luta com a bordadeira e o moço',
    dica: 'Eles são fortes de verdade e <b>escolhem não matar</b>: morto não abre porta, e quem fica vivo e assustado pode ser recrutado. Toque em cada um no mapa: a ficha e as jogadas aparecem à direita. <b>A bordadeira</b> (Sangue 20, Defesa 13): tesoura que faz sangrar, linha que costura a boca de quem canta, pó de lume, a voz que dá Pavor, a lanterna que chama mais bichos. <b>O moço</b> (Sangue 16, Defesa 13): vara de ponta de osso, o balde de sangue, o dardo de sono, e se joga na frente dela. Se a bordadeira cair pela metade do Sangue, o moço a puxa para cima da Corcunda e eles vão embora.',
    acoes: [['som', 'luta']],
    ferramenta: 'luta',
    leia: [],
  },
  {
    fase: 2, t: 'Eles vão embora montados',
    dica: 'Ninguém consegue seguir esta noite: fora do círculo, os bichos atacam quem não é Rasgado, e montado o moço corre o dobro.',
    acoes: [['som', 'parar']],
    leia: [['', 'O moço dos baldes encosta as palmas das mãos na corcunda do bicho. As palmas têm marcas escuras, frescas. A Corcunda abaixa devagar, como cavalo manso.'],
      ['', 'Ele sobe. A bordadeira pega a lanterna e dá a mão para a viúva. Os três vão embora pela estrada: ele montado no bicho, as duas andando do lado, a luz amarela balançando. Os outros bichos abrem caminho, como gado para o dono. A lanterna vai ficando pequena no escuro, até virar um ponto. E apaga.']],
  },
  {
    fase: 3, t: 'Antes da aurora',
    dica: 'Virar a fase pede o Pavor a todos nos celulares.',
    acoes: [['fase', 3], ['som', 'horamorta']],
    leia: [['', 'O céu, lá longe, muda de preto para um cinza que ainda não é luz. O que está lá fora sabe o que isso quer dizer. Unhas arranhando madeira, cada vez mais rápido. Os bichos ficam desesperados.']],
  },
  {
    fase: 3, t: 'Os bichos fogem',
    dica: 'Cada um corre para a fenda mais perto. Em fuga, só ataca quem estiver no caminho. Atacar um em fuga, pelas costas, dá <b>+1 dado</b>. <b>Cuidado com o encurralado:</b> um bicho sem caminho até a fenda ataca com <b>+2 dados</b> e não recua. É a hora mais comum de perder alguém.',
    acoes: [['som', 'antes']],
    ferramenta: 'luta',
    leia: [['', 'Um a um, os bichos param, levantam a cabeça e olham para o mesmo lado: para onde o céu está clareando. Então correm. Não para vocês: para as fendas. Quem estiver no caminho, vai ser atropelado.']],
  },
  {
    fase: 4, t: 'A aurora',
    dica: 'Deixe a trilha da aurora tocar. Leia devagar e pare na pergunta.',
    acoes: [['fase', 4], ['som', 'aurora']],
    leia: [['', 'O sol aparece por cima do mato seco como se nada tivesse acontecido. A luz entra pelas frestas das portas. O Pavor vai saindo do corpo devagar, como água de roupa no varal.'],
      ['', 'A vila conta quem sobrou. E quem foi embora.'],
      ['', 'A Rosário está caída em cima da linha do pai, com o pincel quebrado ainda na mão.'],
      ['Pergunte', '"O que vocês fazem com ela?"'],
      ['', 'A casa da viúva amanheceu com a porta aberta. Na soleira, no lugar dela, tem um bordado em linha vermelha: uma cantiga, ponto por ponto.'],
      ['Para a Priya', '"Você conhece essa cantiga. Só você e a sua irmã sabiam ela inteira."']],
  },
  {
    fase: 4, t: 'O Brás e a lenda dos Rasgados',
    dica: 'O Brás chega perto e fala baixo. Logo depois, passe o vídeo da lenda (2 min 31 s) e deixe terminar em silêncio antes de perguntar qualquer coisa.',
    acoes: [['som', 'parar'], ['video', 'rasgados']],
    leia: [['Brás', '"Ela é da romaria. Eles andam de vila em vila, à noite, sem círculo. Onde passam, as soleiras amanhecem apagadas. Vão estar na estrada na lua nova."']],
  },
  {
    fase: 4, t: 'Para fechar',
    dica: 'Ouça cada um sem comentar. A última frase é deles.',
    acoes: [['som', 'fim']],
    leia: [['', 'O dia nasceu. Vocês estão vivos. Antes de a gente parar: um de cada vez, o que o seu personagem leva desta noite? Uma frase basta.']],
  },
];
