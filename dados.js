/* Textos do Protocolo de Chegada. Mudar texto aqui, não no app.js. */
window.PC = {
  etapas: [
    { id: 'entrevista', dia: 1, nome: 'Entrevista de chegada', curto: 'Chegada', resumo: 'Descubra o que ele traz de novo e entregue a missão do dia 60.' },
    { id: 'termo', dia: 1, nome: 'Termo de alinhamento e missão', curto: 'Termo', resumo: 'A missão por escrito, com a data: ambientação até o dia 30, apresentação no dia 60.' },
    { id: 'conversa30', dia: 30, nome: 'Conversa do dia 30', curto: 'Dia 30', resumo: 'Primeira avaliação e o que o padrinho diz.' },
    { id: 'guia', dia: 31, nome: 'Começar a preparação', curto: 'Preparação', resumo: 'Acaba a ambientação. Ele recebe o roteiro da apresentação do dia 60.' },
    { id: 'alerta45', dia: 45, nome: 'Conferir a preparação', curto: 'Dia 45', resumo: 'Ele já falou da apresentação com alguém?' },
    { id: 'apresentacao', dia: 60, nome: 'A missão: apresentação para a equipe', curto: 'Missão', resumo: 'A equipe avalia. O que for bom, vocês adotam.' },
    { id: 'segunda', dia: 75, nome: 'Segunda apresentação', curto: '2ª chance', resumo: 'Só se a primeira ficou fraca. Uma chance só.', condicional: true },
    { id: 'decisao', dia: 85, nome: 'Conversa de decisão', curto: 'Decisão', resumo: 'Fica ou sai, com folga antes do fim do contrato.' },
    { id: 'fim', dia: 90, nome: 'Fim do contrato de experiência', curto: 'Dia 90', resumo: 'A decisão já foi tomada e comunicada.' }
  ],

  entrevista: {
    abertura: 'Hoje eu não vou falar da empresa. Eu quero saber o que você traz. Tudo o que você aprendeu antes de chegar aqui pode servir para a equipe inteira.',
    blocos: [
      { titulo: 'De onde você vem', perguntas: [
        'Qual foi o último lugar em que você trabalhou ou estudou? O que fazia lá no dia a dia?',
        'O que aquele lugar fazia melhor do que a maioria?',
        'O que você viu dar errado lá e aprendeu a não repetir?'
      ]},
      { titulo: 'O que você aprendeu de novo', perguntas: [
        'Que curso, treinamento ou formação você fez nos últimos 2 anos?',
        'Que ferramenta, técnica ou jeito de trabalhar você domina e pouca gente conhece?',
        'Se pudesse ensinar uma coisa para a equipe amanhã, o que seria?'
      ]},
      { titulo: 'Como você trabalha', perguntas: [
        'Como você gosta de receber uma tarefa: por escrito, falada ou com um exemplo?',
        'Conte uma vez em que você errou feio no trabalho. O que fez depois?',
        'O que faz você perder a vontade de trabalhar num lugar?'
      ]}
    ],
    anotacoes: [
      { k: 'novo', rotulo: 'O que ele traz de novo' },
      { k: 'tema', rotulo: 'O que pode virar a apresentação do dia 60' },
      { k: 'impressao', rotulo: 'Primeira impressão, em uma linha' }
    ]
  },

  missao: 'Não importa se você acha que o que sabe não faz diferença. Apresente mesmo assim. Um aprendizado novo já pode mudar a equipe inteira.',

  criterios: [
    'Cumpre o que combina, no prazo',
    'Pergunta quando não sabe',
    'Já se enturmou com a equipe',
    'Traz ideia ou melhoria sem ninguém pedir',
    'Recebe correção sem se fechar',
    'Está cuidando da missão (preparando ou entregue)'
  ],

  guia: [
    { t: 'De onde eu vim', d: 'Dois minutos sobre o que você fazia antes.' },
    { t: 'O que eu trouxe de novo', d: 'O coração da apresentação: uma técnica, ferramenta ou jeito de trabalhar que a equipe ainda não usa.' },
    { t: 'O que eu vi aqui', d: 'Duas coisas que funcionam muito bem e por quê.' },
    { t: 'O que eu melhoraria', d: 'Um ou dois pontos, cada um com uma sugestão prática. Critique o processo, nunca a pessoa.' },
    { t: 'Na prática', d: 'Se der, ensine a equipe a fazer alguma coisa ali mesmo.' },
    { t: 'Perguntas da equipe', d: 'Deixe tempo para isso.' }
  ],
  guiaDica: 'Converse com pelo menos 3 colegas antes de montar. A melhor ideia costuma sair dessas conversas.',

  fichaEquipe: [
    'Ele trouxe algo novo para nós?',
    'Dá para usar o que ele trouxe no nosso dia a dia?',
    'Ele mostrou que conhece a nossa rotina?',
    'A crítica dele foi útil e respeitosa?',
    'Você gostaria de trabalhar ao lado dele?'
  ],

  aviso: 'Este período acontece dentro do contrato de experiência, registrado em carteira desde o primeiro dia. Confira datas e procedimentos com o seu departamento pessoal ou jurídico.'
};
