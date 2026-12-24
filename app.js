/* Protocolo de Chegada · app do RH. Dados só neste aparelho (localStorage). */
(function () {
  'use strict';
  var PC = window.PC;
  var CHAVE = 'protocolo-de-chegada.v1';
  var app = document.getElementById('app');
  var estado = carregar();

  /* ---------- dados ---------- */
  function carregar() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || { novatos: [] }; }
    catch (e) { return { novatos: [] }; }
  }
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); }
    catch (e) { avisar('Não deu para salvar neste aparelho. Exporte uma cópia em Como funciona.'); }
  }
  function acharNovato(id) {
    for (var i = 0; i < estado.novatos.length; i++) if (estado.novatos[i].id === id) return estado.novatos[i];
    return null;
  }
  function etapa(id) {
    for (var i = 0; i < PC.etapas.length; i++) if (PC.etapas[i].id === id) return PC.etapas[i];
    return null;
  }
  function pegar(obj, caminho) {
    var p = caminho.split('.');
    for (var i = 0; i < p.length; i++) { if (obj == null) return undefined; obj = obj[p[i]]; }
    return obj;
  }
  function pôr(obj, caminho, valor) {
    var p = caminho.split('.');
    for (var i = 0; i < p.length - 1; i++) { if (typeof obj[p[i]] !== 'object' || obj[p[i]] === null) obj[p[i]] = {}; obj = obj[p[i]]; }
    obj[p[p.length - 1]] = valor;
  }

  /* ---------- datas ---------- */
  function hoje() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function lerData(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function somar(d, n) { var r = new Date(d); r.setDate(r.getDate() + n); return r; }
  function difDias(a, b) { return Math.round((a - b) / 86400000); }
  function fmt(d) { return d.toLocaleDateString('pt-BR'); }
  function fmtCurto(d) { return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', ''); }
  function dataDoDia(n, dia) { return somar(lerData(n.inicio), dia - 1); }
  function diaAtual(n) { return difDias(hoje(), lerData(n.inicio)) + 1; }

  /* ---------- etapas de cada novato ---------- */
  function etapasDe(n) {
    return PC.etapas.filter(function (e) {
      if (!e.condicional) return true;
      return pegar(n, 'apresentacao.resultado') === 'fraca';
    });
  }
  function situacao(n, e) {
    if (n.feitos && n.feitos[e.id]) return 'feito';
    var d = diaAtual(n);
    if (e.id === 'fim') return d >= 90 ? 'feito' : 'futuro';
    if (d > e.dia) return 'atrasado';
    if (d === e.dia) return 'hoje';
    return 'futuro';
  }
  function pendencias(n) {
    var d = diaAtual(n), lista = [];
    etapasDe(n).forEach(function (e) {
      if (e.id === 'fim') return;
      var s = situacao(n, e);
      if (s === 'atrasado' || s === 'hoje' || (s === 'futuro' && e.dia - d <= 7)) lista.push({ e: e, s: s });
    });
    return lista;
  }

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function val(n, k) { var v = pegar(n, k); return v == null ? '' : v; }
  function avisar(t) {
    var a = document.getElementById('aviso');
    a.textContent = t; a.classList.add('ver');
    clearTimeout(avisar._t); avisar._t = setTimeout(function () { a.classList.remove('ver'); }, 2600);
  }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function g(n, s) { if (!n || n.trato !== 'ela') return s; return s.replace(/\bEle\b/g, 'Ela').replace(/\bele\b/g, 'ela').replace(/\bdele\b/g, 'dela').replace(/bem-vindo/g, 'bem-vinda'); }
  function primeiroNome(n) { return esc((n.nome || '').split(' ')[0]); }
  function media(arr) { var v = arr.filter(function (x) { return typeof x === 'number'; }); if (!v.length) return null; return v.reduce(function (a, b) { return a + b; }, 0) / v.length; }
  function fmtMedia(m) { return m == null ? 'sem nota' : m.toFixed(1).replace('.', ','); }

  /* ---------- a régua ---------- */
  function regua(n, grande) {
    var d = Math.max(0, Math.min(90, diaAtual(n)));
    var pct = function (dia) { return ((dia - 1) / 89 * 100).toFixed(2) + '%'; };
    var ticks = '';
    for (var i = 1; i <= 90; i += 1) {
      if (i === 1 || i % 5 === 0) ticks += '<i class="tick' + (i % 30 === 0 ? ' forte' : '') + '" style="left:' + pct(i) + '"></i>';
    }
    var marcos = '';
    etapasDe(n).forEach(function (e) {
      if (e.id === 'termo' || e.id === 'guia') return;
      var s = situacao(n, e);
      marcos += '<span class="marco ' + s + '" style="left:' + pct(e.dia) + '" title="Dia ' + e.dia + ': ' + esc(e.nome) + '">' +
        '<b class="ponto"></b>' + (grande ? '<em>' + esc(e.curto) + '<small>dia ' + e.dia + '</small></em>' : '') + '</span>';
    });
    var dia = diaAtual(n);
    var hojeMarca = (dia >= 1 && dia <= 90) ? '<span class="hoje-marca" style="left:' + pct(dia) + '"><span>hoje</span></span>' : '';
    return '<div class="regua' + (grande ? ' grande' : '') + '" role="img" aria-label="Dia ' + Math.max(dia, 0) + ' de 90">' +
      '<div class="trilho"><div class="percorrido" style="width:' + (d < 1 ? '0' : pct(d)) + '"></div>' + ticks + '</div>' +
      marcos + hojeMarca + '</div>';
  }

  /* ---------- telas ---------- */
  function telaQuadro() {
    var ativos = estado.novatos.filter(function (n) { return !n.arquivado; });
    var antigos = estado.novatos.filter(function (n) { return n.arquivado; });
    if (!ativos.length && !antigos.length) {
      return '<section class="vazio">' +
        '<h1>Quem chega novo deve uma missão à equipe.</h1>' +
        '<p>Cadastre a primeira pessoa que entrou na empresa. O app monta os 90 dias dela, avisa o que fazer em cada data e guarda as fichas.</p>' +
        '<a class="botao" href="#/novo">Cadastrar o primeiro contratado</a>' +
        '<p class="nota">Já tem gente no meio do contrato de experiência? Cadastre com a data de início real: o app começa do dia em que ela está.</p>' +
        '</section>';
    }
    var tarefas = [];
    ativos.forEach(function (n) { pendencias(n).forEach(function (p) { tarefas.push({ n: n, e: p.e, s: p.s }); }); });
    var peso = { atrasado: 0, hoje: 1, futuro: 2 };
    tarefas.sort(function (a, b) { return peso[a.s] - peso[b.s] || dataDoDia(a.n, a.e.dia) - dataDoDia(b.n, b.e.dia); });

    var lista = tarefas.length ? tarefas.map(function (t) {
      var quando = t.s === 'atrasado' ? 'atrasado desde ' + fmtCurto(dataDoDia(t.n, t.e.dia)) : t.s === 'hoje' ? 'hoje' : fmtCurto(dataDoDia(t.n, t.e.dia));
      return '<li class="tarefa ' + t.s + '"><a href="#/n/' + t.n.id + '/' + t.e.id + '">' +
        '<span class="t-quando">' + quando + '</span>' +
        '<span class="t-nome">' + esc(t.e.nome) + '</span>' +
        '<span class="t-quem">' + esc(t.n.nome) + '</span></a></li>';
    }).join('') : '<li class="sem-tarefa">Nada para os próximos 7 dias.</li>';

    var linhas = ativos.map(function (n) {
      var d = diaAtual(n);
      var rotulo = d < 1 ? 'começa em ' + fmt(lerData(n.inicio)) : d > 90 ? 'contrato encerrado' : 'dia ' + d + ' de 90';
      var dec = pegar(n, 'decisao.resultado');
      return '<li class="linha"><a href="#/n/' + n.id + '">' +
        '<div class="l-cab"><span class="l-nome">' + esc(n.nome) + '</span><span class="l-cargo">' + esc(n.cargo || '') + '</span>' +
        '<span class="l-dia">' + rotulo + (dec ? (dec === 'fica' ? ', fica' : ', sai') : '') + '</span></div>' +
        regua(n, false) + '</a></li>';
    }).join('');

    return '<section class="quadro">' +
      '<div class="q-principal"><h1 class="titulo">Em experiência</h1>' +
      (linhas ? '<ul class="linhas">' + linhas + '</ul>' : '<p class="nota">Ninguém em experiência agora.</p>') +
      (antigos.length ? '<details class="antigos"><summary>Arquivados (' + antigos.length + ')</summary><ul>' +
        antigos.map(function (n) { return '<li><a href="#/n/' + n.id + '">' + esc(n.nome) + '</a> <span>' + (pegar(n, 'decisao.resultado') === 'fica' ? 'ficou' : pegar(n, 'decisao.resultado') === 'sai' ? 'saiu' : '') + '</span></li>'; }).join('') +
        '</ul></details>' : '') +
      '</div>' +
      '<aside class="q-lado"><h2>O que fazer esta semana</h2><ul class="tarefas">' + lista + '</ul></aside>' +
      '</section>';
  }

  function telaNovo() {
    var h = hoje(), iso = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
    return '<section class="folha estreita">' +
      '<h1 class="titulo">Novo contratado</h1>' +
      '<p class="lead">Com a data de início, o app calcula todos os marcos dos 90 dias.</p>' +
      '<form id="form-novo" class="campos">' +
      campo('nome', 'Nome completo', 'text', '', true) +
      campo('cargo', 'Cargo', 'text', '') + trato('ele') +
      campo('inicio', 'Primeiro dia de trabalho', 'date', iso, true) +
      campo('gestor', 'Gestor direto', 'text', '') +
      campo('padrinho', 'Padrinho na equipe', 'text', '', false, 'Um colega, não o chefe. É a pessoa a quem ele pergunta tudo no primeiro mês.') +
      '<button class="botao" type="submit">Montar os 90 dias</button>' +
      '</form></section>';
  }
  function trato(v) {
    return '<fieldset class="campo trato"><legend>Como chamar</legend><div class="escolha">' +
      '<label><input type="radio" name="trato" value="ele"' + (v === 'ele' ? ' checked' : '') + '><span>ele</span></label>' +
      '<label><input type="radio" name="trato" value="ela"' + (v === 'ela' ? ' checked' : '') + '><span>ela</span></label></div></fieldset>';
  }
  function campo(k, rotulo, tipo, valor, obrig, ajuda) {
    return '<label class="campo"><span>' + rotulo + '</span>' +
      '<input name="' + k + '" type="' + tipo + '" value="' + esc(valor) + '"' + (obrig ? ' required' : '') + '>' +
      (ajuda ? '<small>' + ajuda + '</small>' : '') + '</label>';
  }

  function telaNovato(n) {
    var d = diaAtual(n);
    var fim = dataDoDia(n, 90);
    var passos = etapasDe(n).map(function (e) {
      var s = situacao(n, e);
      var marca = s === 'feito' ? 'feito' : s === 'atrasado' ? 'atrasado' : s === 'hoje' ? 'hoje' : '';
      return '<li class="passo ' + marca + '"><a href="#/n/' + n.id + '/' + e.id + '">' +
        '<span class="p-dia"><b>' + e.dia + '</b><small>' + fmtCurto(dataDoDia(n, e.dia)) + '</small></span>' +
        '<span class="p-txt"><strong>' + esc(e.nome) + '</strong><span>' + esc(g(n, e.resumo)) + '</span></span>' +
        '<span class="p-sit">' + ({ feito: 'feito', atrasado: 'atrasado', hoje: 'hoje', futuro: '' }[s]) + '</span></a></li>';
    }).join('');
    return '<section class="folha">' +
      '<a class="voltar" href="#/">Quadro</a>' +
      '<div class="n-cab"><div><h1 class="titulo">' + esc(n.nome) + '</h1>' +
      '<p class="n-meta">' + [n.cargo, n.gestor ? 'gestor ' + n.gestor : '', n.padrinho ? 'padrinho ' + n.padrinho : ''].filter(Boolean).map(esc).join(', ') + '</p></div>' +
      '<div class="n-contador"><b>' + (d < 1 ? 0 : Math.min(d, 90)) + '</b><span>de 90 dias<br>contrato até ' + fmt(fim) + '</span></div></div>' +
      regua(n, true) +
      '<ol class="passos">' + passos + '</ol>' +
      '<div class="n-acoes"><button class="link" data-a="editar">Editar dados</button>' +
      '<button class="link" data-a="arquivar">' + (n.arquivado ? 'Voltar para o quadro' : 'Arquivar') + '</button></div>' +
      '</section>';
  }

  function telaEditar(n) {
    return '<section class="folha estreita"><a class="voltar" href="#/n/' + n.id + '">' + esc(n.nome) + '</a>' +
      '<h1 class="titulo">Editar dados</h1><form id="form-editar" class="campos">' +
      campo('nome', 'Nome completo', 'text', n.nome, true) + campo('cargo', 'Cargo', 'text', n.cargo) + trato(n.trato || 'ele') +
      campo('inicio', 'Primeiro dia de trabalho', 'date', n.inicio, true) + campo('gestor', 'Gestor direto', 'text', n.gestor) +
      campo('padrinho', 'Padrinho na equipe', 'text', n.padrinho) +
      '<button class="botao" type="submit">Salvar dados</button></form>' +
      '<button class="link perigo" data-a="excluir">Excluir este contratado e todas as fichas dele</button></section>';
  }

  /* ---------- blocos reutilizados nas etapas ---------- */
  function texto(k, rotulo, n, linhas) {
    return '<label class="campo"><span>' + rotulo + '</span><textarea data-k="' + k + '" rows="' + (linhas || 2) + '">' + esc(val(n, k)) + '</textarea></label>';
  }
  function notas(k, n) {
    var atual = pegar(n, k);
    var h = '<span class="notas" role="radiogroup">';
    for (var i = 1; i <= 5; i++) {
      h += '<label><input type="radio" name="' + k + '" value="' + i + '" data-k="' + k + '" data-num' + (atual === i ? ' checked' : '') + '><span>' + i + '</span></label>';
    }
    return h + '</span>';
  }
  function tabelaAcomp(n, col) {
    return '<div class="acomp"><p class="legenda">Nota de 1 a 5. Um é "não aconteceu", cinco é "superou".</p><ol class="criterios">' +
      PC.criterios.map(function (c, i) {
        return '<li><span>' + esc(c) + '</span>' + notas('acomp.' + col + '.c' + i, n) + '</li>';
      }).join('') + '</ol>' +
      texto('padrinho.' + col, 'O que o padrinho diz, em uma linha', n, 2) + '</div>';
  }
  function concluir(n, e, rotulo) {
    var feito = n.feitos && n.feitos[e.id];
    return '<div class="concluir"><button class="botao' + (feito ? ' feito' : '') + '" data-a="feito" data-e="' + e.id + '">' +
      (feito ? 'Feito em ' + fmt(new Date(feito)) + '. Desfazer' : rotulo) + '</button></div>';
  }
  function proxima(n, e) {
    var es = etapasDe(n), i = es.indexOf(e);
    var p = es[i + 1];
    return p ? '<a class="seguinte" href="#/n/' + n.id + '/' + p.id + '">Próximo passo: ' + esc(p.nome) + ', dia ' + p.dia + '</a>' : '';
  }

  function telaEtapa(n, e) {
    var corpo = ({
      entrevista: etEntrevista, termo: etTermo, conversa30: etConversa30, guia: etGuia,
      alerta45: etAlerta45, apresentacao: etApresentacao, segunda: etSegunda, decisao: etDecisao, fim: etFim
    })[e.id](n, e);
    return '<section class="folha etapa">' +
      '<a class="voltar" href="#/n/' + n.id + '">' + esc(n.nome) + '</a>' +
      '<p class="e-quando">Dia ' + e.dia + ', ' + fmt(dataDoDia(n, e.dia)) + '</p>' +
      '<h1 class="titulo">' + esc(e.nome) + '</h1>' + corpo + proxima(n, e) + '</section>';
  }

  function etEntrevista(n, e) {
    var q = 0;
    return '<p class="lead">Quem faz é o gestor direto, com o RH junto. De 30 a 40 minutos. Hoje você não fala da empresa: descobre o que ' + primeiroNome(n) + ' traz.</p>' +
      '<blockquote class="fala"><p>' + esc(PC.entrevista.abertura) + '</p><cite>Diga com estas palavras ou com as suas.</cite></blockquote>' +
      PC.entrevista.blocos.map(function (b) {
        return '<fieldset class="bloco"><legend>' + esc(b.titulo) + '</legend>' +
          b.perguntas.map(function (p) { q++; return texto('entrevista.q' + q, p, n, 3); }).join('') + '</fieldset>';
      }).join('') +
      g(n, '<fieldset class="bloco destaque"><legend>Entregue a missão hoje</legend><p>Ele sai do primeiro dia sabendo de tudo. Diga com todas as letras:</p>') +
      '<blockquote class="fala"><p>Os primeiros 30 dias são para você se ambientar: conhecer a equipe, a rotina e tirar todas as dúvidas. No dia ' + fmt(dataDoDia(n, 60)) + ', o seu dia 60, você apresenta para a equipe tudo o que aprendeu antes de chegar aqui e o que viu aqui dentro.</p></blockquote>' +
      '<blockquote class="fala"><p>' + esc(PC.missao) + '</p></blockquote>' +
      g(n, '<p>Depois, leia o termo de alinhamento junto com ele: a missão fica por escrito, com a data.</p></fieldset>') +
      '<fieldset class="bloco"><legend>Suas anotações</legend>' +
      PC.entrevista.anotacoes.map(function (a) { return texto('entrevista.' + a.k, g(n, a.rotulo), n, 2); }).join('') + '</fieldset>' +
      concluir(n, e, 'Marcar a entrevista como feita');
  }

  function linhasTermo(n) {
    var L = [
      [1, 30, '<strong>Ambientação.</strong> Conheça a equipe, a rotina e os problemas, e tire todas as suas dúvidas. ' + (n.padrinho ? esc(n.padrinho) + ' é' : 'Seu padrinho é') + ' a pessoa a quem você pergunta tudo.'],
      [30, 30, 'Primeira conversa com ' + (n.gestor ? esc(n.gestor) : 'o seu gestor') + ': como está sendo.'],
      [31, 59, '<strong>Preparação.</strong> Você já conhece a missão desde o primeiro dia. Agora monta a sua apresentação e conversa com os colegas.'],
      [60, 60, '<strong>A sua missão:</strong> você apresenta para a equipe o que aprendeu antes de chegar aqui e o que já viu aqui dentro. Pode ser uma apresentação, uma reunião, uma demonstração prática ou um treino.'],
      [75, 75, 'Se for preciso, você ajusta e apresenta de novo.'],
      [85, 85, 'Conversa final sobre a sua continuidade na empresa.']
    ];
    return L.map(function (l) {
      var q = l[0] === l[1] ? 'Dia ' + l[0] + '<small>' + fmt(dataDoDia(n, l[0])) + '</small>' : 'Dias ' + l[0] + ' a ' + l[1] + '<small>' + fmtCurto(dataDoDia(n, l[0])) + ' a ' + fmtCurto(dataDoDia(n, l[1])) + '</small>';
      return '<tr><th>' + q + '</th><td>' + l[2] + '</td></tr>';
    }).join('');
  }
  function docTermo(n) {
    return '<article class="doc" id="doc-termo">' +
      '<header class="doc-cab"><h2>Termo de alinhamento de expectativas</h2>' +
      '<dl><div><dt>Nome</dt><dd>' + esc(n.nome) + '</dd></div><div><dt>Cargo</dt><dd>' + esc(n.cargo || '') + '</dd></div>' +
      '<div><dt>Início</dt><dd>' + fmt(lerData(n.inicio)) + '</dd></div><div><dt>Gestor direto</dt><dd>' + esc(n.gestor || '') + '</dd></div>' +
      '<div><dt>Padrinho na equipe</dt><dd>' + esc(n.padrinho || '') + '</dd></div></dl></header>' +
      g(n, '<p class="doc-abre">Seja bem-vindo. Aqui ninguém só é recebido: quem chega também contribui. Estes são os seus próximos 90 dias.</p>') +
      '<div class="doc-caixa"><h3>Sua missão começa hoje</h3><p>No dia <strong>' + fmt(dataDoDia(n, 60)) + '</strong>, o seu dia 60, você apresenta para a equipe tudo o que aprendeu antes de chegar aqui e o que viu aqui dentro. Até lá: 30 dias para se ambientar e 30 dias para preparar.</p></div>' +
      '<table class="doc-tabela">' + linhasTermo(n) + '</table>' +
      '<p class="doc-missao">' + esc(PC.missao) + '</p>' +
      '<div class="doc-duas"><div><h3>O que esperamos de você</h3><p>Iniciativa para perguntar, cumprir o que combinou e a apresentação no prazo.</p></div>' +
      '<div><h3>O que você pode esperar de nós</h3><p>Respostas, um padrinho disponível e conversas francas nos dias 30, 60 e 85.</p></div></div>' +
      '<p class="doc-lei">Este período acontece dentro do contrato de experiência, registrado em carteira desde o primeiro dia.</p>' +
      '<div class="assinaturas"><span>Colaborador</span><span>Gestor</span></div></article>';
  }
  function etTermo(n, e) {
    return '<p class="lead">Leia junto com ' + primeiroNome(n) + ' no primeiro dia, imprima duas vias e os dois assinam. É aqui que a missão fica por escrito, com a data da apresentação.</p>' +
      docTermo(n) +
      '<div class="acoes-doc"><button class="botao claro" data-a="imprimir" data-doc="doc-termo">Imprimir o termo</button></div>' +
      concluir(n, e, 'Termo assinado pelos dois');
  }

  function etConversa30(n, e) {
    return '<p class="lead">Uma conversa curta e franca: como está sendo para ' + primeiroNome(n) + ' e o que você já viu. Antes, pergunte ao padrinho.</p>' +
      tabelaAcomp(n, 30) + concluir(n, e, 'Conversa do dia 30 feita');
  }

  function textoGuia(n) {
    var data = fmt(dataDoDia(n, 60));
    return 'Sua missão: apresentação para a equipe no dia ' + data + '.\n' +
      'Tempo: de 15 a 30 minutos. Formato: você escolhe (slides, reunião, demonstração prática ou treino com a equipe).\n\n' +
      PC.guia.map(function (g, i) { return (i + 1) + '. ' + g.t + ': ' + g.d; }).join('\n') +
      '\n\nDica: ' + PC.guiaDica;
  }
  function etGuia(n, e) {
    return g(n, '<p class="lead">Ele recebeu a missão no primeiro dia. Hoje acaba a ambientação e começa a preparação: entregue o roteiro da apresentação. A data: <strong>') + fmt(dataDoDia(n, 60)) + '</strong>.</p>' +
      '<article class="doc" id="doc-guia"><header class="doc-cab"><h2>Guia da apresentação do dia 60</h2>' +
      '<p>Para ' + esc(n.nome) + '. Apresentação em ' + fmt(dataDoDia(n, 60)) + ', de 15 a 30 minutos, no formato que você escolher.</p></header>' +
      '<ol class="guia">' + PC.guia.map(function (g) { return '<li><strong>' + esc(g.t) + '</strong><span>' + esc(g.d) + '</span></li>'; }).join('') + '</ol>' +
      '<p class="doc-missao">' + esc(PC.guiaDica) + '</p></article>' +
      '<div class="acoes-doc"><button class="botao claro" data-a="copiar-guia">Copiar o texto</button>' +
      '<button class="botao claro" data-a="whats-guia">Enviar pelo WhatsApp</button>' +
      '<button class="botao claro" data-a="imprimir" data-doc="doc-guia">Imprimir</button></div>' +
      concluir(n, e, 'Guia entregue');
  }

  function etAlerta45(n, e) {
    var r = pegar(n, 'alerta45.falou');
    var alerta = r === 'nao' ? g(n, '<div class="sinal"><h3>Sinal vermelho</h3><p>Faltam 15 dias e ele ainda não se mexeu. Não cobre a apresentação pronta: pergunte qual é o tema e com quem ele vai conversar esta semana. Anote o que ele respondeu. Se nada mudar até o dia 60, a resposta já está dada.</p></div>') : '';
    return g(n, '<p class="lead">Não pergunte a ele. Pergunte ao padrinho e a dois colegas.</p>') +
      '<fieldset class="bloco"><legend>' + primeiroNome(n) + ' já falou da apresentação com alguém da equipe?</legend>' +
      '<div class="escolha">' +
      '<label><input type="radio" name="alerta45.falou" value="sim" data-k="alerta45.falou"' + (r === 'sim' ? ' checked' : '') + '><span>Sim, já está preparando</span></label>' +
      '<label><input type="radio" name="alerta45.falou" value="nao" data-k="alerta45.falou"' + (r === 'nao' ? ' checked' : '') + '><span>Não, ninguém ouviu falar</span></label></div>' +
      alerta + texto('alerta45.nota', 'O que você ouviu', n, 3) + '</fieldset>' +
      concluir(n, e, 'Preparação conferida');
  }

  function fichasMedia(n) {
    var f = n.fichas || [];
    var todas = [];
    f.forEach(function (x) { (x.notas || []).forEach(function (v) { todas.push(v); }); });
    return media(todas);
  }
  function etApresentacao(n, e) {
    var f = n.fichas || [];
    var res = pegar(n, 'apresentacao.resultado');
    var fichasHtml = f.map(function (x, i) {
      return '<li class="ficha"><div class="f-cab"><b>Colega ' + (i + 1) + '</b><span>média ' + fmtMedia(media(x.notas || [])) + '</span>' +
        '<button class="link perigo" data-a="tirar-ficha" data-i="' + i + '">Tirar</button></div>' +
        '<ol class="criterios">' + PC.fichaEquipe.map(function (p, j) { return '<li><span>' + esc(g(n, p)) + '</span>' + notas('fichas.' + i + '.notas.' + j, n) + '</li>'; }).join('') + '</ol>' +
        texto('fichas.' + i + '.adotar', g(n, 'O que vamos adotar do que ele trouxe'), n, 2) +
        texto('fichas.' + i + '.conselho', g(n, 'Um conselho para ele'), n, 2) + '</li>';
    }).join('');
    var segunda = res === 'fraca' ? '<div class="fala-bloco"><h3>Diga logo depois</h3><p>"Sua apresentação ficou abaixo do que você pode entregar, e eu vou ser direto com você por isso. O que faltou: <em>' + (esc(val(n, 'apresentacao.faltou')) || 'preencha ao lado') + '</em>. Você tem até ' + fmt(dataDoDia(n, 75)) + ' para apresentar de novo. O que eu espero ver: <em>' + (esc(val(n, 'apresentacao.espera')) || 'preencha ao lado') + '</em>. Quer ajuda de quem?"</p></div>' +
      texto('apresentacao.faltou', 'O que faltou', n, 2) + texto('apresentacao.espera', 'O que você espera ver na segunda', n, 2) : '';
    return '<p class="lead">' + primeiroNome(n) + ' apresenta. Cada colega preenche a ficha sozinho, sem assinar. Depois, você lança as fichas aqui.</p>' +
      '<div class="acoes-doc"><button class="botao claro" data-a="imprimir-ficha">Imprimir fichas em branco para a equipe</button></div>' +
      '<h2 class="sub">Fichas da equipe <span>' + f.length + (f.length === 1 ? ' ficha' : ' fichas') + ', média ' + fmtMedia(fichasMedia(n)) + '</span></h2>' +
      (fichasHtml ? '<ol class="fichas">' + fichasHtml + '</ol>' : '') +
      '<button class="botao claro" data-a="nova-ficha">Lançar a ficha de um colega</button>' +
      '<h2 class="sub">Como foi a missão</h2>' +
      '<div class="escolha">' +
      '<label><input type="radio" name="apresentacao.resultado" value="boa" data-k="apresentacao.resultado"' + (res === 'boa' ? ' checked' : '') + '><span>Cumpriu a missão</span></label>' +
      '<label><input type="radio" name="apresentacao.resultado" value="fraca" data-k="apresentacao.resultado"' + (res === 'fraca' ? ' checked' : '') + '><span>Ficou fraca: segunda chance no dia 75</span></label>' +
      '<label><input type="radio" name="apresentacao.resultado" value="nada" data-k="apresentacao.resultado"' + (res === 'nada' ? ' checked' : '') + '><span>Não apresentou</span></label></div>' +
      (res === 'nada' ? g(n, '<div class="sinal"><h3>Missão não cumprida</h3><p>Ele teve 60 dias e um prazo claro desde o primeiro dia. Isso já diz muito sobre compromisso. Leve para a conversa de decisão.</p></div>') : '') +
      segunda +
      '<h2 class="sub">Avaliação do dia 60</h2>' + tabelaAcomp(n, 60) +
      concluir(n, e, 'Missão do dia 60 registrada');
  }

  function etSegunda(n, e) {
    var r = pegar(n, 'segunda.resultado');
    return '<p class="lead">Uma chance só. Ou ' + primeiroNome(n) + ' melhora, ou esse resultado já é a resposta.</p>' +
      '<div class="fala-bloco"><h3>O que você combinou no dia 60</h3><p>Faltou: ' + (esc(val(n, 'apresentacao.faltou')) || 'não anotado') + '<br>Você espera ver: ' + (esc(val(n, 'apresentacao.espera')) || 'não anotado') + '</p></div>' +
      '<div class="escolha">' +
      '<label><input type="radio" name="segunda.resultado" value="boa" data-k="segunda.resultado"' + (r === 'boa' ? ' checked' : '') + '><span>Melhorou e cumpriu</span></label>' +
      '<label><input type="radio" name="segunda.resultado" value="fraca" data-k="segunda.resultado"' + (r === 'fraca' ? ' checked' : '') + '><span>Continuou fraca</span></label></div>' +
      texto('segunda.nota', 'O que mudou da primeira para a segunda', n, 3) +
      concluir(n, e, 'Segunda apresentação registrada');
  }

  function resultadoMissao(n) {
    var r = pegar(n, 'apresentacao.resultado'), s = pegar(n, 'segunda.resultado');
    if (r === 'boa') return 'cumpriu no dia 60';
    if (r === 'nada') return 'não apresentou';
    if (r === 'fraca') return s === 'boa' ? 'cumpriu na segunda chance' : s === 'fraca' ? 'fraca nas duas vezes' : 'fraca, segunda chance pendente';
    return 'ainda não registrada';
  }
  function mediaCol(n, col) {
    var v = []; for (var i = 0; i < PC.criterios.length; i++) v.push(pegar(n, 'acomp.' + col + '.c' + i));
    return media(v);
  }
  function etDecisao(n, e) {
    var r = pegar(n, 'decisao.resultado');
    var resumo = '<dl class="resumo">' +
      '<div><dt>Avaliação dia 30</dt><dd>' + fmtMedia(mediaCol(n, 30)) + '</dd></div>' +
      '<div><dt>Avaliação dia 60</dt><dd>' + fmtMedia(mediaCol(n, 60)) + '</dd></div>' +
      '<div><dt>Avaliação dia 85</dt><dd>' + fmtMedia(mediaCol(n, 85)) + '</dd></div>' +
      '<div><dt>Nota da equipe</dt><dd>' + fmtMedia(fichasMedia(n)) + '</dd></div>' +
      '<div class="largo"><dt>A missão</dt><dd>' + resultadoMissao(n) + '</dd></div>' +
      (pegar(n, 'alerta45.falou') === 'nao' ? '<div class="largo alerta"><dt>Dia 45</dt><dd>sinal vermelho: não estava preparando</dd></div>' : '') + '</dl>';
    var fala = '';
    if (r === 'fica') fala = '<div class="fala-bloco"><h3>Diga assim</h3><p>"Nesses 85 dias você mostrou <em>' + (esc(val(n, 'decisao.mostrou')) || '...') + '</em>. A equipe já adotou <em>' + (esc(val(n, 'decisao.adotou')) || '...') + '</em>. Você continua com a gente. A partir de agora, o que eu espero de você é <em>' + (esc(val(n, 'decisao.espera')) || '...') + '</em>."</p></div>' +
      texto('decisao.mostrou', g(n, 'O que ele mostrou'), n, 2) + texto('decisao.adotou', 'O que a equipe adotou', n, 2) + texto('decisao.espera', 'O que você espera daqui em diante', n, 2);
    if (r === 'sai') fala = '<div class="fala-bloco"><h3>Diga assim</h3><p>"Combinamos uma missão no primeiro dia, e o resultado foi <em>' + (esc(val(n, 'decisao.resultadoTexto')) || resultadoMissao(n)) + '</em>. Pelo que vimos, este não é o lugar certo para você agora. O contrato de experiência termina em ' + fmt(dataDoDia(n, 90)) + ', como prevê a lei. Obrigado pelo que você trouxe: <em>' + (esc(val(n, 'decisao.obrigado')) || '...') + '</em>."</p></div>' +
      texto('decisao.resultadoTexto', 'Como foi a missão, nas suas palavras', n, 2) + texto('decisao.obrigado', g(n, 'O que ele trouxe de bom'), n, 2) +
      '<p class="nota">' + esc(PC.aviso) + '</p>';
    return '<p class="lead">Decida com prova, não com impressão. O contrato termina em <strong>' + fmt(dataDoDia(n, 90)) + '</strong>: a conversa acontece antes, com folga.</p>' +
      '<h2 class="sub">Avaliação do dia 85</h2>' + tabelaAcomp(n, 85) +
      '<h2 class="sub">Tudo o que você tem</h2>' + resumo +
      '<h2 class="sub">A decisão</h2><div class="escolha">' +
      '<label><input type="radio" name="decisao.resultado" value="fica" data-k="decisao.resultado"' + (r === 'fica' ? ' checked' : '') + '><span>Fica na equipe</span></label>' +
      '<label><input type="radio" name="decisao.resultado" value="sai" data-k="decisao.resultado"' + (r === 'sai' ? ' checked' : '') + '><span>Sai ao fim do contrato</span></label></div>' +
      fala + concluir(n, e, 'Decisão comunicada');
  }

  function etFim(n) {
    var r = pegar(n, 'decisao.resultado');
    return '<p class="lead">O contrato de experiência termina em <strong>' + fmt(dataDoDia(n, 90)) + '</strong>.</p>' +
      '<p>' + (r === 'fica' ? primeiroNome(n) + g(n, ' fica na equipe. O que ele trouxe já faz parte de vocês.') : r === 'sai' ? 'Decisão registrada: ' + primeiroNome(n) + ' sai ao fim do contrato.' : 'A decisão ainda não foi registrada. Faça a conversa de decisão antes desta data.') + '</p>' +
      '<p class="nota">' + esc(PC.aviso) + '</p>' +
      '<button class="botao claro" data-a="arquivar">' + (n.arquivado ? 'Voltar para o quadro' : 'Arquivar ' + primeiroNome(n)) + '</button>';
  }

  /* ---------- painel: a lista de todos ---------- */
  var painel = { filtro: 'ativos', busca: '', ordem: 'dia' };
  function fase(n) {
    var d = diaAtual(n), dec = pegar(n, 'decisao.resultado'), r = pegar(n, 'apresentacao.resultado');
    if (n.arquivado || d > 90) return { t: dec === 'fica' ? 'Efetivado' : dec === 'sai' ? 'Desligado' : 'Encerrado', k: 'fim' };
    if (d < 1) return { t: 'Começa em ' + fmtCurto(lerData(n.inicio)), k: 'antes' };
    if (d <= 30) return { t: 'Ambientação', k: 'amb' };
    if (d < 60) return { t: 'Preparando a missão', k: 'prep' };
    if (d <= 75 && r === 'fraca') return { t: 'Segunda chance', k: 'missao' };
    if (d < 85 && !dec) return { t: d === 60 || !r ? 'Missão' : 'Rumo à decisão', k: 'missao' };
    return { t: dec === 'fica' ? 'Fica' : dec === 'sai' ? 'Sai no dia 90' : 'Decisão', k: 'decisao' };
  }
  function proximoPasso(n) {
    var es = etapasDe(n);
    for (var i = 0; i < es.length; i++) { var s = situacao(n, es[i]); if (s !== 'feito' && es[i].id !== 'fim') return es[i]; }
    return null;
  }
  function atrasos(n) { return etapasDe(n).filter(function (e) { return e.id !== 'fim' && situacao(n, e) === 'atrasado'; }).length; }
  function trilhaNotas(n) {
    var v = [30, 60, 85].map(function (c) { return mediaCol(n, c); });
    var feitas = v.filter(function (x) { return x != null; });
    if (!feitas.length) return '<span class="apagado">sem notas</span>';
    var seta = feitas.length > 1 ? (feitas[feitas.length - 1] > feitas[0] + 0.05 ? ' sobe' : feitas[feitas.length - 1] < feitas[0] - 0.05 ? ' desce' : '') : '';
    return '<span class="evolucao' + seta + '">' + v.map(function (x, i) {
      return '<span class="ev-col" title="Dia ' + [30, 60, 85][i] + ': ' + fmtMedia(x) + '"><i style="height:' + (x == null ? 0 : x / 5 * 100) + '%"></i></span>';
    }).join('') + '<b>' + fmtMedia(feitas[feitas.length - 1]) + '</b></span>';
  }
  function linhasPainel() {
    var b = painel.busca.toLowerCase();
    var lista = estado.novatos.filter(function (n) {
      if (painel.filtro === 'ativos' && n.arquivado) return false;
      if (painel.filtro === 'atrasados' && (n.arquivado || !atrasos(n))) return false;
      if (painel.filtro === 'arquivados' && !n.arquivado) return false;
      if (b && ((n.nome || '') + ' ' + (n.cargo || '') + ' ' + (n.gestor || '')).toLowerCase().indexOf(b) < 0) return false;
      return true;
    });
    var o = painel.ordem;
    lista.sort(function (a, c) {
      if (o === 'nome') return (a.nome || '').localeCompare(c.nome || '');
      if (o === 'cargo') return (a.cargo || '').localeCompare(c.cargo || '') || (a.nome || '').localeCompare(c.nome || '');
      if (o === 'atraso') return atrasos(c) - atrasos(a) || diaAtual(c) - diaAtual(a);
      return diaAtual(c) - diaAtual(a);
    });
    return lista;
  }
  function telaPainel() {
    var ativos = estado.novatos.filter(function (n) { return !n.arquivado; });
    var comAtraso = ativos.filter(function (n) { return atrasos(n) > 0; }).length;
    var cumpriram = estado.novatos.filter(function (n) { var r = resultadoMissao(n); return r.indexOf('cumpriu') === 0; }).length;
    var ficaram = estado.novatos.filter(function (n) { return pegar(n, 'decisao.resultado') === 'fica'; }).length;
    var sairam = estado.novatos.filter(function (n) { return pegar(n, 'decisao.resultado') === 'sai'; }).length;
    var porFase = { amb: 0, prep: 0, missao: 0, decisao: 0 };
    ativos.forEach(function (n) { var k = fase(n).k; if (porFase[k] != null) porFase[k]++; });
    var total = ativos.length || 1;

    var lista = linhasPainel();
    var linhas = lista.map(function (n) {
      var f = fase(n), p = proximoPasso(n), at = atrasos(n), d = diaAtual(n);
      var prog = Math.max(0, Math.min(90, d)) / 90 * 100;
      return '<tr class="' + (at ? 'tem-atraso' : '') + '">' +
        '<td data-r="Contratado"><a href="#/n/' + n.id + '"><strong>' + esc(n.nome) + '</strong></a><span class="sub-cel">' + esc(n.cargo || 'sem função') + '</span></td>' +
        '<td data-r="Gestor">' + esc(n.gestor || '') + '</td>' +
        '<td data-r="Fase"><span class="fase ' + f.k + '">' + esc(f.t) + '</span></td>' +
        '<td data-r="Andamento"><span class="prog"><i style="width:' + prog.toFixed(1) + '%"></i></span><span class="sub-cel">' + (d < 1 ? 'não começou' : d > 90 ? 'concluído' : 'dia ' + d + ' de 90') + '</span></td>' +
        '<td data-r="Próximo passo">' + (p && !n.arquivado ? '<a href="#/n/' + n.id + '/' + p.id + '">' + esc(p.nome) + '</a><span class="sub-cel">' + (situacao(n, p) === 'atrasado' ? '<em class="atraso">atrasado, ' + fmtCurto(dataDoDia(n, p.dia)) + '</em>' : fmtCurto(dataDoDia(n, p.dia))) + '</span>' : '<span class="apagado">nada pendente</span>') + '</td>' +
        '<td data-r="Notas 30, 60, 85">' + trilhaNotas(n) + '</td>' +
        '<td data-r="Equipe">' + fmtMedia(fichasMedia(n)).replace('sem nota', '<span class="apagado">sem fichas</span>') + '</td>' +
        '<td data-r="Missão">' + esc(resultadoMissao(n)) + '</td></tr>';
    }).join('');

    var filtros = [['ativos', 'Em experiência', ativos.length], ['atrasados', 'Com atraso', comAtraso], ['arquivados', 'Arquivados', estado.novatos.length - ativos.length], ['todos', 'Todos', estado.novatos.length]];
    var ordens = [['dia', 'Mais adiantados'], ['nome', 'Nome'], ['cargo', 'Função'], ['atraso', 'Mais atrasos']];

    return '<section class="painel">' +
      '<div class="pa-cab"><h1 class="titulo">Painel</h1><button class="botao claro" data-a="csv">Baixar planilha</button></div>' +
      '<div class="pa-numeros">' +
      '<div><b>' + ativos.length + '</b><span>em experiência</span></div>' +
      '<div class="' + (comAtraso ? 'alerta' : '') + '"><b>' + comAtraso + '</b><span>com passo atrasado</span></div>' +
      '<div><b>' + cumpriram + '</b><span>cumpriram a missão</span></div>' +
      '<div><b>' + ficaram + '<small> / ' + sairam + '</small></b><span>ficaram / saíram</span></div></div>' +
      '<div class="pa-fases" aria-label="Pessoas por fase">' +
      [['amb', 'Ambientação', 'dias 1 a 30'], ['prep', 'Preparando a missão', 'dias 31 a 59'], ['missao', 'Missão', 'dias 60 a 84'], ['decisao', 'Decisão', 'dias 85 a 90']].map(function (x) {
        return '<div class="pf ' + x[0] + '" style="flex-grow:' + Math.max(porFase[x[0]], 0.0001) + '"><b>' + porFase[x[0]] + '</b><span>' + x[1] + '<small>' + x[2] + '</small></span></div>';
      }).join('') + '</div>' +
      (ativos.length ? '' : '<p class="nota">Ninguém em experiência agora.</p>') +
      '<div class="pa-ferramentas">' +
      '<div class="filtros" role="group" aria-label="Mostrar">' + filtros.map(function (f) { return '<button data-a="filtro" data-v="' + f[0] + '" class="' + (painel.filtro === f[0] ? 'on' : '') + '">' + f[1] + ' <span>' + f[2] + '</span></button>'; }).join('') + '</div>' +
      '<label class="busca"><span class="sr">Buscar</span><input type="search" id="busca" placeholder="Buscar por nome, função ou gestor" value="' + esc(painel.busca) + '"></label>' +
      '<label class="ordem">Ordenar <select id="ordem">' + ordens.map(function (o) { return '<option value="' + o[0] + '"' + (painel.ordem === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>' +
      (lista.length ? '<div class="tabela-rolagem"><table class="pa-tabela"><thead><tr><th>Contratado</th><th>Gestor</th><th>Fase</th><th>Andamento</th><th>Próximo passo</th><th>Notas 30, 60, 85</th><th>Equipe</th><th>Missão</th></tr></thead><tbody>' + linhas + '</tbody></table></div>'
        : '<p class="nota">Ninguém nesta lista.' + (estado.novatos.length ? '' : ' <a href="#/novo">Cadastre o primeiro contratado.</a>') + '</p>') +
      '</section>';
  }
  function baixarCsv() {
    var cab = ['Nome', 'Função', 'Gestor', 'Padrinho', 'Início', 'Dia', 'Fase', 'Próximo passo', 'Passos atrasados', 'Nota dia 30', 'Nota dia 60', 'Nota dia 85', 'Nota da equipe', 'Missão', 'Decisão'];
    var num = function (x) { return x == null ? '' : x.toFixed(1).replace('.', ','); };
    var linhas = estado.novatos.map(function (n) {
      var p = proximoPasso(n);
      return [n.nome, n.cargo, n.gestor, n.padrinho, fmt(lerData(n.inicio)), diaAtual(n), fase(n).t, p ? p.nome : '', atrasos(n),
        num(mediaCol(n, 30)), num(mediaCol(n, 60)), num(mediaCol(n, 85)), num(fichasMedia(n)), resultadoMissao(n), pegar(n, 'decisao.resultado') || ''];
    });
    var csv = [cab].concat(linhas).map(function (l) { return l.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'protocolo-de-chegada-painel.csv'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    avisar('Planilha baixada.');
  }

  function telaComo() {
    var marcos = PC.etapas.filter(function (e) { return !e.condicional || true; }).map(function (e) {
      return '<li><b>Dia ' + e.dia + '</b><span><strong>' + esc(e.nome) + '.</strong> ' + esc(e.resumo) + '</span></li>';
    }).join('');
    return '<section class="folha estreita">' +
      '<h1 class="titulo">Como funciona</h1>' +
      '<p class="lead">Nas Forças Especiais, quem chegava novo passava por uma entrevista no primeiro dia e ouvia a missão: 30 dias para se enturmar e, no dia 60, ensinar à equipe tudo o que aprendeu. Em 90 dias, todos sabiam quem ele era. Este app leva o mesmo método para o contrato de experiência.</p>' +
      '<ol class="como">' + marcos + '</ol>' +
      '<p class="nota">' + esc(PC.aviso) + '</p>' +
      '<h2 class="sub">Seus dados</h2>' +
      '<p>Tudo fica salvo só neste aparelho e neste navegador. Para não perder nada, ou para passar para outro computador, exporte uma cópia.</p>' +
      '<div class="acoes-doc"><button class="botao claro" data-a="exportar">Exportar uma cópia</button>' +
      '<label class="botao claro arquivo">Importar uma cópia<input type="file" accept="application/json" data-a="importar" hidden></label></div>' +
      '</section>';
  }

  /* ---------- impressão ---------- */
  function imprimir(html) {
    var box = document.getElementById('impressao');
    box.innerHTML = html;
    document.body.classList.add('imprimindo');
    setTimeout(function () { window.print(); }, 50);
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('imprimindo'); document.getElementById('impressao').innerHTML = ''; });
  function fichaEmBranco(n) {
    var uma = '<article class="doc ficha-branca"><header class="doc-cab"><h2>Ficha da equipe</h2><p>Apresentação de ' + esc(n.nome) + ', ' + fmt(dataDoDia(n, 60)) + '. Preencha sozinho. Não precisa assinar.</p></header>' +
      '<table class="doc-tabela notas-tab"><tr><th></th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>' +
      PC.fichaEquipe.map(function (p) { return '<tr><th>' + esc(g(n, p)) + '</th><td></td><td></td><td></td><td></td><td></td></tr>'; }).join('') + '</table>' +
      g(n, '<p class="linha-escrever">O que vamos adotar do que ele trouxe</p><p class="linha-escrever">Um conselho para ele</p></article>');
    return uma + uma;
  }

  /* ---------- rotas ---------- */
  function rota() {
    var h = location.hash.replace(/^#\/?/, '').split('/');
    var html, nomeRota = 'quadro';
    if (h[0] === 'novo') { html = telaNovo(); nomeRota = 'novo'; }
    else if (h[0] === 'como') { html = telaComo(); nomeRota = 'como'; }
    else if (h[0] === 'painel') { html = telaPainel(); nomeRota = 'painel'; }
    else if (h[0] === 'n') {
      var n = acharNovato(h[1]);
      if (!n) html = '<section class="folha estreita"><h1 class="titulo">Contratado não encontrado</h1><p>Ele pode ter sido excluído ou estar salvo em outro aparelho.</p><a class="botao" href="#/">Ir para o quadro</a></section>';
      else if (h[2] === 'editar') html = telaEditar(n);
      else if (h[2] && etapa(h[2])) html = telaEtapa(n, etapa(h[2]));
      else html = telaNovato(n);
    } else html = telaQuadro();
    app.innerHTML = html;
    document.querySelectorAll('.menu a').forEach(function (a) { a.classList.toggle('ativo', a.getAttribute('data-rota') === nomeRota); });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', rota);

  function atual() {
    var h = location.hash.replace(/^#\/?/, '').split('/');
    return h[0] === 'n' ? acharNovato(h[1]) : null;
  }

  /* ---------- eventos ---------- */
  app.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, d = {};
    new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
    if (f.id === 'form-novo') {
      var n = { id: id(), nome: d.nome, cargo: d.cargo, trato: d.trato || 'ele', inicio: d.inicio, gestor: d.gestor, padrinho: d.padrinho, feitos: {}, criado: new Date().toISOString() };
      estado.novatos.push(n); salvar();
      location.hash = '#/n/' + n.id;
      avisar('Os 90 dias de ' + d.nome.split(' ')[0] + ' estão montados.');
    }
    if (f.id === 'form-editar') {
      var m = atual(); if (!m) return;
      ['nome', 'cargo', 'trato', 'inicio', 'gestor', 'padrinho'].forEach(function (k) { m[k] = d[k]; });
      salvar(); location.hash = '#/n/' + m.id; avisar('Dados salvos.');
    }
  });

  function guardarCampo(el) {
    var n = atual(); if (!n || !el.getAttribute('data-k')) return false;
    var v = el.value;
    if (el.hasAttribute('data-num')) v = Number(v);
    pôr(n, el.getAttribute('data-k'), v);
    salvar();
    return true;
  }
  app.addEventListener('input', function (ev) {
    if (ev.target.id === 'busca') { painel.busca = ev.target.value; var pos = ev.target.selectionStart; rota(); var i = document.getElementById('busca'); i.focus(); i.setSelectionRange(pos, pos); return; }
    if (ev.target.tagName === 'TEXTAREA') guardarCampo(ev.target);
  });
  app.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.getAttribute('data-a') === 'importar') return importar(el);
    if (el.id === 'ordem') { painel.ordem = el.value; rota(); return; }
    if (el.type === 'radio' && guardarCampo(el)) {
      var k = el.getAttribute('data-k');
      if (['alerta45.falou', 'apresentacao.resultado', 'decisao.resultado'].indexOf(k) > -1) {
        var y = window.scrollY; rota(); window.scrollTo(0, y);
      }
    }
  });

  app.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b || b.tagName === 'INPUT') return;
    var a = b.getAttribute('data-a'), n = atual(), y = window.scrollY;
    if (a === 'feito' && n) {
      n.feitos = n.feitos || {};
      var e = b.getAttribute('data-e');
      if (n.feitos[e]) delete n.feitos[e]; else { n.feitos[e] = new Date().toISOString(); avisar('Marcado como feito.'); }
      salvar(); rota(); window.scrollTo(0, y);
    }
    if (a === 'editar' && n) location.hash = '#/n/' + n.id + '/editar';
    if (a === 'arquivar' && n) { n.arquivado = !n.arquivado; salvar(); location.hash = '#/'; avisar(n.arquivado ? n.nome + ' foi para os arquivados.' : n.nome + ' voltou para o quadro.'); }
    if (a === 'excluir' && n) {
      if (confirm('Excluir ' + n.nome + ' e todas as fichas dele? Isso não tem volta.')) {
        estado.novatos = estado.novatos.filter(function (x) { return x !== n; }); salvar(); location.hash = '#/'; avisar('Contratado excluído.');
      }
    }
    if (a === 'nova-ficha' && n) { n.fichas = n.fichas || []; n.fichas.push({ notas: [] }); salvar(); rota(); window.scrollTo(0, y); avisar('Ficha do colega ' + n.fichas.length + ' aberta.'); }
    if (a === 'tirar-ficha' && n) {
      if (confirm('Tirar esta ficha?')) { n.fichas.splice(+b.getAttribute('data-i'), 1); salvar(); rota(); window.scrollTo(0, y); }
    }
    if (a === 'imprimir') { var d = document.getElementById(b.getAttribute('data-doc')); if (d) imprimir(d.outerHTML); }
    if (a === 'imprimir-ficha' && n) imprimir(fichaEmBranco(n));
    if (a === 'copiar-guia' && n) {
      var t = textoGuia(n);
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { avisar('Texto do guia copiado.'); }, function () { avisar('Não deu para copiar. Selecione o texto e copie.'); });
    }
    if (a === 'whats-guia' && n) window.open('https://wa.me/?text=' + encodeURIComponent(textoGuia(n)), '_blank', 'noopener');
    if (a === 'exportar') exportar();
    if (a === 'csv') baixarCsv();
    if (a === 'filtro') { painel.filtro = b.getAttribute('data-v'); rota(); }
  });

  function exportar() {
    var blob = new Blob([JSON.stringify(estado, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    var h = hoje();
    a.href = URL.createObjectURL(blob);
    a.download = 'protocolo-de-chegada-' + h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0') + '.json';
    a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    avisar('Cópia exportada.');
  }
  function importar(input) {
    var f = input.files && input.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!d || !Array.isArray(d.novatos)) throw new Error();
        if (!confirm('Juntar os ' + d.novatos.length + ' contratados da cópia com os que já estão aqui?')) return;
        d.novatos.forEach(function (x) { if (!acharNovato(x.id)) estado.novatos.push(x); });
        salvar(); location.hash = '#/'; rota(); avisar('Cópia importada.');
      } catch (e) { avisar('Esse arquivo não é uma cópia do Protocolo de Chegada.'); }
    };
    r.readAsText(f);
  }

  rota();
})();
