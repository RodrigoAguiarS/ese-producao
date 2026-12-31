'use strict';
// Todo texto vindo de arquivos ou do YouTube e do Instagram (inclusive comentários de terceiros) entra por textContent, nunca como HTML.

const TOKEN = document.querySelector('meta[name=token]').content;
const FUSO = 'America/Fortaleza';
const $ = sel => document.querySelector(sel);
// Guardado uma vez: na Visão geral a leitura do YouTube fica dentro de #conteudo, que é esvaziado ao trocar de canal.
const leituraYoutube = $('#leitura-youtube'), textoLeitura = $('#ultima');
const SITUACOES = {
  pronto: ['Sem registro de envio', 'serie', '●'], incompleto: ['Faltam materiais', 'serio', '▲'],
  agendado: ['Agendado', 'serie', '◷'], publicado: ['Publicado', 'bom', '✓'],
  previsto: ['Publicação prevista, não confirmada', 'atencao', '?'], privado: ['Privado', 'atencao', '◐'],
  nao_listado: ['Não listado', 'atencao', '◐'], producao: ['Em produção', '', '○'], erro: ['Erro', 'critico', '✕'],
  desconhecido: ['Indisponível', 'critico', '?'], legado: ['Antigo, sem etapa de entrega', '', '○'],
};
const NO_YOUTUBE = ['agendado', 'publicado', 'previsto', 'privado', 'nao_listado', 'desconhecido'];

const estado = { canal: null, categorias: [], dados: null, filtros: {}, mes: null, rede: 'youtube', comentarios: {}, conciliacao: null, respostas: {}, sugestoes: {}, cartoes: {} };
const mensagensConexao = new Map();
const REDES = { youtube: 'YouTube', instagram: 'Instagram' };

function h(tag, attrs, ...filhos) {
  const el = tag.startsWith('svg:') ? document.createElementNS('http://www.w3.org/2000/svg', tag.slice(4))
    : document.createElement(tag);
  for (const [chave, valor] of Object.entries(attrs || {})) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (chave.startsWith('on')) el.addEventListener(chave.slice(2), valor);
    else el.setAttribute(chave, valor === true ? '' : valor);
  }
  for (const filho of filhos.flat(Infinity)) {
    if (filho === null || filho === undefined || filho === false) continue;
    el.append(filho.nodeType ? filho : document.createTextNode(String(filho)));
  }
  return el;
}

const botao = (rotulo, acao, classe = '') => h('button', { type: 'button', class: 'botao ' + classe, onclick: acao }, rotulo);
const selo = situacao => {
  const [rotulo, cor, icone] = SITUACOES[situacao] || [situacao, '', '•'];
  return h('span', { class: 'selo ' + cor }, h('i', { 'aria-hidden': 'true' }, icone), rotulo);
};
const data = (valor, hora = true) => valor ? new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO, day: '2-digit', month: '2-digit', year: 'numeric', ...(hora ? { hour: '2-digit', minute: '2-digit' } : {}),
}).format(new Date(valor)) : '—';
const diaISO = valor => new Intl.DateTimeFormat('en-CA', { timeZone: FUSO }).format(new Date(valor));
const numero = v => v === null || v === undefined ? '—' : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(v);
const duracao = s => s ? `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}` : '—';
const midia = (slug, tipo) => `/midia?canal=${encodeURIComponent(estado.canal)}&slug=${encodeURIComponent(slug)}&tipo=${tipo}`;
const todos = () => [...estado.dados.episodios, ...estado.dados.externos];
const porData = (a, b) => String(a.data || '').localeCompare(String(b.data || ''));
const fila = (situacao = 'pronto') => estado.dados.episodios.filter(e => e.situacao === situacao && !e.ignorado)
  .sort((a, b) => String(b.producao.entregue_em || '').localeCompare(String(a.producao.entregue_em || '')));
const alertaDuplicado = e => e.parecidos?.length ? h('div', { class: 'aviso' }, 'Pode já estar no YouTube: ',
  e.parecidos.map((p, i) => [i ? ', ' : '', h('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.titulo)])) : null;

async function api(caminho, corpo) {
  const resposta = await fetch(caminho, corpo ? {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Painel-Token': TOKEN }, body: JSON.stringify(corpo),
  } : undefined);
  const json = await resposta.json();
  if (!resposta.ok) throw new Error(json.erro || resposta.status);
  return json;
}

// ---- carregando -----------------------------------------------------------------------------------------------------
// Um <dialog> modal, para ficar acima também da ficha do vídeo. Só aparece se a ação demorar, para não piscar.
const carregamento = { ativos: [], atraso: null, liberar: null };
// A última ação que o usuário não mandou para o segundo plano.
const emEspera = () => carregamento.ativos.filter(i => !i.dispensado).at(-1);

// Vale só para o que está rodando agora: uma ação nova volta a mostrar o carregamento.
function dispensar() {
  carregamento.ativos.forEach(i => { i.dispensado = true; });
  desenharCarregando();
}

function desenharCarregando() {
  const caixa = $('#carregando');
  const atual = emEspera();
  if (!atual) {
    clearTimeout(carregamento.atraso);
    clearTimeout(carregamento.liberar);
    carregamento.atraso = carregamento.liberar = null;
    if (caixa.open) caixa.close();
    return;
  }
  $('#carregando-texto').textContent = atual.rotulo + '…';
  $('#carregando-detalhe').textContent = atual.detalhe || '';
  if (!caixa.open && !carregamento.atraso) {
    carregamento.atraso = setTimeout(() => {
      carregamento.atraso = null;
      if (!emEspera()) return;
      $('#carregando-fundo').hidden = true;
      caixa.showModal();
      // Ação longa (envio, render) não pode prender a tela.
      carregamento.liberar = setTimeout(() => { $('#carregando-fundo').hidden = false; }, 5000);
    }, 180);
  }
}

// Mostra o carregamento enquanto a função roda. Ela recebe o item, para atualizar o texto.
async function comCarregando(rotulo, funcao) {
  const item = { rotulo, detalhe: '', dispensado: false };
  carregamento.ativos.push(item);
  desenharCarregando();
  try { return await funcao(item); }
  finally {
    carregamento.ativos.splice(carregamento.ativos.indexOf(item), 1);
    desenharCarregando();
  }
}

// ---- tarefas ------------------------------------------------------------------------------------------------------
const tarefas = new Map();

function desenharTarefas() {
  const caixa = $('#tarefas');
  caixa.hidden = !tarefas.size;
  const ativas = [...tarefas.values()].filter(t => !['concluída', 'falhou'].includes(t.estado)).length;
  $('#tarefas-resumo').textContent = ativas ? `(${ativas} em andamento)` : '';
  $('#tarefas-lista').replaceChildren(...[...tarefas.values()].reverse().map(t => h('li', {},
    h('strong', {}, t.nome), ' — ', t.estado,
    t.erro ? h('div', { class: 'aviso erro' }, t.erro) : null,
    t.estado === 'executando' && t.log.length ? h('pre', {}, t.log.slice(-6).join('\n')) : null,
    t.estado === 'falhou' && t.log.length ? h('pre', {}, t.log.slice(-10).join('\n')) : null)));
}

async function executar(acao, extra = {}, canal = estado.canal) {
  return comCarregando('Aguarde', async carga => {
    const { tarefa } = await api('/api/acao', { acao, canal, ...extra });
    $('#tarefas').open = true;
    for (;;) {
      const item = await api('/api/tarefa?id=' + tarefa);
      tarefas.set(tarefa, item);
      desenharTarefas();
      if (item.estado === 'concluída') { $('#tarefas').open = false; return item.resultado; }
      if (item.estado === 'falhou') throw new Error(item.erro);
      Object.assign(carga, { rotulo: item.nome, detalhe: item.log.at(-1) || item.estado });
      desenharCarregando();
      await new Promise(r => setTimeout(r, 900));
    }
  });
}

// Roda uma ação a partir de um botão: desativa enquanto espera e mostra o erro ao lado.
function comEspera(rotulo, funcao, classe) {
  const saida = h('span', { class: 'discreto', role: 'status' });
  const el = botao(rotulo, async () => {
    el.disabled = true; saida.textContent = ' aguarde…';
    try { await comCarregando('Aguarde', funcao); saida.textContent = ''; }
    catch (erro) { saida.textContent = ' ' + erro.message; }
    finally { el.disabled = false; }
  }, classe);
  return h('span', {}, el, saida);
}

// ---- dados ----------------------------------------------------------------------------------------------------------
async function recarregar(desenhar = true) {
  const canal = estado.canal;
  const dados = await comCarregando('Carregando os dados do canal',
    () => api('/api/dados?canal=' + encodeURIComponent(canal)));
  if (canal !== estado.canal) return;
  estado.dados = dados;
  const inv = dados.inventario;
  textoLeitura.textContent = inv ? `YouTube lido em ${data(inv.fetched_at)}` : 'YouTube ainda não consultado neste painel.';
  if (desenhar) desenharPagina();
}

// A pesquisa redesenha a página ao terminar; o erro fica guardado para continuar visível.
const pesquisar = (rotulo, acao, extra = () => ({})) => comEspera(rotulo, async () => {
  const canal = estado.canal;
  estado.erroPautas = null;
  try { await executar(acao, extra()); } catch (erro) { estado.erroPautas = { canal, texto: erro.message }; }
  await recarregar();
});

// Temas que ainda não estão no catálogo: só entram quando o usuário clica em adicionar.
function temasNovos(temas) {
  if (!temas?.disponivel) return null;
  const agir = (rotulo, acao, id, classe) => comEspera(rotulo, async () => { await executar(acao, { id }); await recarregar(); }, classe);
  const cartao = t => h('div', { class: 'cartao tema' },
    h('strong', {}, t.titulo),
    h('div', { class: 'discreto' }, `${t.acontecimento} · ${t.forte ? '' : 'sinal fraco: '}${t.canais} canal(is) com sinal · ${numero(t.multiplo)}× a mediana`),
    h('ul', { class: 'lista' }, t.videos.map(v => h('li', {},
      h('a', { href: v.url, target: '_blank', rel: 'noopener' }, v.titulo),
      h('span', { class: 'discreto' }, `${numero(v.visualizacoes)} visualizações · ${v.publicado}`)))),
    t.no_catalogo ? h('p', {}, `No catálogo como ${t.no_catalogo}.`)
      : h('p', { class: 'botoes-tema' }, agir('Adicionar ao catálogo', 'adicionar_tema', t.id, 'primario'), ' ',
        agir('Descartar', 'descartar_tema', t.id)));
  const assunto = h('input', { type: 'text', maxlength: '120', placeholder: 'Assunto (opcional). Vazio: o nicho do canal',
    'aria-label': 'Assunto dos temas novos', value: estado.assunto || '', oninput: e => { estado.assunto = e.target.value; } });
  const anteriores = temas.anteriores || [];
  const u = temas.ultima;
  return h('section', {},
    h('h2', {}, 'Temas novos'),
    h('div', { class: 'busca-tema' }, assunto, pesquisar('Buscar temas novos (usa um pouco do plano do Claude)',
      'temas_novos', () => ({ assunto: estado.assunto || '' }))),
    u ? vazio(`Última busca em ${data(u.coletado_em)}${u.assunto ? `, sobre "${u.assunto}"` : ''}: ${u.medidos} temas medidos, ${u.sem_dados} sem vídeos comparáveis. Vídeos de referência longos mostram interesse no assunto, não o resultado de um vídeo curto.`)
      : vazio('Nenhuma busca de temas novos ainda.'),
    temas.temas.map(cartao),
    u && !temas.temas.length ? vazio('Nenhum tema desta busca ficou com sinal para mostrar.') : null,
    anteriores.length ? h('details', {}, h('summary', {}, `Buscas anteriores (${anteriores.length})`), anteriores.map(cartao)) : null);
}

// ---- páginas ------------------------------------------------------------------------------------------------------
const titulo = (e, extra) => h('button', { type: 'button', class: 'link', onclick: () => e.externo ? window.open(e.url, '_blank', 'noopener') : abrirFicha(e.slug) }, e.titulo, extra);
const vazio = texto => h('p', { class: 'discreto' }, texto);
const tabela = (cabecalho, linhas, semNada = 'Nada para mostrar.') => linhas.length
  ? h('div', { class: 'tabela' }, h('table', {}, h('thead', {}, h('tr', {}, cabecalho.map(c => h('th', {}, c)))),
    h('tbody', {}, linhas.map(l => h('tr', {}, l))))) : vazio(semNada);
const td = (...c) => h('td', {}, c);
const num = (...c) => h('td', { class: 'num' }, c);
const capa = e => td(e.arquivos?.capa ? h('img', { class: 'mini', src: midia(e.slug, 'capa'), alt: '', loading: 'lazy' }) : h('span', { class: 'mini' }));

function comBusca(chave, placeholder, opcoes, desenhar, ordens) {
  const filtro = estado.filtros[chave] ||= { texto: '', opcao: '' };
  const alvo = h('div', {});
  const refazer = () => alvo.replaceChildren(
    ...[desenhar(filtro.texto.toLocaleLowerCase('pt-BR'), filtro.opcao, filtro, refazer)].flat().filter(Boolean));
  const busca = h('input', { type: 'search', placeholder, value: filtro.texto, 'aria-label': placeholder,
    oninput: ev => { Object.assign(filtro, { texto: ev.target.value, pagina: 0 }); refazer(); } });
  const select = opcoes && h('select', { 'aria-label': 'Filtro',
    onchange: ev => { Object.assign(filtro, { opcao: ev.target.value, pagina: 0 }); refazer(); } },
    opcoes.map(([v, r]) => h('option', { value: v, selected: v === filtro.opcao }, r)));
  const ordem = ordens && h('select', { 'aria-label': 'Ordem',
    onchange: ev => { Object.assign(filtro, { ordem: ev.target.value, pagina: 0 }); refazer(); } },
    ordens.map(([v, r]) => h('option', { value: v, selected: v === filtro.ordem }, r)));
  refazer();
  return [h('div', { class: 'barra' }, busca, select, ordem), alvo];
}
const POR_PAGINA = 20;

// Devolve os itens da página atual e os controles para trocar de página.
function paginar(itens, filtro, refazer) {
  const paginas = Math.max(1, Math.ceil(itens.length / POR_PAGINA));
  filtro.pagina = Math.min(Math.max(filtro.pagina || 0, 0), paginas - 1);
  const inicio = filtro.pagina * POR_PAGINA;
  const ir = (rotulo, destino) => {
    const el = botao(rotulo, () => {
      filtro.pagina = destino;
      refazer();
      window.scrollTo(0, 0);
    }, 'pequeno');
    el.disabled = destino < 0 || destino >= paginas || destino === filtro.pagina;
    return el;
  };
  const controles = itens.length > POR_PAGINA ? h('nav', { class: 'paginacao', 'aria-label': 'Páginas' },
    h('span', { class: 'discreto' }, `${inicio + 1} a ${Math.min(inicio + POR_PAGINA, itens.length)} de ${itens.length}`),
    ir('Primeira', 0), ir('Anterior', filtro.pagina - 1),
    h('span', {}, `Página ${filtro.pagina + 1} de ${paginas}`),
    ir('Próxima', filtro.pagina + 1), ir('Última', paginas - 1))
    : h('p', { class: 'discreto' }, itens.length === 1 ? '1 vídeo' : `${itens.length} vídeos`);
  return [itens.slice(inicio, inicio + POR_PAGINA), controles];
}

const bate = (texto, ...campos) => !texto || campos.join(' ').toLocaleLowerCase('pt-BR').includes(texto);

function estadoFila(e) {
  if (e.ignorado) return ['Oculto da fila', ''];
  if (e.retomada) return [e.retomada.ativa ? 'Envio em andamento' : 'Envio pendente', 'texto-atencao'];
  if (e.parecidos?.length) return ['Possível duplicata', 'texto-atencao'];
  if (e.situacao === 'incompleto') return ['Faltam materiais', 'texto-atencao'];
  return ['Pronto para revisão', ''];
}

// O nome do arquivo não diz nada na tela.
const avisoLegivel = aviso => aviso.replace('youtube.md', 'textos do YouTube');

function linhaFila(e, principal) {
  const [rotulo, classe] = estadoFila(e);
  const canal = estado.canal;
  const ocultar = valor => comEspera(valor ? 'Ocultar' : 'Devolver à fila', async () => {
    await api('/api/ignorar', { canal, slug: e.slug, ignorar: valor });
    if (estado.canal === canal) await recarregar();
  }, valor ? 'secundario' : '');
  const acao = e.retomada ? e.retomada.ativa ? 'Ver envio' : 'Revisar retomada'
    : e.situacao === 'incompleto' ? 'Ver materiais' : e.parecidos?.length ? 'Conferir vídeo' : 'Revisar envio';
  // Só o que foge do normal ganha uma linha: "pronto" e "oculto" já são o nome da aba.
  const situacao = e.retomada ? `${rotulo}. ${detalhesRetomada(e.retomada)}`
    : e.avisos?.length ? e.avisos.map(avisoLegivel).join(' ') : classe ? rotulo : null;
  return h('li', {},
    e.arquivos?.capa ? h('img', { class: 'capa', src: midia(e.slug, 'capa'), alt: '', loading: 'lazy' }) : h('span', { class: 'capa' }),
    h('div', {}, titulo(e), h('p', { class: 'discreto' }, [e.duracao ? duracao(e.duracao) : null,
      e.producao?.entregue_em ? 'entregue em ' + data(e.producao.entregue_em, false) : null, e.catalogo_id].filter(Boolean).join(', ')),
    situacao ? h('p', { class: classe }, situacao) : null),
    h('div', { class: 'acoes' }, e.ignorado ? ocultar(false)
      : [botao(acao, () => abrirFicha(e.slug), principal ? 'primario' : ''), ocultar(true)]));
}

const listaFila = (itens, vazioTexto) => itens.length
  ? h('ul', { class: 'lista-fila', role: 'list' }, itens.map((e, i) => linhaFila(e, !i && e.situacao === 'pronto' && !e.parecidos?.length)))
  : h('p', { class: 'estado-vazio' }, vazioTexto);

const fmtDia = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, day: '2-digit', month: 'short' });
const fmtSemana = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, weekday: 'short' });
const fmtHora = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' });

const DIAS_AGENDA = 10;
const diaPorExtenso = dia => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
  .format(new Date(dia + 'T12:00:00Z'));
const proximoDia = (dia, passos = 1) => new Date(Date.parse(dia + 'T12:00:00Z') + passos * 86400000).toISOString().slice(0, 10);

// Os próximos dias em ordem, com a capa do que sai em cada um; dia sem vídeo leva à fila com a data já escolhida.
function agenda(agendados) {
  const porDia = Map.groupBy(agendados, e => diaISO(e.data));
  const hoje = diaISO(Date.now());
  const inicio = porDia.has(hoje) ? hoje : proximoDia(hoje);
  const horas = new Set(agendados.map(e => fmtHora.format(new Date(e.data))));
  const dias = [...Array(DIAS_AGENDA)].map((_, i) => proximoDia(inicio, i));
  const depois = agendados.filter(e => diaISO(e.data) > dias.at(-1)).length;
  const abrir = e => e.externo ? window.open(e.url, '_blank', 'noopener') : abrirFicha(e.slug);
  const celula = dia => {
    const instante = new Date(dia + 'T12:00:00Z');
    const itens = porDia.get(dia) || [];
    return h('li', {}, h('span', { class: 'trilho-dia' }, Number(dia.slice(8)), ' ',
      h('span', {}, fmtSemana.format(instante).replace('.', ''))),
    itens.length ? itens.map(e => h('button', { type: 'button', class: 'link', title: `${e.titulo} — ${data(e.data)}`,
      onclick: () => abrir(e) },
    e.arquivos?.capa ? h('img', { class: 'capa', src: midia(e.slug, 'capa'), alt: '', loading: 'lazy' }) : h('span', { class: 'capa' }),
    h('span', {}, horas.size > 1 ? fmtHora.format(new Date(e.data)) + ' ' : '', rotuloCurto(e))))
      : h('a', { class: 'vaga', href: '#envios', 'aria-label': `Livre: escolher um vídeo para ${diaPorExtenso(dia)}`,
        onclick: () => { irParaFila('pronto')(); estado.diaLivre = dia; } }, 'Livre'));
  };
  return h('section', {}, h('div', { class: 'secao-titulo' }, h('h2', {}, 'Próximos dias'),
    h('p', { class: 'discreto' }, horas.size === 1 ? `Todos saem às ${[...horas][0]}, horário de Fortaleza. ` : 'Horário de Fortaleza. ',
      depois ? `Há mais ${depois} depois destes dias. ` : '', h('a', { href: '#calendario' }, 'Abrir calendário'))),
  h('ol', { class: 'trilho', tabindex: '0', 'aria-label': `Agenda dos próximos ${DIAS_AGENDA} dias` }, dias.map(celula)));
}

function cartaoRevisao(e, principal) {
  const [rotulo, classe] = estadoFila(e);
  return h('li', {}, e.arquivos?.capa ? h('img', { class: 'capa', src: midia(e.slug, 'capa'), alt: '' }) : h('span', { class: 'capa' }),
    h('div', {}, h('strong', {}, e.titulo),
      h('span', { class: 'discreto' }, [e.duracao ? duracao(e.duracao) : null,
        e.producao?.entregue_em ? 'entregue em ' + data(e.producao.entregue_em, false) : null].filter(Boolean).join(', ')),
      rotulo !== 'Pronto para revisão' ? h('span', { class: classe }, rotulo) : null,
      botao(e.retomada ? e.retomada.ativa ? 'Ver envio' : 'Revisar retomada' : e.parecidos?.length ? 'Conferir vídeo' : 'Revisar envio',
        () => abrirFicha(e.slug), principal ? 'primario' : '')));
}

// Rótulo do calendário: quase todo título começa com "E se", o que deixava os dias iguais.
function rotuloCurto(e) {
  const acontecimento = estado.dados.catalogo.find(p => p.id === e.catalogo_id)?.acontecimento;
  if (acontecimento && acontecimento !== '—') return acontecimento;
  // Os verbos da lista não identificam o vídeo e, por longos, partiam no meio na célula estreita.
  const curto = e.titulo.replace(/^[^\p{L}\p{N}]+/u, '').replace(/^e se(?!\p{L})[\s.…?]*(você\s+)?/iu, '')
    .replace(/^(explorássemos|explorasse|conseguíssemos|pudéssemos|pudesse)\s+/iu, '')
    .replace(/[^\p{L}\p{N}?!.)]+$/u, '');
  return curto ? curto[0].toLocaleUpperCase('pt-BR') + curto.slice(1) : e.titulo;
}

function irParaFila(filtro) {
  return () => { estado.filtros.envios = { texto: '', opcao: filtro }; };
}

const retomas = () => estado.dados.episodios.filter(e => e.retomada && !e.ignorado && e.origem !== 'catálogo');
const prontosParaRevisar = () => fila().filter(e => !e.retomada);
const comMaterialFaltando = () => fila('incompleto').filter(e => !e.retomada);

const link = (href, texto) => h('a', { href, target: '_blank', rel: 'noopener' }, texto);

// O arquivo do Google identifica o aplicativo e serve ao YouTube e ao Analytics do canal; o login é outro passo.
function arquivoDoGoogle() {
  const canal = estado.canal;
  const chave = `${canal}:google`;
  const info = estado.dados.conexoes.cliente_google;
  const mensagem = mensagensConexao.get(chave);
  const temArquivo = info.guardado || info.arquivo;
  const arquivo = h('input', { type: 'file', accept: '.json,application/json', required: true });
  const formulario = h('form', { class: 'form-conexao', onsubmit: async ev => {
    ev.preventDefault();
    const escolhido = arquivo.files[0];
    try {
      if (escolhido.size > 20000) throw new Error('Este arquivo é grande demais para ser o JSON do Google.');
      await executar('cliente_google', { conteudo: await escolhido.text() }, canal);
      mensagensConexao.set(chave, { texto: 'Arquivo guardado. Ele será usado na próxima vez que você conectar.' });
      if (estado.canal === canal) await recarregar(location.hash === '#conexoes');
    } catch (erro) {
      mensagensConexao.set(chave, { erro: true, texto: erro.message });
      if (estado.canal === canal && location.hash === '#conexoes') desenharPagina();
    }
  } },
    h('p', { class: 'discreto' }, 'No ', link('https://console.cloud.google.com/auth/clients', 'Google Cloud, em Clientes'),
      ', crie um cliente do tipo "App para computador", baixe o JSON e envie aqui. Serve ao YouTube e ao Analytics deste canal.'),
    h('label', { class: 'campo' }, 'Arquivo JSON do Google', arquivo),
    h('button', { type: 'submit', class: 'botao' }, 'Guardar arquivo'));
  return h('details', { class: 'troca-conexao', open: !temArquivo || Boolean(mensagem) },
    h('summary', {}, info.guardado ? 'Arquivo do Google: guardado no painel'
      : info.arquivo ? 'Arquivo do Google: lido da pasta do canal' : 'Arquivo do Google: falta enviar'),
    mensagem ? h('p', { class: mensagem.erro ? 'texto-erro' : '', role: 'status' }, mensagem.texto) : null,
    info.guardado && info.arquivo ? h('p', { class: 'discreto' }, `O painel não usa mais o ${info.arquivo} que está na pasta `
      + 'do canal. Você pode apagá-lo, a não ser que ainda faça o login do YouTube pelo terminal.') : null,
    formulario);
}

function linhaConexao(tipo, nome, usos) {
  const canal = estado.canal;
  const chave = `${canal}:${tipo}`;
  const info = estado.dados.conexoes[tipo];
  const ultima = info.ultima_verificacao;
  const mensagem = mensagensConexao.get(chave);
  const acao = (rotulo, autorizar, classe) => botao(rotulo, async () => {
    mensagensConexao.set(chave, { ocupada: true, texto: autorizar
      ? 'Aguardando autorização. Conclua na janela do Google quando ela abrir.' : 'Verificando acesso…' });
    desenharPagina();
    try {
      await executar(autorizar ? 'conectar' : 'verificar_conexao', { tipo }, canal);
      mensagensConexao.delete(chave);
      if (estado.canal === canal) await recarregar(location.hash === '#conexoes');
    } catch (erro) {
      mensagensConexao.set(chave, { erro: true, texto: erro.message });
      if (estado.canal === canal && location.hash === '#conexoes') desenharPagina();
    }
  }, classe);
  return h('section', { class: 'linha-conexao' },
    h('div', {}, h('h2', {}, nome), h('p', { class: 'discreto' }, usos)),
    h('div', {}, h('strong', {}, info.salva ? ultima ? ultima.canal.title : 'Credencial salva' : 'Desconectado'),
      info.salva && ultima ? h('p', { class: 'discreto' }, 'Última verificação: ', data(ultima.verificado_em)) : null),
    h('div', { class: 'acoes' }, mensagem?.ocupada ? null : [
      info.salva ? acao('Verificar conexão', false) : null,
      acao(info.salva ? 'Reconectar' : 'Conectar', true, info.salva ? '' : 'primario'),
    ]),
    h('p', { class: 'mensagem-conexao' + (mensagem?.erro ? ' texto-erro' : ''), role: 'status' }, mensagem?.texto),
    tipo === 'youtube' ? arquivoDoGoogle() : null);
}

// A chave vai do campo para o cofre local; não fica guardada na tela nem volta do servidor.
function linhaInstagram() {
  const canal = estado.canal;
  const chaveMensagem = `${canal}:instagram`;
  const info = estado.dados.conexoes.instagram;
  if (!info) return null;
  const ultima = info.ultima_verificacao;
  const mensagem = mensagensConexao.get(chaveMensagem);
  const rodar = async (acao, extra, texto) => {
    mensagensConexao.set(chaveMensagem, { ocupada: true, texto });
    desenharPagina();
    try {
      await executar(acao, { tipo: 'instagram', ...extra }, canal);
      mensagensConexao.delete(chaveMensagem);
      if (estado.canal === canal) await recarregar(location.hash === '#conexoes');
    } catch (erro) {
      mensagensConexao.set(chaveMensagem, { erro: true, texto: erro.message });
      if (estado.canal === canal && location.hash === '#conexoes') desenharPagina();
    }
  };
  const chave = h('input', { type: 'password', autocomplete: 'off', required: true });
  const trocar = h('input', { type: 'checkbox' });
  const formulario = h('form', { class: 'form-conexao', onsubmit: ev => {
    ev.preventDefault();
    const valor = chave.value;
    chave.value = '';
    rodar('conectar', { chave: valor, trocar: trocar.checked }, 'Conferindo a chave no Instagram…');
  } },
    h('ol', {},
      h('li', {}, 'Na ', link('https://developers.facebook.com/apps/', 'Meta, em Meus apps'),
        ', abra o seu app e vá em "Configuração da API com login unificado".'),
      h('li', {}, 'Em "Gerar tokens de acesso", clique em "Gerar token" no perfil deste canal. O perfil precisa ser profissional.'),
      h('li', {}, 'Cole o token aqui. A Meta o mostra uma vez só; se ele parar de funcionar, gere outro.')),
    h('label', { class: 'campo' }, 'Token do Instagram', chave),
    info.salva ? h('label', {}, trocar, ' É outro perfil: trocar o que está conectado') : null,
    h('button', { type: 'submit', class: 'botao primario' }, 'Conferir e guardar'));
  return h('section', { class: 'linha-conexao' },
    h('div', {}, h('h2', {}, 'Instagram'), h('p', { class: 'discreto' }, 'Ler e responder comentários')),
    h('div', {}, h('strong', {}, info.salva ? ultima ? ultima.canal.title : 'Chave salva' : 'Desconectado'),
      info.salva && ultima ? h('p', { class: 'discreto' }, 'Última verificação: ', data(ultima.verificado_em)) : null,
      info.salva && ultima?.vence_em ? h('p', { class: 'discreto' }, 'Chave válida até ', data(ultima.vence_em, false)) : null),
    h('div', { class: 'acoes' }, info.salva && !mensagem?.ocupada
      ? botao('Verificar conexão', () => rodar('verificar_conexao', {}, 'Verificando acesso…')) : null),
    h('p', { class: 'mensagem-conexao' + (mensagem?.erro ? ' texto-erro' : ''), role: 'status' }, mensagem?.texto),
    mensagem?.ocupada ? null : h('details', { class: 'troca-conexao', open: !info.salva || Boolean(mensagem?.erro) },
      h('summary', {}, info.salva ? 'Trocar a chave' : 'Informar a chave'), formulario));
}

// Produção ao vivo: relê o servidor a cada 5 s enquanto a página está aberta.
const aoVivo = { canal: null, slug: null, dados: null, erro: '', desenhado: '', opcoes: '', relogio: null, pedido: 0,
  arquivosAbertos: null, detalhes: false, conversa: false };
const NOMES_ETAPAS = {
  'script-check': 'roteiro', direction: 'direção', preflight: 'conferência inicial', voice: 'voz',
  'voice-check': 'conferência da voz', timeline: 'linha do tempo', subtitles: 'legendas', events: 'eventos',
  audio: 'áudio', 'audio-check': 'conferência do áudio', 'audio-asr': 'transcrição do áudio',
  readcheck: 'leitura das legendas', determinism: 'determinismo', proof: 'provas', 'visual-review': 'inspeção visual',
  render: 'render', varredura: 'varredura', publicacao: 'textos e capa', 'publicacao-check': 'conferência da publicação',
  'audio-review': 'audição', master: 'masterização', 'final-asr': 'transcrição final', validate: 'validação', deliver: 'entrega',
};
const MARCAS = {
  ok: ['✓', 'bom', 'concluído'], rodando: ['●', 'atencao', 'rodando'], revisao: ['●', 'atencao', 'aguarda revisão'],
  falhou: ['✕', 'critico', 'falhou'], parcial: ['◐', '', 'em parte'], pendente: ['○', '', 'pendente'],
  completed: ['✓', 'bom', 'concluído'], in_progress: ['●', 'atencao', 'em andamento'], pending: ['○', '', 'pendente'],
};
const marca = chave => {
  const [icone, cor, nome] = MARCAS[chave] || MARCAS.pendente;
  return h('span', { class: 'marca-estado ' + cor, role: 'img', 'aria-label': nome, title: nome }, icone);
};
const tempo = s => s < 60 ? `${Math.round(s)} s` : s < 3600 ? `${Math.round(s / 60)} min`
  : `${Math.floor(s / 3600)}h${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}`;
const nomeModelo = id => id ? id.replace(/^claude-/, '').replace(/-(\d+)-(\d+).*$/, ' $1.$2')
  .replace(/^\p{L}/u, l => l.toUpperCase()) : 'modelo não identificado';
const ESFORCOS = { low: 'baixo', medium: 'médio', high: 'alto', xhigh: 'muito alto', max: 'máximo' };

function quando(valor) {
  if (!valor) return '—';
  const instante = new Date(valor);
  const hora = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' }).format(instante);
  return diaISO(instante) === diaISO(new Date()) ? hora
    : new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit' }).format(instante) + ' ' + hora;
}

async function buscarAoVivo() {
  clearTimeout(aoVivo.relogio);
  if (location.hash !== '#aovivo') return;
  const pedido = ++aoVivo.pedido;
  if (!document.hidden) {
    const consulta = new URLSearchParams({ canal: estado.canal });
    if (aoVivo.slug) consulta.set('slug', aoVivo.slug);
    try {
      const [sessao, resposta] = await Promise.all([api('/api/sessao'), api('/api/ao-vivo?' + consulta)]);
      if (pedido !== aoVivo.pedido) return;
      sessaoPainel.dados = sessao.producao;
      Object.assign(aoVivo, { dados: resposta, erro: '' });
    } catch (erro) {
      if (pedido !== aoVivo.pedido) return;
      aoVivo.erro = erro.message;
    }
    mostrarSessao();
    mostrarAoVivo();
  }
  aoVivo.relogio = setTimeout(buscarAoVivo, sessaoPainel.dados?.ativa ? 2500 : 5000);
}

// O seletor fica fora da área redesenhada, para a lista aberta não fechar a cada atualização.
function mostrarEscolha() {
  const alvo = $('#aovivo-escolha');
  if (!alvo) return;
  const { episodios = [], episodio } = aoVivo.dados || {};
  const assinatura = JSON.stringify([episodios, episodio?.slug]);
  if (assinatura === aoVivo.opcoes) return;
  aoVivo.opcoes = assinatura;
  alvo.replaceChildren(...(episodios.length ? [h('label', { class: 'campo' }, 'Trocar de vídeo',
    h('select', { onchange: ev => irParaVideo(ev.target.value) },
      episodio ? null : h('option', { disabled: true, selected: true }, 'Produção do painel, ainda sem vídeo'),
      episodios.map(e => h('option', { value: e.slug, selected: e.slug === episodio?.slug }, e.titulo))))] : []));
}

function irParaVideo(slug) {
  aoVivo.slug = slug;
  comCarregando('Carregando o episódio', buscarAoVivo);
}

// A sessão do painel trata de um vídeo. Cartão, botões e conversa dela só aparecem na tela dele.
function daSessao() {
  const d = aoVivo.dados;
  return !d?.episodio || d.painel?.slug === d.episodio.slug;
}

function avisoOutroVideo(p) {
  const painel = aoVivo.dados.painel;
  // Fechada e já entregue, ou velha e sem vídeo: nada dela interessa na tela de outro episódio.
  if (!painel || !(p.ativa || (painel.slug ? !painel.entregue : painel.abre))) return null;
  const espera = p.pedidos.length > 0 || p.mensagens.some(m => m.aprovacoes?.some(a => a.pendente));
  return h('div', { class: 'aviso vivo-faixa' + (espera ? '' : ' neutro') },
    h('strong', {}, espera ? 'Outro vídeo está esperando você' : p.ativa ? 'Há outro vídeo em produção'
      : 'Há uma produção parada em outro vídeo'),
    h('p', {}, p.tema),
    botao('Ir para esse vídeo', () => irParaVideo(painel.slug), espera ? 'primario' : ''));
}

function mostrarAoVivo() {
  mostrarEscolha();
  mostrarMaterial();
  mostrarContadores();
  const alvo = $('#aovivo-numeros');
  if (!alvo) return;
  // Só redesenha quando algo muda, para não fechar a lista de episódios nem perder a posição de leitura.
  const assinatura = JSON.stringify([{ ...aoVivo.dados, agora: null }, aoVivo.erro, sessaoPainel.dados?.ativa,
    sessaoPainel.dados?.session_id, producaoEspera()]);
  if (assinatura === aoVivo.desenhado) return;
  aoVivo.desenhado = assinatura;
  preencher($('#aovivo-titulo'), desenharTitulo());
  preencher($('#aovivo-etapas'), desenharEtapas());
  preencher($('#aovivo-faixa'), desenharFaixa());
  preencher(alvo, desenharAoVivo());
}

function desenharTitulo() {
  const { episodio, sessao } = aoVivo.dados || {};
  const p = sessaoPainel.dados;
  const conhecido = estado.dados.episodios.find(e => e.slug === episodio?.slug);
  return [h('h1', {}, episodio?.titulo || (p?.canal === estado.canal && p.tema) || 'Produção ao vivo'),
    h('p', { class: 'discreto' }, [conhecido?.duracao && duracao(conhecido.duracao),
      sessao && 'produzido com ' + nomeModelo(sessao.modelo)].filter(Boolean).join(', '))];
}

// As etapas do motor em ordem. Amarelo só quando a vez é do usuário; azul enquanto algo roda.
function desenharEtapas() {
  const episodio = aoVivo.dados?.episodio;
  if (!episodio?.grupos.length) return [];
  const { grupos, entregue } = episodio;
  const emCurso = grupos.findIndex(g => ['rodando', 'revisao', 'falhou'].includes(g.estado));
  const atual = entregue ? -1 : emCurso >= 0 ? emCurso : grupos.findIndex(g => g.estado !== 'ok');
  const espera = daSessao() && producaoEspera();
  const classe = (g, i) => i === atual ? 'atual ' + (g.estado === 'falhou' ? 'falhou' : g.estado === 'rodando' ? 'rodando'
    : g.estado === 'revisao' || espera ? 'espera' : '') : g.estado === 'ok' ? 'feita' : '';
  const nomeEstado = g => (MARCAS[g.estado] || MARCAS.pendente)[2];
  return [h('p', { class: 'etapa-curta' }, atual >= 0 ? `Etapa ${atual + 1} de ${grupos.length}: ${grupos[atual].nome}`
    : `${grupos.length} etapas concluídas`),
  h('ol', { class: 'etapas' }, grupos.map((g, i) => h('li', { class: classe(g, i), title: nomeEstado(g),
    'aria-current': i === atual ? 'step' : null }, h('span', {}, g.nome, h('span', { class: 'so-leitor' }, `, ${nomeEstado(g)}`)))))];
}

const situacaoVivo = (classe, texto) => h('p', { class: 'situacao ' + classe }, texto);

// Vídeo pronto: a próxima ação do usuário é o envio, que continua com a revisão e a confirmação da ficha.
function proximoPassoEntregue(...outros) {
  const e = estado.dados.episodios.find(x => x.slug === aoVivo.dados?.episodio?.slug);
  const acoes = botoes => botoes.length ? h('div', { class: 'acoes-sessao' }, botoes) : null;
  if (!e || e.ignorado) return acoes(outros);
  if (e.situacao === 'pronto') {
    return [h('p', {}, 'Os arquivos estão neste computador. Falta revisar o envio ao YouTube.'),
      acoes([botao('Revisar envio', () => abrirFicha(e.slug), 'primario'), ...outros])];
  }
  return [NO_YOUTUBE.includes(e.situacao) ? h('p', {}, `No YouTube: ${SITUACOES[e.situacao][0].toLocaleLowerCase('pt-BR')}`
    + (e.data ? `, ${data(e.data)}.` : '.')) : null, acoes(outros)];
}

function faixaAoVivo(episodio, sessao) {
  const faixa = (classe, titulo, ...linhas) => h('div', { class: 'decisao ativa' },
    situacaoVivo({ '': 'espera', ok: 'ok', neutro: 'neutro', erro: 'erro' }[classe], titulo),
    linhas.flat().filter(Boolean).map(l => typeof l === 'string' ? h('p', {}, l) : l));
  if (episodio.entregue && (!sessao || sessao.situacao.tipo === 'encerrada')) {
    return faixa('ok', 'Vídeo entregue', proximoPassoEntregue());
  }
  if (!sessao) {
    return faixa('neutro', 'Nenhuma sessão do Claude encontrada para este vídeo',
      'A tela mostra só o que o motor registrou.');
  }
  const s = sessao.situacao, desde = quando(s.desde);
  if (s.tipo === 'esperando') {
    return faixa('', 'Esperando você',
      s.detalhe ? textoLongo(s.detalhe, 'Pedido do Claude') : 'O Claude encerrou o turno. Responda na sessão do Claude.',
      `Parado desde ${desde}.`);
  }
  if (s.tipo === 'limite') {
    return faixa('', 'Parado: limite do plano', s.detalhe, `Desde ${desde}. Depois de liberar, mande uma mensagem ao Claude.`);
  }
  if (s.tipo === 'erro') return faixa('erro', 'Parado por um erro do Claude', s.detalhe, `Desde ${desde}.`);
  if (s.tipo === 'motor') return faixa('neutro', `O motor está rodando: ${s.detalhe}`, `Desde ${desde}.`);
  if (s.tipo === 'ferramenta') {
    return faixa('neutro', `Claude está executando: ${s.detalhe}`,
      `Desde ${desde}. Se demorar muito, pode haver um pedido de permissão esperando no Claude.`);
  }
  if (s.tipo === 'trabalhando') return faixa('ok', 'Claude está trabalhando', `Última atividade às ${desde}.`);
  if (s.tipo === 'sem_atividade') {
    return faixa('', 'Sem atividade recente', s.detalhe && `Sem resposta de: ${s.detalhe}.`,
      `Nada novo desde ${desde}. A sessão pode ter sido fechada ou estar esperando uma permissão.`);
  }
  return faixa('neutro', 'Sessão parada',
    s.desde && `Último turno em ${desde}.`);
}

function arquivosAoVivo(episodio) {
  if (!episodio?.arquivos?.length) return null;
  const endereco = nome => '/arquivo?' + new URLSearchParams({ canal: estado.canal, slug: episodio.slug, nome });
  return h('details', { class: 'cartao vivo-arquivos', open: aoVivo.arquivosAbertos ?? Boolean(sessaoPainel.dados?.ativa),
    ontoggle: ev => { aoVivo.arquivosAbertos = ev.target.open; } },
  h('summary', {}, `Arquivos para revisar (${episodio.arquivos.length}), do mais novo ao mais antigo`),
  h('ul', { class: 'vivo-linhas' }, episodio.arquivos.map(nome =>
    h('li', {}, h('a', { href: endereco(nome), target: '_blank', rel: 'noopener' }, nome)))));
}

// Material do vídeo: fica fora das áreas redesenhadas e cada peça é criada uma vez, para um vídeo tocando não parar.
const material = { secoes: new Map(), nos: new Map(), aba: null, chave: '', recente: 0, tudo: new Set() };
const GRUPOS_MATERIAL = { final: 'Capa e textos', previa: 'Prévia', storyboard: 'Storyboard',
  pesquisa: 'Imagens pesquisadas', acervo: 'Originais baixados' };
const PECAS_A_VISTA = 10;
const AJUSTES = { previa: 'Ajuste na prévia: ', storyboard: 'Ajuste no storyboard: ', pesquisa: 'Ajuste nas imagens: ' };

const enderecoArquivo = (canal, slug, item) => '/arquivo?' + new URLSearchParams({ canal, slug, nome: item.nome,
  v: item.versao });

// Acrescenta, tira e ordena sem mexer no que já está no lugar.
function sincronizar(pai, filhos) {
  const manter = new Set(filhos);
  for (const no of [...pai.children]) if (!manter.has(no)) no.remove();
  filhos.forEach((no, i) => { if (pai.children[i] !== no) pai.insertBefore(no, pai.children[i] || null); });
}

function ampliar(titulo, endereco) {
  const janela = $('#leitura');
  janela.replaceChildren(h('div', { class: 'topo' }, h('h2', {}, titulo),
    botao('Fechar', () => janela.close(), 'pequeno')), h('img', { class: 'grande', src: endereco, alt: titulo }));
  janela.showModal();
}

function figuraMidia(item, endereco) {
  const rotulo = item.legenda || item.nome.split('/').pop();
  if (item.tipo === 'texto') {
    return h('a', { class: 'peca-texto', href: endereco, target: '_blank', rel: 'noopener' }, rotulo);
  }
  const corpo = item.tipo === 'imagem'
    ? h('button', { type: 'button', class: 'ampliar', 'aria-label': `Ampliar ${rotulo}`,
      onclick: () => ampliar(rotulo, endereco) }, h('img', { src: endereco, alt: rotulo, loading: 'lazy' }))
    : item.tipo === 'video' ? h('video', { src: endereco, controls: true, preload: 'metadata', playsinline: true })
      : h('audio', { src: endereco, controls: true, preload: 'none' });
  return h('figure', { class: 'peca ' + item.tipo }, corpo, h('figcaption', { class: 'discreto' }, rotulo));
}

function pecaDe(canal, slug, item) {
  const endereco = enderecoArquivo(canal, slug, item);
  if (!material.nos.has(endereco)) material.nos.set(endereco, figuraMidia(item, endereco));
  return material.nos.get(endereco);
}

// Só a sessão do painel, esperando, e no episódio dela: escolher outro no seletor não aprova o material errado.
function podeDecidir() {
  const p = sessaoPainel.dados, d = aoVivo.dados;
  return Boolean(p && sessaoPainel.caixa && p.canal === estado.canal && d?.episodio && !d.episodio.entregue
    && daSessao() && ['aguardando', 'parada'].includes(p.estado));
}

function acoesMaterial(grupo, slug, itens, aprovadoEm) {
  const acoes = [];
  if (aprovadoEm) acoes.push(h('span', { class: 'discreto' }, `Aprovado por você (${quando(aprovadoEm)}).`));
  if (!podeDecidir() || !AJUSTES[grupo]) return acoes;
  if ((grupo === 'pesquisa' || grupo === 'storyboard') && !aprovadoEm) {
    const pergunta = grupo === 'storyboard' ? 'Enviar ao Claude que você aprova o storyboard mostrado?'
      : `Enviar ao Claude que você aprova baixar os originais destas ${itens.length} peças?`;
    const aprovar = botao(grupo === 'storyboard' ? 'Aprovar storyboard' : 'Aprovar o download destas peças', () => {
      if (confirm(pergunta + ' Isso não aprova roteiro nem voz.')) {
        acaoSessao('aprovar-material', { slug, grupo }, aprovar);
      }
    });
    acoes.push(aprovar);
  }
  // A audição se aprova no cartão, com o botão que declara que o material foi ouvido.
  // Com uma aprovação em aberto, o "Pedir ajuste" é o do cartão.
  if (!sessaoPainel.dados.mensagens.some(m => m.aprovacoes?.some(a => a.pendente))) {
    acoes.push(botao('Pedir ajuste', () => abrirCampo(AJUSTES[grupo])));
  }
  return acoes;
}

// O vídeo mais novo, entre o final e a prévia, fica grande ao lado da decisão.
function pecaPrincipal(episodio) {
  return ['final', 'previa'].flatMap(grupo => (episodio.material?.[grupo] || []).filter(i => i.tipo === 'video')
    .map(item => ({ grupo, item }))).reduce((a, b) => !a || b.item.versao > a.item.versao ? b : a, null);
}

function mostrarPrincipal(canal, slug, principal, episodio) {
  const alvo = $('#aovivo-principal'), duo = alvo.parentElement;
  duo.classList.toggle('sem-peca', !principal);
  if (!principal) { alvo.replaceChildren(); return; }
  const { grupo, item } = principal;
  const endereco = enderecoArquivo(canal, slug, item);
  const chave = 'principal ' + endereco;
  if (!material.nos.has(chave)) {
    const capa = episodio.material.final?.find(i => i.nome === 'thumbnail.jpg');
    const video = h('video', { src: endereco, controls: true, preload: 'metadata', playsinline: true,
      poster: capa && enderecoArquivo(canal, slug, capa), 'aria-label': grupo === 'final' ? 'Vídeo final' : 'Prévia do vídeo' });
    const deitar = () => video.closest('.duo')?.classList.toggle('deitado', video.videoWidth > video.videoHeight);
    video.addEventListener('loadedmetadata', deitar);
    material.nos.set(chave, h('div', { class: 'peca-principal' }, video, h('p', { class: 'discreto' })));
  }
  const no = material.nos.get(chave), video = no.querySelector('video');
  no.querySelector('p').textContent = grupo === 'previa' ? 'Prévia: ' + item.nome.split('/').pop()
    : episodio.entregue ? 'Vídeo final' : 'Vídeo renderizado, ainda não entregue';
  duo.classList.toggle('deitado', video.videoWidth > video.videoHeight);
  const acoes = material.secoes.get(`${canal}/${slug}/${grupo}`)?.soPrincipal;
  sincronizar(alvo, [no, acoes].filter(Boolean));
}

// Um grupo por vez, em abas; o que mudou por último abre sozinho, que é o que está em decisão.
function mostrarMaterial() {
  const alvo = $('#aovivo-material');
  if (!alvo) return;
  const episodio = aoVivo.dados?.episodio;
  if (!episodio) {
    alvo.hidden = true;
    mostrarPrincipal(null, null, null);
    return;
  }
  const { slug } = episodio, canal = estado.canal;
  const principal = pecaPrincipal(episodio);
  const versaoDe = itens => Math.max(0, ...itens.map(i => i.versao));
  const abas = [];
  for (const [grupo, nome] of Object.entries(GRUPOS_MATERIAL)) {
    const itens = episodio.material?.[grupo] || [];
    if (!itens.length) continue;
    const chave = `${canal}/${slug}/${grupo}`;
    let s = material.secoes.get(chave);
    if (!s) {
      s = { grade: h('div', { class: 'grade grade-' + grupo }), acoes: h('div', { class: 'acoes-sessao' }) };
      s.mais = botao('', () => { material.tudo.add(chave); mostrarMaterial(); });
      s.raiz = h('div', { class: 'material' }, s.grade, s.mais, s.acoes);
      material.secoes.set(chave, s);
    }
    const licencas = grupo === 'acervo' && episodio.arquivos.includes('sources/acervo-proposto.md')
      ? [{ nome: 'sources/acervo-proposto.md', tipo: 'texto', versao: 0, legenda: 'ver a lista e as licenças' }] : [];
    const pecas = [...itens.filter(i => i !== principal?.item), ...licencas];
    const visiveis = material.tudo.has(chave) ? pecas : pecas.slice(0, PECAS_A_VISTA);
    sincronizar(s.grade, visiveis.map(item => pecaDe(canal, slug, item)));
    s.mais.hidden = visiveis.length === pecas.length;
    s.mais.textContent = `Mostrar todos (${pecas.length})`;
    const enviado = sessaoPainel.dados?.material_aprovado?.[`${slug}/${grupo}`];
    // Arquivo mais novo que a aprovação pede uma aprovação nova.
    const aprovadoEm = enviado && Date.parse(enviado) >= versaoDe(itens) ? enviado : null;
    const assinatura = JSON.stringify([podeDecidir(), aprovadoEm, itens.length,
      sessaoPainel.dados?.mensagens.map(m => m.aprovacoes?.map(a => a.pendente))]);
    if (s.assinatura !== assinatura) {
      s.assinatura = assinatura;
      s.acoes.replaceChildren(...acoesMaterial(grupo, slug, itens, aprovadoEm));
    }
    // Grupo que só tem o vídeo grande não vira aba: o que se decide sobre ele fica junto do vídeo.
    s.soPrincipal = pecas.length ? null : s.acoes;
    if (pecas.length) {
      if (s.acoes.parentElement !== s.raiz) s.raiz.append(s.acoes);
      abas.push({ grupo, nome, n: pecas.length, versao: versaoDe(pecas), raiz: s.raiz });
    }
  }
  mostrarPrincipal(canal, slug, principal, episodio);
  alvo.hidden = !abas.length;
  if (!abas.length) return;
  const nova = abas.reduce((a, b) => b.versao > a.versao ? b : a);
  if (material.chave !== `${canal}/${slug}` || nova.versao > material.recente || !abas.some(a => a.grupo === material.aba)) {
    material.aba = nova.grupo;
  }
  Object.assign(material, { chave: `${canal}/${slug}`, recente: nova.versao });
  const [botoes, corpo] = alvo.querySelectorAll('.abas, .aba-corpo');
  const desenho = JSON.stringify([material.aba, abas.map(a => [a.grupo, a.n])]);
  if (botoes.dataset.desenho !== desenho) {
    const comFoco = botoes.contains(document.activeElement);
    botoes.dataset.desenho = desenho;
    preencher(botoes, abas.map(a => h('button', { type: 'button', class: 'botao', 'aria-pressed': String(a.grupo === material.aba),
      onclick: () => { material.aba = a.grupo; mostrarMaterial(); } }, `${a.nome} (${a.n})`)));
    if (comFoco) botoes.querySelector('[aria-pressed=true]').focus();
  }
  sincronizar(corpo, [abas.find(a => a.grupo === material.aba).raiz]);
}

function desenharFaixa() {
  const falha = aoVivo.erro ? h('div', { class: 'aviso erro' }, 'Não foi possível atualizar: ' + aoVivo.erro) : null;
  if (!aoVivo.dados) return [falha];
  const { episodio, sessao } = aoVivo.dados;
  const propria = sessaoPainel.dados;
  const daPropria = Boolean(sessao && propria?.canal === estado.canal && sessao.id === propria.session_id);
  const doPainel = daPropria && daSessao();
  // A sessão do painel pode ter passado por este vídeo: o estado dela fala de outro e não entra aqui.
  const alheia = daPropria && !doPainel;
  const rodando = episodio?.rodando;
  const quadros = rodando?.quadros;
  return [
    falha,
    !episodio && !sessao ? vazio(propria?.ativa ? 'A sessão está começando.' : 'Nenhum episódio neste canal.')
      : doPainel || (alheia && !episodio.entregue) ? null
        : faixaAoVivo(episodio || { entregue: false }, alheia ? { situacao: { tipo: 'encerrada' } } : sessao),
    rodando ? h('div', { class: 'cartao vivo-rodando' },
      h('strong', {}, `Rodando agora: ${NOMES_ETAPAS[rodando.id] || rodando.id}`),
      h('p', { class: 'discreto' }, `Começou ${quando(rodando.inicio)}.`),
      quadros ? [h('div', { class: 'progresso', role: 'img', 'aria-label': `${quadros.feitos} de ${quadros.total} quadros` },
        h('div', { style: `width:${100 * quadros.feitos / quadros.total}%` })),
      h('p', { class: 'discreto' }, `${numero(quadros.feitos)} de ${numero(quadros.total)} quadros`)] : null,
      rodando.log_parado_min >= 10
        ? h('p', { class: 'aviso' }, `O log não muda há ${rodando.log_parado_min} min; o processo pode ter parado.`) : null) : null,
  ];
}

// O que fica recolhido em "Detalhes": números, listas, etapas do motor e arquivos.
function desenharAoVivo() {
  const dados = aoVivo.dados;
  if (!dados) return [vazio('Carregando…')];
  const { episodio, sessao } = dados;
  if (!episodio && !sessao) return [];
  const resumo = [episodio?.catalogo_id, sessao && nomeModelo(sessao.modelo),
    sessao?.esforco && `esforço ${ESFORCOS[sessao.esforco] || sessao.esforco}`,
    sessao && `começou ${quando(sessao.inicio)}`].filter(Boolean).join(' · ');
  const numeroAoVivo = (rotulo, valor) => h('div', { class: 'cartao' }, h('span', { class: 'discreto' }, rotulo),
    h('strong', {}, valor));
  const lista = sessao?.lista || [];
  const entregue = sessao?.situacao.tipo === 'encerrada' && episodio?.entregue;
  return [
    h('p', { class: 'discreto' }, resumo),
    episodio ? null : h('p', { class: 'discreto' }, 'O episódio desta sessão ainda não foi criado.'),
    h('div', { class: 'vivo-numeros' },
      episodio && numeroAoVivo('Etapas do motor', `${episodio.etapas_ok} de ${episodio.etapas_total}`),
      sessao && numeroAoVivo('Trabalho / espera', `${tempo(sessao.trabalho_s)} / ${tempo(sessao.espera_s)}`),
      sessao && numeroAoVivo('Contexto', `${numero(Math.round(sessao.contexto / 1000))} mil`),
      sessao && numeroAoVivo('Tokens', sessao.tokens < 1e6 ? `${numero(Math.round(sessao.tokens / 1000))} mil`
        : `${numero(sessao.tokens / 1e6)} M`)),
    h('div', { class: 'vivo-colunas' },
      sessao && h('section', { class: 'cartao' }, h('h2', {}, 'Lista do Claude'),
        lista.length ? h('ul', { class: 'vivo-linhas' }, lista.map(i => h('li', {},
          h('span', {}, i.texto), marca(entregue && i.estado === 'in_progress' ? 'completed' : i.estado))))
          : vazio('Ainda sem lista de tarefas.')),
      episodio && h('section', { class: 'cartao' }, h('h2', {}, 'Etapas do motor'),
        h('ul', { class: 'vivo-linhas' }, episodio.grupos.map(g => h('li', {},
          h('span', {}, marca(g.estado), ' ', g.nome), h('span', { class: 'discreto' },
            g.segundos ? tempo(g.segundos) : '—')))),
        h('p', { class: 'discreto' }, 'Tempo da última execução de cada etapa.'),
        episodio.repetidas.length ? h('p', { class: 'discreto' }, 'Mais repetidas: ',
          episodio.repetidas.map(r => `${NOMES_ETAPAS[r.etapa] || r.etapa} ${r.vezes}×`).join(', '),
          episodio.falhas ? `. Falhas registradas: ${episodio.falhas}.` : '.') : null)),
    arquivosAoVivo(episodio),
    sessao?.atividade.length ? h('section', { class: 'cartao' }, h('h2', {}, 'Atividade recente'),
      h('ul', { class: 'vivo-linhas' }, sessao.atividade.map(a => h('li', {},
        h('span', {}, a.o_que), h('span', { class: 'discreto' }, quando(a.em)))))) : null,
    h('p', { class: 'discreto' }, 'Estes números são só leitura. As etapas mostram o último registro do motor, sem conferir os arquivos. ',
      'Os dados da sessão vêm do registro do Claude Code, cujo formato pode mudar numa atualização; ',
      'os tokens incluem leituras de cache.'),
  ];
}

// Sessão aberta pelo painel: a caixa é montada uma vez, para o texto digitado sobreviver às atualizações.
const sessaoPainel = { dados: null, caixa: null, vistos: {} };
const ROTULOS_SESSAO = { responder: 'Enviando a resposta', decidir: 'Enviando a sua resposta',
  permissao: 'Registrando a sua decisão', interromper: 'Interrompendo', encerrar: 'Encerrando a sessão',
  aprovar: 'Registrando a sua aprovação', 'aprovar-material': 'Enviando a sua aprovação' };
// Vai como mensagem do usuário: precisa deixar claro que não aprova nada.
const CONTINUAR = 'Pode continuar. Isto não aprova roteiro, voz paga, downloads, audição nem outra etapa que dependa '
  + 'de mim; se precisar de uma decisão, pergunte com AskUserQuestion.';

async function acaoSessao(acao, corpo, controle) {
  if (controle) controle.disabled = true;
  try {
    const resposta = await comCarregando(ROTULOS_SESSAO[acao],
      () => api('/api/sessao/' + acao, { canal: estado.canal, ...corpo }));
    sessaoPainel.dados = resposta.producao;
    sessaoPainel.caixa?.erro.replaceChildren();
    mostrarSessao();
    return true;
  } catch (erro) {
    mostrarErro(erro.message);
    return false;
  } finally { if (controle) controle.disabled = false; }
}

const mostrarErro = texto => sessaoPainel.caixa?.erro.replaceChildren(h('div', { class: 'aviso erro' }, texto));

// O campo de texto é o caminho secundário: só aparece quando o usuário pede.
function abrirCampo(inicio = '') {
  const caixa = sessaoPainel.caixa;
  if (!caixa) return;
  caixa.campo.hidden = false;
  if (inicio && !caixa.texto.value.trim()) caixa.texto.value = inicio;
  caixa.campo.scrollIntoView({ block: 'nearest' });
  caixa.texto.focus();
}

function montarCaixa(chave) {
  const texto = h('textarea', { 'aria-label': 'Sua resposta', maxlength: 4000,
    placeholder: 'Escreva sua resposta. Ctrl+Enter envia.' });
  const enviar = botao('Enviar', async () => {
    if (!texto.value.trim()) return mostrarErro('Escreva a resposta antes de enviar.');
    if (await acaoSessao('responder', { texto: texto.value }, enviar)) {
      texto.value = '';
      campo.hidden = true;
    }
  }, 'primario');
  texto.addEventListener('keydown', ev => { if (ev.ctrlKey && ev.key === 'Enter') enviar.click(); });
  const campo = h('div', { class: 'campo-resposta', hidden: true }, texto,
    h('div', { class: 'acoes-sessao' }, enviar, botao('Cancelar', () => { campo.hidden = true; })));
  const encerrar = botao('Encerrar sessão', () => {
    if (confirm('Encerrar fecha o Claude e o que ele estiver rodando, como um render. '
      + 'A conversa pode ser retomada depois. Encerrar?')) acaoSessao('encerrar', {}, encerrar);
  }, 'secundario');
  const caixa = { chave, texto, campo, encerrar, meta: h('p', { class: 'discreto' }),
    contexto: h('div', { class: 'decisao-contexto' }), botoes: h('div', { class: 'decisao-botoes' }),
    atividade: h('p', { class: 'discreto' }), erro: h('div', { role: 'status' }), nos: new Map(),
    conversa: h('div', { class: 'conversa', tabindex: '0', 'aria-label': 'Conversa com o Claude' }) };
  caixa.base = h('div', {}, caixa.botoes, campo, caixa.erro);
  caixa.rodape = h('div', { class: 'vivo-conversa' }, caixa.meta, caixa.conversa,
    h('div', { class: 'acoes-sessao' }, encerrar));
  return caixa;
}

// Qual cartão mostrar. Só um por vez: o que depende do usuário vem antes do que é só acompanhamento.
function cartaoAtual(p) {
  const pergunta = p.pedidos.find(x => x.perguntas);
  if (pergunta) return { tipo: 'pergunta', pedido: pergunta };
  if (p.pedidos.length) return { tipo: 'permissao' };
  if (p.estado === 'trabalhando') return { tipo: 'trabalhando' };
  const aprovacoes = p.mensagens.flatMap(m => (m.aprovacoes || []).map((a, i) => ({ mensagem: m, achado: a, indice: i })))
    .filter(x => x.achado.pendente);
  if (aprovacoes.length) return { tipo: 'aprovacao', aprovacoes };
  if (p.estado === 'segundo_plano') return { tipo: 'trabalhando' };
  if (aoVivo.dados?.painel?.entregue) return { tipo: 'entregue' };
  return { tipo: ['erro', 'parada'].includes(p.estado) ? p.estado : 'fim' };
}

// O que o Claude disse (e o que o painel avisou) desde a última resposta do usuário: o contexto da decisão.
function desdeSuaResposta(mensagens) {
  const corte = mensagens.map(m => m.quem).lastIndexOf('voce');
  const ultima = mensagens.slice(corte + 1).filter(m => m.quem === 'claude').at(-1);
  return mensagens.filter((m, n) => m.aprovacoes?.some(a => a.pendente)
    || (n > corte && (m.quem === 'aviso' || m === ultima)));
}

// Mídia citada que já está no material logo abaixo não se repete no cartão.
function anexosNovos(anexos = []) {
  const e = aoVivo.dados?.episodio;
  const mostrados = new Set(Object.values(e?.material || {}).flat().map(i => i.nome));
  return anexos.filter(a => !(a.slug === e?.slug && mostrados.has(a.nome)));
}

// No cartão, o comando de aprovação sai do texto: o botão faz a vez dele, e ele continua visível junto da nota.
const semComando = texto => texto.replace(/```[\w-]*\r?\n[^`]*?approve[^`]*?--human[^`]*?```/g, '').trim();

const gradeAnexos = anexos => anexos.length
  ? h('div', { class: 'grade anexos' }, anexos.map(a => figuraMidia(a, enderecoArquivo(a.canal, a.slug, a)))) : null;

const botaoResposta = (rotulo = 'Outra resposta…', inicio = '') => botao(rotulo, () => abrirCampo(inicio));

function enviarContinuar(rotulo) {
  const el = botao(rotulo, () => acaoSessao('responder', { texto: CONTINUAR }, el), 'primario');
  return el;
}

// Perguntas do Claude: cada opção é um botão; com uma pergunta só, o clique já responde.
function formularioPergunta(pedido) {
  const perguntas = pedido.perguntas;
  const escolhas = perguntas.map(() => new Set());
  const textos = [];
  const direto = perguntas.length === 1 && !perguntas[0].multiSelect;
  const nomeDe = (p, i) => p.header || `pergunta ${i + 1}`;
  const enviar = async (respostas, controle) => {
    const faltam = perguntas.filter((_, i) => !respostas[i].opcoes.length && !respostas[i].texto).map(nomeDe);
    if (faltam.length) return mostrarErro('Falta responder: ' + faltam.join(', ') + '.');
    const vagas = perguntas.filter((p, i) => !respostas[i].texto && respostas[i].opcoes.some(n => pedeTexto(p.options[n].label)))
      .map(nomeDe);
    if (vagas.length) return mostrarErro('Diga o que mudar em: ' + vagas.join(', ') + '.');
    await acaoSessao('decidir', { id: pedido.id, respostas }, controle);
  };
  // Campo escondido não vai junto: quem escreveu um ajuste e depois clicou em aprovar, aprovou.
  const juntas = () => perguntas.map((_, i) => ({ opcoes: [...escolhas[i]],
    texto: textos[i].hidden ? '' : textos[i].value.trim() }));
  const enviarTudo = botao('Enviar respostas', () => enviar(juntas(), enviarTudo), perguntas.length > 1 ? '' : 'primario');
  // Opção que pede mudança precisa do texto dizendo qual.
  const pedeTexto = rotulo => !/^(aprovar|baixar)/i.test(rotulo) && /ajust|mudar|alterar|corrigir|trocar/i.test(rotulo);
  const blocos = perguntas.map((p, i) => {
    const campo = h('textarea', { rows: 2, maxlength: 4000, hidden: true, 'aria-label': `Sua resposta: ${nomeDe(p, i)}`,
      placeholder: 'Escreva a sua resposta.' });
    textos[i] = campo;
    const marcar = () => opcoes.forEach((el, n) => el.setAttribute('aria-pressed', escolhas[i].has(n)));
    const mostrarTexto = () => {
      campo.hidden = false;
      enviarUm.hidden = !direto;
      campo.focus();
    };
    const opcoes = p.options.map((o, n) => h('button', { type: 'button', class: 'botao opcao', 'aria-pressed': 'false',
      onclick: ev => {
        if (p.multiSelect) escolhas[i].has(n) ? escolhas[i].delete(n) : escolhas[i].add(n);
        else { escolhas[i].clear(); escolhas[i].add(n); }
        marcar();
        sessaoPainel.caixa?.erro.replaceChildren();
        if (pedeTexto(o.label)) {
          campo.placeholder = `${o.label}: diga o quê.`;
          mostrarTexto();
        } else {
          campo.hidden = enviarUm.hidden = true;
          if (direto) enviar([{ opcoes: [n], texto: '' }], ev.currentTarget);
        }
      } }, h('strong', {}, o.label), o.description ? h('span', { class: 'discreto' }, o.description) : null));
    const outra = botao('Outra resposta…', () => {
      if (!p.multiSelect) escolhas[i].clear();
      marcar();
      mostrarTexto();
    });
    const enviarUm = botao('Enviar', () => {
      if (!campo.value.trim()) return mostrarErro('Escreva a resposta antes de enviar.');
      enviar(juntas(), enviarUm);
    }, 'primario');
    enviarUm.hidden = true;
    return h('fieldset', { class: 'pergunta' }, h('legend', {}, p.question),
      p.multiSelect ? h('p', { class: 'discreto' }, 'Pode marcar mais de uma.') : null,
      h('div', { class: 'opcoes' }, opcoes, outra), campo,
      h('div', { class: 'acoes-sessao' }, enviarUm));
  });
  // "Aprovar tudo" só quando a primeira opção de todas é claramente uma aprovação; o botão diz o que cobre.
  const primeiras = perguntas.map(p => p.options[0].label);
  const emLote = perguntas.length > 1 && !perguntas.some(p => p.multiSelect)
    && primeiras.every(r => /^(aprovar|baixar)/i.test(r));
  const tudo = emLote ? botao('Aprovar tudo: ' + primeiras.join(' · '),
    () => enviar(perguntas.map(() => ({ opcoes: [0], texto: '' })), tudo), 'primario') : null;
  return [blocos, direto ? null : h('div', { class: 'acoes-sessao rodape' }, tudo, enviarTudo)];
}

function cartaoPermissoes(p) {
  return p.pedidos.map(x => {
    const motivo = h('textarea', { rows: 2, maxlength: 4000, hidden: true, 'aria-label': 'O que o Claude deve fazer',
      placeholder: 'Diga o que ele deve fazer no lugar. O pedido é negado com a sua explicação.' });
    const responder = (permitir, texto = '') => ev => acaoSessao('permissao', { id: x.id, permitir, motivo: texto },
      ev.currentTarget);
    const negar = botao('Negar e enviar', ev => motivo.value.trim()
      ? responder(false, motivo.value)(ev) : mostrarErro('Escreva a resposta antes de enviar.'));
    negar.hidden = true;
    return h('div', { class: 'pedido' }, h('p', {}, h('strong', {}, `O Claude quer usar: ${x.ferramenta}`)),
      x.descricao && x.descricao !== x.detalhe && h('p', {}, x.descricao), textoLongo(x.detalhe, `Pedido de ${x.ferramenta}`, true),
      h('div', { class: 'acoes-sessao' }, botao('Permitir uma vez', responder(true), 'primario'),
        botao('Negar', responder(false)),
        botao('Outra resposta…', () => { motivo.hidden = negar.hidden = false; motivo.focus(); })),
      motivo, h('div', { class: 'acoes-sessao' }, negar));
  });
}

// Comando approve --human escrito pelo Claude: quem confirma e roda é o usuário, num clique que declara o que fez.
function botoesAprovacao({ mensagem, achado, indice }) {
  const etapa = NOMES_ETAPAS[achado.etapa] || achado.etapa;
  const nota = h('textarea', { rows: 2, maxlength: 600, 'aria-label': 'Nota da revisão' });
  nota.value = achado.nota;
  // A audição só libera com as três declarações marcadas; o servidor recebe a mesma confirmação de antes.
  const audicao = achado.etapa === 'audio-review';
  const declaracoes = audicao ? ['Assisti do começo ao fim', 'Ouvi no celular', 'Ouvi no fone'].map(texto =>
    h('input', { type: 'checkbox', 'aria-label': texto, onchange: () => conferir() })) : [];
  const dica = h('p', { class: 'discreto', role: 'status' });
  const conferir = () => {
    rodar.disabled = declaracoes.some(d => !d.checked);
    dica.textContent = rodar.disabled ? 'Marque os três itens para liberar a aprovação.'
      : 'Aprovar não publica nada: o vídeo é finalizado neste computador.';
  };
  const rodar = botao(audicao ? 'Aprovar vídeo' : 'Conferi o material e aprovo', async () => {
    rodar.disabled = true;
    try {
      const resposta = await comCarregando(ROTULOS_SESSAO.aprovar, () => api('/api/sessao/aprovar',
        { canal: estado.canal, mensagem: mensagem.em, indice, nota: nota.value, confirmado: true }));
      sessaoPainel.dados = resposta.producao;
      sessaoPainel.caixa?.erro.replaceChildren();
    } catch (erro) {
      rodar.disabled = false;
      detalhes.open = true;
      return mostrarErro(erro.message);
    }
    // A aprovação já está registrada; o cartão é redesenhado antes, para um erro ao continuar não sumir da tela.
    mostrarSessao();
    const restam = sessaoPainel.dados.mensagens.some(m => m.aprovacoes?.some(a => a.pendente));
    if (!restam) await acaoSessao('responder', { texto: `Rodei a aprovação de ${achado.etapa} pelo painel. Pode continuar.` });
  }, 'primario');
  if (audicao) conferir();
  const detalhes = h('details', { open: achado.nota.length < 12 }, h('summary', {}, 'Nota que será registrada'),
    h('label', { class: 'campo' }, 'Com as suas palavras, de 12 a 600 caracteres', nota),
    h('div', { class: 'texto comando' }, achado.comando));
  return h('div', { class: 'aprovacao' }, audicao
    ? h('div', { class: 'declaracoes' }, declaracoes.map(d => h('label', {}, d, d.getAttribute('aria-label'))))
    : h('p', {}, h('strong', {}, `Sua aprovação: ${etapa}`)),
    achado.registrada_em ? h('p', {}, `Há uma aprovação anterior (${quando(achado.registrada_em)}), de antes deste pedido.`)
      : null,
    h('div', { class: 'acoes-sessao' }, rodar, botaoResposta('Pedir ajuste', `Ajuste antes de aprovar (${etapa}): `)),
    audicao ? dica : null, detalhes);
}

// Situação (com a cor dela) e título de cada cartão.
const TITULOS_CARTAO = {
  pergunta: ['espera', 'Esperando você', 'O Claude precisa da sua decisão'],
  permissao: ['espera', 'Esperando você', 'Autorize ou negue este pedido'],
  trabalhando: ['rodando', 'Claude está trabalhando', 'Você não precisa fazer nada agora'],
  aprovacao: ['espera', 'Esperando você', 'Falta a sua aprovação'],
  entregue: ['ok', 'Vídeo entregue', null],
  erro: ['erro', 'Parado', 'O Claude Code terminou com erro'],
  parada: ['neutro', 'Sessão fechada', 'Retome para continuar este vídeo'],
  fim: ['espera', 'Esperando você', 'O Claude parou e espera você'],
};

// Relatório longo não empurra a decisão para baixo: fica o começo, e o resto abre em tela grande.
function mensagemNoCartao(texto, inteira) {
  if (inteira || texto.length <= 600) return textoLongo(texto, 'Mensagem do Claude');
  const comeco = texto.split(/\n\s*\n/).map(p => p.trim()).find(p => p && !/^(#|\||```|[-*]\s|\d+[.)]\s)/.test(p)) || '';
  const curto = comeco.length > 320 ? comeco.slice(0, 320).replace(/\s+\S*$/, '') + '…' : comeco;
  return h('div', { class: 'longo' }, curto ? h('div', { class: 'texto md' }, markdown(curto)) : null,
    botao('Ler a mensagem inteira', () => lerInteiro('Mensagem do Claude', texto)));
}

// O que falta na lista de tarefas do Claude, para saber o que vem depois.
const proximosPassos = () => (aoVivo.dados?.sessao?.lista || []).filter(i => i.estado !== 'completed').slice(0, 5);

function desenharDecisao(p, cartao, contexto) {
  const { tipo } = cartao;
  const [classe, situacao, tituloCartao] = TITULOS_CARTAO[tipo];
  const audicao = tipo === 'aprovacao' && cartao.aprovacoes.some(a => a.achado.etapa === 'audio-review');
  const interromper = botao('Interromper', () => acaoSessao('interromper', {}, interromper));
  const botoes = tipo === 'pergunta' ? formularioPergunta(cartao.pedido)
    : tipo === 'permissao' ? cartaoPermissoes(p)
    : tipo === 'aprovacao' ? cartao.aprovacoes.map(botoesAprovacao)
    : tipo === 'trabalhando' ? h('div', { class: 'acoes-sessao' }, p.ativa && interromper,
      botaoResposta('Mandar mensagem…'))
    : tipo === 'entregue' ? proximoPassoEntregue(botaoResposta('Mandar mensagem…'))
    : [h('div', { class: 'acoes-sessao' }, enviarContinuar(tipo === 'erro' ? 'Tentar de novo'
      : tipo === 'parada' ? 'Retomar' : 'Continuar'), botaoResposta('Responder…')),
    h('p', { class: 'discreto' }, 'Continuar não aprova roteiro, voz paga, download nem outra etapa.')];
  const mensagens = ['trabalhando', 'entregue'].includes(tipo) ? [] : contexto;
  return {
    contexto: [situacaoVivo(classe, situacao),
      audicao ? h('h2', {}, 'Assista ao vídeo inteiro antes de aprovar') : tituloCartao && h('h2', {}, tituloCartao),
      tipo === 'trabalhando' ? [sessaoPainel.caixa.atividade,
        h('ul', { class: 'proximos-passos', role: 'list' }, proximosPassos().map(i => h('li', {}, h('span', {}, i.texto),
          h('span', { class: 'discreto' }, i.estado === 'in_progress' ? 'Agora' : 'Depois'))))] : null,
      mensagens.map(m => h('div', { class: 'msg ' + m.quem }, mensagemNoCartao(semComando(m.texto), tipo === 'fim'),
        gradeAnexos(anexosNovos(m.anexos)))),
      tipo === 'pergunta' ? gradeAnexos(anexosNovos(cartao.pedido.anexos)) : null],
    botoes,
  };
}

// Markdown das respostas, montado elemento a elemento: nada do texto é interpretado como HTML.
function emLinha(texto) {
  const padrao = /`([^`\n]+)`|\*\*(\S(?:[^\n]*?\S)?)\*\*|\[([^\]\n]+)\]\(([^)\n]+)\)|(https?:\/\/[^\s<>()"'`]*[^\s<>()"'`.,;:!?*])|\*([^\s*](?:[^*\n]*[^\s*])?)\*/g;
  const ligar = (url, ...conteudo) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, ...conteudo);
  const partes = [];
  let fim = 0;
  for (const achado of texto.matchAll(padrao)) {
    const [tudo, codigo, negrito, rotulo, destino, url, italico] = achado;
    partes.push(texto.slice(fim, achado.index));
    fim = achado.index + tudo.length;
    if (codigo) partes.push(h('code', {}, codigo));
    else if (negrito) partes.push(h('strong', {}, emLinha(negrito)));
    // Só endereços da web viram link; caminho de arquivo fica como texto.
    else if (rotulo) partes.push(/^https?:\/\//i.test(destino) ? ligar(destino, emLinha(rotulo)) : h('span', { title: destino }, emLinha(rotulo)));
    else if (url) partes.push(ligar(url, url));
    else partes.push(h('em', {}, emLinha(italico)));
  }
  partes.push(texto.slice(fim));
  return partes.filter(p => p !== '');
}

const ITEM = /^(\s*)([-*+]|\d{1,3}[.)])\s+(.*)$/;
const CERCA = /^\s*(```|~~~)/;
const TITULO = /^(#{1,6})\s+(.*)$/;
const REGUA = /^\s*([-*_])(\s*\1){2,}\s*$/;
const CITACAO = /^\s*>\s?/;
const tabelaComeca = (linhas, i) => linhas[i].trim().startsWith('|') && /^\s*\|[\s:|-]*-[\s:|-]*$/.test(linhas[i + 1] || '');

function listaMd(linhas, i) {
  const [, recuo, marca] = linhas[i].match(ITEM);
  const numerada = /\d/.test(marca);
  const lista = h(numerada ? 'ol' : 'ul', numerada ? { start: parseInt(marca, 10) } : {});
  const irmao = l => { const m = l?.match(ITEM); return m && m[1].length === recuo.length && /\d/.test(m[2]) === numerada; };
  while (i < linhas.length) {
    const m = linhas[i].match(ITEM);
    if (irmao(linhas[i])) { lista.append(h('li', {}, emLinha(m[3]))); i++; }
    else if (m && m[1].length > recuo.length) {
      const [filha, depois] = listaMd(linhas, i);
      lista.lastChild.append(filha); i = depois;
    } else if (!m && /^\s+\S/.test(linhas[i]) && !CERCA.test(linhas[i])) { lista.lastChild.append(' ', ...emLinha(linhas[i].trim())); i++; }
    else if (!linhas[i].trim() && irmao(linhas[i + 1])) i++;
    else break;
  }
  return [lista, i];
}

function markdown(texto) {
  const linhas = String(texto).replace(/\r/g, '').split('\n');
  const blocos = [];
  const comeca = i => [ITEM, CERCA, TITULO, REGUA, CITACAO].some(r => r.test(linhas[i])) || tabelaComeca(linhas, i);
  const celulas = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => emLinha(c.trim()));
  let i = 0;
  while (i < linhas.length) {
    const linha = linhas[i];
    if (!linha.trim()) { i++; continue; }
    const cerca = linha.match(CERCA), titulo = linha.match(TITULO);
    if (cerca) {
      const corpo = [];
      for (i++; i < linhas.length && !linhas[i].trim().startsWith(cerca[1]); i++) corpo.push(linhas[i]);
      i++;
      blocos.push(h('pre', {}, h('code', {}, corpo.join('\n'))));
    } else if (titulo) {
      blocos.push(h(titulo[1].length < 3 ? 'h3' : 'h4', {}, emLinha(titulo[2]))); i++;
    } else if (REGUA.test(linha)) {
      blocos.push(h('hr', {})); i++;
    } else if (tabelaComeca(linhas, i)) {
      const cabecalho = celulas(linha), corpo = [];
      for (i += 2; i < linhas.length && linhas[i].trim().startsWith('|'); i++) corpo.push(celulas(linhas[i]));
      blocos.push(h('div', { class: 'tabela' }, h('table', {}, h('thead', {}, h('tr', {}, cabecalho.map(c => h('th', {}, c)))),
        h('tbody', {}, corpo.map(l => h('tr', {}, l.map(c => h('td', {}, c))))))));
    } else if (ITEM.test(linha)) {
      const [lista, depois] = listaMd(linhas, i);
      blocos.push(lista); i = depois;
    } else if (CITACAO.test(linha)) {
      const corpo = [];
      for (; i < linhas.length && CITACAO.test(linhas[i]); i++) corpo.push(linhas[i].replace(CITACAO, ''));
      blocos.push(h('blockquote', {}, markdown(corpo.join('\n'))));
    } else {
      const paragrafo = [emLinha(linha)];
      for (i++; i < linhas.length && linhas[i].trim() && !comeca(i); i++) paragrafo.push(h('br', {}), emLinha(linhas[i]));
      blocos.push(h('p', {}, paragrafo));
    }
  }
  return blocos;
}

// Texto longo vira caixa: dá para esticar pelo canto ou abrir inteiro numa janela grande.
// `cru` é para o que não é resposta escrita (comando pedindo permissão): formatar mudaria o que se lê.
function textoLongo(texto, titulo, cru = false) {
  const classe = cru ? 'texto' : 'texto md';
  const conteudo = () => cru ? texto : markdown(texto);
  if (texto.length <= 600 && texto.split('\n').length <= 9) return h('div', { class: classe }, conteudo());
  const area = h('div', { class: classe + ' texto-longo', tabindex: '0', role: 'region', 'aria-label': titulo }, conteudo());
  return h('div', { class: 'longo' }, area, botao('Expandir', () => lerInteiro(titulo, texto, cru), 'pequeno'));
}

function lerInteiro(titulo, texto, cru = false) {
  const janela = $('#leitura');
  const area = h('div', { class: (cru ? 'texto' : 'texto md') + ' texto-longo', tabindex: '0', role: 'region', 'aria-label': titulo },
    cru ? texto : markdown(texto));
  janela.replaceChildren(h('div', { class: 'topo' }, h('h2', {}, titulo),
    h('div', { class: 'acoes-sessao' }, botao('Copiar', async ev => {
      await navigator.clipboard.writeText(texto); ev.target.textContent = 'Copiado';
    }, 'pequeno'), botao('Fechar', () => janela.close(), 'pequeno'))), area);
  janela.showModal();
  area.scrollTop = 0;
}

// Redesenha um trecho só quando os dados dele mudam.
function trecho(nome, valor, desenhar) {
  const assinatura = JSON.stringify(valor);
  if (sessaoPainel.vistos[nome] === assinatura) return false;
  sessaoPainel.vistos[nome] = assinatura;
  desenhar();
  return true;
}

const preencher = (alvo, ...filhos) => alvo.replaceChildren(...filhos.flat(Infinity).filter(Boolean));

function mostrarSessao() {
  const alvo = $('#aovivo-sessao'), acoes = $('#aovivo-acoes'), rodape = $('#aovivo-conversa');
  if (!alvo) return;
  const p = sessaoPainel.dados;
  rodape.parentElement.hidden = !p || p.canal !== estado.canal || !daSessao();
  if (!p || p.canal !== estado.canal) {
    sessaoPainel.caixa = null;
    $('#aovivo-decisao').classList.remove('ativa');
    preencher(acoes);
    preencher(rodape);
    preencher(alvo, p?.ativa ? h('div', { class: 'aviso' },
      'Há uma produção aberta em outro canal. Troque o canal para acompanhar e responder.') : null);
    return;
  }
  if (sessaoPainel.caixa?.chave !== p.session_id) {
    sessaoPainel.caixa = montarCaixa(p.session_id);
    sessaoPainel.vistos = {};
  }
  const caixa = sessaoPainel.caixa;
  if (!daSessao()) {
    // A caixa fica guardada fora da tela, com o que já foi digitado.
    $('#aovivo-decisao').classList.remove('ativa');
    preencher(acoes);
    preencher(rodape);
    const aviso = avisoOutroVideo(p);
    if (alvo.dataset.aviso !== (aviso?.textContent || '') || alvo.contains(caixa.contexto)) {
      alvo.dataset.aviso = aviso?.textContent || '';
      preencher(alvo, aviso);
    }
    mostrarMaterial();
    return;
  }
  delete alvo.dataset.aviso;
  if (!alvo.contains(caixa.contexto)) {
    preencher(alvo, caixa.contexto);
    preencher(acoes, caixa.base);
    preencher(rodape, caixa.rodape);
  }
  const cartao = cartaoAtual(p);
  $('#aovivo-decisao').classList.add('ativa');
  trecho('meta', p.session_id, () => preencher(caixa.meta, [p.tema, ' · ', p.modelo === 'opus' ? 'Opus' : 'Sonnet',
    ' · esforço ', ESFORCOS[p.esforco] || p.esforco, ' · permissões ',
    p.permissoes === 'auto' ? 'automáticas' : 'perguntadas', p.voz === 'edge' ? ' · voz grátis (Edge)' : ''].join('')));
  // Entregue, o aviso de sessão encerrada é só ruído ao lado do resultado.
  const contexto = desdeSuaResposta(p.mensagens).filter(m => cartao.tipo !== 'entregue' || m.quem !== 'aviso');
  const assinatura = [cartao.tipo, cartao.tipo === 'trabalhando' && proximosPassos(),
    cartao.tipo === 'entregue' && aoVivo.dados?.episodio?.slug, p.pedidos.map(x => x.id), p.ativa,
    contexto.map(m => [m.em, anexosNovos(m.anexos).map(a => a.nome)]),
    cartao.aprovacoes?.map(x => [x.mensagem.em, x.indice, x.achado.registrada_em])];
  trecho('cartao', assinatura, () => {
    caixa.erro.replaceChildren();
    const desenho = desenharDecisao(p, cartao, contexto);
    preencher(caixa.contexto, desenho.contexto);
    preencher(caixa.botoes, desenho.botoes);
    // Uma pergunta se responde pelo cartão dela; o texto digitado fica guardado.
    if (['pergunta', 'permissao'].includes(cartao.tipo)) caixa.campo.hidden = true;
  });
  caixa.atividade.textContent = p.estado === 'segundo_plano' ? 'Em segundo plano: ' + p.tarefas.join(', ')
    : p.atividade || 'Pensando…';
  const conversa = caixa.conversa;
  const noFim = conversa.scrollHeight - conversa.scrollTop - conversa.clientHeight < 40;
  // Cada mensagem é montada uma vez, para a caixa que o usuário esticou não voltar ao tamanho original.
  const chaveDe = m => m.em + (m.aprovacoes || []).map(a => `|${a.comando}|${a.pendente}|${a.registrada_em}`).join('')
    + (m.anexos || []).map(a => `|${a.slug}/${a.nome}`).join('');
  const mensagem = m => {
    const chave = chaveDe(m);
    if (!caixa.nos.has(chave)) {
      const quem = { claude: 'Claude', voce: 'Você', aviso: 'Painel' }[m.quem] || m.quem;
      caixa.nos.set(chave, h('div', { class: 'msg ' + m.quem },
        h('span', { class: 'discreto' }, `${quem}, ${quando(m.em)}`), textoLongo(m.texto, `${quem}, ${quando(m.em)}`),
        gradeAnexos(m.anexos || []),
        (m.aprovacoes || []).map(a => h('p', { class: 'discreto' }, a.pendente
          ? `Aprovação de ${NOMES_ETAPAS[a.etapa] || a.etapa} pendente: use o botão no cartão acima.`
          : a.respondida ? `Pedido de ${NOMES_ETAPAS[a.etapa] || a.etapa} substituído pela sua resposta.`
            : `Aprovação de ${NOMES_ETAPAS[a.etapa] || a.etapa} registrada (${quando(a.registrada_em)}).`))));
    }
    return caixa.nos.get(chave);
  };
  trecho('mensagens', p.mensagens.map(chaveDe), () => {
    sincronizar(conversa, p.mensagens.map(mensagem));
    if (noFim) conversa.scrollTop = conversa.scrollHeight;
  });
  caixa.encerrar.hidden = !p.ativa;
  mostrarMaterial();
}

const FORMATOS = { 'short-vertical': 'Curto vertical', 'documentario-vertical': 'Documentário vertical',
  horizontal: 'Horizontal' };

// Formulário de um vídeo novo: o elemento é guardado para não apagar o que foi digitado.
const novo = { canal: null, forma: null, refazer: null };

// Versão nova de um vídeo publicado: abre o formulário com o tema e o texto do original.
function refazerVideo(e) {
  Object.assign(novo, { forma: null, refazer: { canal: estado.canal, video_id: e.video_id, titulo: e.titulo,
    url: e.url, visualizacoes: e.visualizacoes, original: null } });
  location.hash = '#novovideo';
}

// Busca a legenda do original uma vez; o que o usuário já digitou não é substituído.
async function preencherOriginal(refazer, campo, nota) {
  try {
    refazer.original ||= await executar('original', { video_id: refazer.video_id }, refazer.canal);
    const { texto, automatica, aviso } = refazer.original;
    if (!campo.value) campo.value = texto;
    nota.textContent = aviso || (automatica ? 'Legenda automática do YouTube: pode ter erros.' : 'Legenda do vídeo.');
  } catch (erro) {
    nota.textContent = `Não deu para ler o original: ${erro.message} Se quiser, cole o texto aqui.`;
  }
}

const temaDoTitulo = texto => texto.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]|#\S+/gu, '')
  .replace(/\s+/g, ' ').trim().slice(0, 300);

async function montarNovo() {
  const alvo = $('#novo');
  if (!alvo) return;
  const canal = estado.canal;
  try {
    const buscar = () => Promise.all([api('/api/sessao'), api('/api/novo?canal=' + encodeURIComponent(canal))]);
    const [sessao, opcoes] = await (novo.forma ? buscar() : comCarregando('Abrindo o formulário', buscar));
    if (!alvo.isConnected || canal !== estado.canal) return;
    if (sessao.producao?.ativa) {
      alvo.replaceChildren(h('div', { class: 'aviso' }, `Há uma produção aberta: ${sessao.producao.tema}. `,
        h('a', { href: '#aovivo' }, 'Acompanhar na Produção ao vivo'),
        '. Para criar outra, encerre essa sessão primeiro.'));
      return;
    }
    if (novo.canal !== canal || !novo.forma) {
      const refazer = novo.refazer?.canal === canal ? novo.refazer : null;
      Object.assign(novo, { canal, forma: formularioNovo(opcoes, refazer) });
    }
    alvo.replaceChildren(novo.forma);
    mostrarSaldoVoz();
  } catch (erro) { alvo.replaceChildren(h('div', { class: 'aviso erro' }, erro.message)); }
}

// Saldo ao lado da caixa da voz paga. A consulta não gasta créditos.
async function mostrarSaldoVoz() {
  const forma = novo.forma, alvo = forma?.querySelector('.saldo-voz');
  if (!alvo) return;
  let d;
  try { d = await api('/api/elevenlabs'); } catch (erro) { d = { erro: erro.message }; }
  const caixa = forma.querySelector('input[name="elevenlabs"]');
  const pintar = () => {
    const pouco = d.restantes !== undefined && d.restantes < CUSTO_VIDEO_CURTO;
    alvo.className = 'saldo-voz ' + (caixa.checked && pouco ? 'texto-atencao' : 'discreto');
    alvo.textContent = !caixa.checked ? 'Narração grátis com o Edge TTS, voz Antonio.'
      : d.restantes === undefined ? `Saldo da ElevenLabs indisponível. ${d.erro || 'Chave não configurada.'}`
      : `Restam ${numero(d.restantes)} créditos; um vídeo curto usa cerca de ${numero(CUSTO_VIDEO_CURTO)}.`
        + (pouco ? ' Pode não dar para este.' : '');
  };
  caixa.onchange = pintar;
  pintar();
}
const CUSTO_VIDEO_CURTO = 2000;

function formularioNovo(o, refazer) {
  const campo = (rotulo, controle) => h('label', { class: 'campo' }, rotulo, controle);
  const lista = (nome, pares, escolhido) => h('select', { name: nome },
    pares.map(([valor, texto]) => h('option', { value: valor, selected: valor === escolhido }, texto)));
  const erro = h('div', { role: 'status' });
  const criar = h('button', { type: 'submit', class: 'botao primario' }, 'Criar vídeo');
  const tema = h('input', { name: 'tema', maxlength: 300, placeholder: 'E se você atravessasse o Saara a pé?' });
  const textoOriginal = h('textarea', { name: 'texto_original', maxlength: 4000, rows: 6 });
  const notaOriginal = h('span', { class: 'discreto', role: 'status' });
  if (refazer) tema.value = temaDoTitulo(refazer.titulo);
  const forma = h('form', { class: 'form-novo' },
    refazer ? h('div', { class: 'aviso' }, `Refazendo: ${refazer.titulo} · ${numero(refazer.visualizacoes)} visualizações · `,
      h('a', { href: refazer.url, target: '_blank', rel: 'noopener' }, 'abrir no YouTube'), '. O antigo continua no ar. ',
      botao('Começar um vídeo em branco', () => {
        Object.assign(novo, { forma: null, refazer: null });
        montarNovo();
      }, 'pequeno'), h('input', { type: 'hidden', name: 'refazer', value: refazer.video_id })) : null,
    !refazer && o.pautas.length ? campo('Pauta do catálogo (opcional)', lista('pauta',
      [['', 'Nenhuma, usar o tema abaixo'], ...o.pautas.map(p => [p.id,
        `${p.id}: ${p.titulo}${p.status === 'A CONFIRMAR' ? ' (a confirmar)' : ''}`])], '')) : null,
    campo('Tema', tema),
    refazer ? campo('O que mudar', h('textarea', { name: 'mudar', maxlength: 1000,
      placeholder: 'Ex.: como seria no Brasil. Em branco, o Claude propõe três contextos e você escolhe.' })) : null,
    refazer ? h('div', {}, campo('Narração do original (referência)', textoOriginal), notaOriginal) : null,
    h('div', { class: 'linha' },
      campo('Formato', lista('perfil', Object.entries(o.perfis).map(([nome, faixa]) => [nome, (FORMATOS[nome] || nome)
        + (faixa ? `, de ${faixa[0]} a ${faixa[1]} s` : '')]), o.perfil_padrao)),
      campo('Estilo (opcional)', h('input', { name: 'estilo', maxlength: 100, placeholder: 'Em branco, o Claude sugere' }))),
    campo('Observações (opcional)', h('textarea', { name: 'observacoes', maxlength: 4000 })),
    o.escolhe_voz ? h('div', {}, h('label', { class: 'conferi' },
      h('input', { type: 'checkbox', name: 'elevenlabs', checked: true }), ' Narrar com ElevenLabs (usa créditos)'),
    h('p', { class: 'saldo-voz discreto', role: 'status' }, 'Consultando o saldo…')) : null,
    h('label', { class: 'conferi' }, h('input', { type: 'checkbox', name: 'storyboard' }),
      ' Quero aprovar o storyboard antes da voz e da animação'),
    h('div', { class: 'linha' },
      campo('Modelo', lista('modelo', Object.entries(o.modelos), 'opus')),
      campo('Esforço', lista('esforco', Object.entries(o.esforcos), 'high')),
      campo('Permissões', lista('permissoes', Object.entries(o.permissoes), 'auto'))),
    h('p', { class: 'discreto' }, 'Abre uma sessão do Claude Code neste computador, usando a sua assinatura. ',
      'Em "Automático", ele roda comandos e altera arquivos sem perguntar; o que ele pedir aparece na tela ao vivo. ',
      'Não envia nada ao YouTube.'),
    erro, h('div', {}, criar));
  forma.addEventListener('submit', async ev => {
    ev.preventDefault();
    criar.disabled = true;
    erro.replaceChildren();
    const corpo = { canal: estado.canal, ...Object.fromEntries(new FormData(forma)) };
    // Caixa desmarcada não vai no formulário: a escolha segue explícita.
    if (o.escolhe_voz) corpo.voz = corpo.elevenlabs ? 'elevenlabs' : 'edge';
    delete corpo.elevenlabs;
    try {
      await comCarregando('Conferindo o login e abrindo a sessão', () => api('/api/sessao/criar', corpo));
      Object.assign(novo, { forma: null, refazer: null });
      aoVivo.slug = null;
      location.hash = '#aovivo';
    } catch (falha) {
      erro.replaceChildren(h('div', { class: 'aviso erro' }, falha.message));
      criar.disabled = false;
    }
  });
  if (refazer) preencherOriginal(refazer, textoOriginal, notaOriginal);
  return forma;
}

// Claude Code: vale para os dois canais. Instalação e login são locais; o teste pergunta algo ao modelo.
const claude = { dados: null, erro: '', ocupada: false, login: null, acompanhando: false, codigo: null };

async function consultarClaude(rotulo, pedido) {
  claude.ocupada = true;
  claude.erro = '';
  pintarClaude();
  try {
    claude.dados = await comCarregando(rotulo, pedido);
    if (claude.dados.login) claude.login = claude.dados.login;
  }
  catch (erro) { claude.erro = erro.message; }
  claude.ocupada = false;
  pintarClaude();
  acompanharLogin();
}

// Login oficial: o Claude Code abre o navegador e o painel só acompanha até terminar.
async function pedirLogin(caminho, corpo = {}) {
  claude.erro = '';
  try { claude.login = await api('/api/claude/' + caminho, corpo); }
  catch (erro) { claude.erro = erro.message; }
  pintarClaude();
  acompanharLogin();
}

async function acompanharLogin() {
  if (claude.acompanhando || claude.login?.estado !== 'aguardando') return;
  claude.acompanhando = true;
  while (claude.login.estado === 'aguardando') {
    await new Promise(r => setTimeout(r, 1500));
    const antes = JSON.stringify(claude.login);
    try { claude.login = await api('/api/claude/login'); } catch { continue; }
    if (JSON.stringify(claude.login) !== antes) pintarClaude();
  }
  claude.acompanhando = false;
  claude.codigo = null;
  if (claude.login.estado !== 'concluido') return;
  consultarClaude('Verificando o Claude Code', () => api('/api/claude'));
  if (!claude.lendo) consultarLimites();
}

function esperaLogin() {
  const l = claude.login;
  if (l?.estado === 'falhou') return h('p', { class: 'texto-erro' }, l.erro);
  if (l?.estado === 'concluido') return h('p', {}, 'Login concluído.');
  if (l?.estado !== 'aguardando') return null;
  if (!claude.codigo) {  // guardado entre os redesenhos, para não apagar o que está sendo colado
    const campo = h('input', { type: 'password', autocomplete: 'off', required: true });
    claude.codigo = h('form', { class: 'form-conexao', onsubmit: ev => {
      ev.preventDefault();
      const codigo = campo.value;
      campo.value = '';
      pedirLogin('codigo', { codigo });
    } }, h('label', { class: 'campo' }, 'Se o site mostrar um código, cole aqui', campo),
      h('button', { type: 'submit', class: 'botao' }, 'Enviar código'));
  }
  return [h('p', {}, 'Conclua o login na página do Claude que abriu no navegador. ',
    l.endereco ? ['Se ela não abriu, ', link(l.endereco, 'abra por aqui'), '.'] : null), claude.codigo];
}

// Limites do plano: a consulta não gasta nada, mas abre um processo, então não se repete a cada redesenho.
async function consultarLimites() {
  claude.lendo = true;
  try { claude.limites = await api('/api/claude/limites'); }
  catch (erro) { claude.limites = { erro: erro.message, em: new Date().toISOString() }; }
  claude.lendo = false;
  pintarClaude();
}

function blocoLimites() {
  const l = claude.limites;
  if (!l) return h('p', { class: 'discreto' }, 'Lendo os limites do plano…');
  if (l.erro) return h('p', { class: 'texto-erro' }, l.erro);
  return [l.limites.map(x => {
    const texto = `${x.nome}: ${numero(x.usado)}% usado` + (x.reinicia ? ` · reinicia ${x.reinicia}` : '');
    return h('div', { class: 'limite-plano' }, h('p', { class: x.usado >= 80 ? 'texto-atencao' : '' }, texto),
      h('div', { class: 'progresso', role: 'img', 'aria-label': texto },
        h('div', { style: `width:${Math.min(100, x.usado)}%` })));
  }), h('p', { class: 'discreto' }, `Consultado ${quando(l.em)}. Consultar não gasta o plano.`)];
}

function pintarClaude() {
  const alvo = $('#claude-conexao');
  if (!alvo) return;
  const d = claude.dados;
  const nomes = { opus: 'Opus', sonnet: 'Sonnet', haiku: 'Haiku' };
  const situacao = !d ? (claude.erro ? 'Não foi possível verificar' : 'Verificando…')
    : !d.instalado ? 'Claude Code não encontrado' : d.conectado ? `Conectado à assinatura${d.plano ? ' ' + d.plano : ''}`
      : 'Sem login na assinatura';
  const testar = modelo => botao(`Testar ${nomes[modelo]}`, () => consultarClaude(`Perguntando ao ${nomes[modelo]}`,
    () => api('/api/claude/testar', { modelo })));
  const testes = Object.values(d?.testes || {}).map(t => h('p', { class: t.ok ? '' : 'texto-erro' },
    t.ok ? `✓ ${nomes[t.modelo]} respondeu em ${numero(t.segundos)} s (${t.id || 'modelo não informado'}), ${quando(t.em)}.`
      : `✕ ${nomes[t.modelo]} não respondeu, ${quando(t.em)}: ${t.erro}`));
  alvo.replaceChildren(...[
    h('div', {}, h('h2', {}, 'Claude'), h('p', { class: 'discreto' }, 'Cria e conduz os vídeos pelo painel, nos dois canais')),
    h('div', {}, h('strong', {}, situacao), d?.versao ? h('p', { class: 'discreto' }, `Claude Code ${d.versao.split(' ')[0]}`) : null),
    h('div', { class: 'acoes' }, claude.ocupada ? null : claude.login?.estado === 'aguardando'
      ? botao('Cancelar login', () => pedirLogin('cancelar')) : [
      d?.instalado && !d.conectado ? botao('Entrar', () => pedirLogin('entrar'), 'primario') : null,
      botao('Verificar', () => {
        consultarClaude('Verificando o Claude Code', () => api('/api/claude'));
        if (!claude.lendo) consultarLimites();
      }),
      d?.conectado ? [testar('opus'), testar('sonnet'), testar('haiku'), botao('Trocar conta', () => {
        if (confirm('Entrar com outra conta troca o login do Claude Code em todo este computador, inclusive no terminal. Continuar?')) {
          pedirLogin('entrar');
        }
      })] : null]),
    h('div', { class: 'mensagem-conexao', role: 'status' }, claude.erro ? h('p', { class: 'texto-erro' }, claude.erro) : null,
      esperaLogin(),
      d?.erro ? h('p', { class: 'texto-erro' }, d.erro) : null, d && !d.conectado ? null : blocoLimites(), testes,
      d?.conectado ? h('p', { class: 'discreto' }, 'O teste faz uma pergunta curta ao modelo e usa um pouco do seu plano.') : null),
  ]);
}

function linhaClaude() {
  queueMicrotask(() => {
    pintarClaude();
    if (!claude.dados && !claude.ocupada) consultarClaude('Verificando o Claude Code', () => api('/api/claude'));
    if (!claude.lendo && !(Date.now() - Date.parse(claude.limites?.em) < 30000)) consultarLimites();
  });
  return h('section', { class: 'linha-conexao', id: 'claude-conexao' });
}

const eleven = { dados: null, ocupada: false, erro: '', recusa: '', aviso: '', formulario: null };

async function pedirEleven(rotulo, pedido, aviso = '') {
  eleven.ocupada = true;
  eleven.erro = eleven.recusa = eleven.aviso = '';
  pintarEleven();
  try {
    eleven.dados = await comCarregando(rotulo, pedido);
    eleven.aviso = aviso;
  }
  // Chave nova recusada não muda a que está em uso: o saldo dela continua na tela.
  catch (erro) { eleven[aviso ? 'recusa' : 'erro'] = erro.message; }
  eleven.ocupada = false;
  pintarEleven();
}

const consultarEleven = () => pedirEleven('Consultando a ElevenLabs', () => api('/api/elevenlabs'));

// Guardado entre os redesenhos, para não apagar a chave que está sendo colada.
function formularioEleven() {
  if (eleven.formulario) return eleven.formulario;
  const campo = h('input', { type: 'password', autocomplete: 'off', required: true });
  eleven.formulario = h('form', { class: 'form-conexao', onsubmit: ev => {
    ev.preventDefault();
    const chave = campo.value;
    campo.value = '';
    pedirEleven('Conferindo a chave na ElevenLabs', () => api('/api/elevenlabs/guardar', { chave }),
      'Chave guardada. Vale para as sessões de produção que o painel abrir a partir de agora.');
  } },
    h('p', { class: 'discreto' }, 'Crie a chave em ', link('https://elevenlabs.io/app/settings/api-keys', 'ElevenLabs, em API Keys'),
      ', com acesso a Text to Speech e a leitura do usuário (User: Read). Conferir a chave não gasta créditos.'),
    h('label', { class: 'campo' }, 'Chave da ElevenLabs', campo),
    h('button', { type: 'submit', class: 'botao primario' }, 'Conferir e guardar'));
  return eleven.formulario;
}

function pintarEleven() {
  const alvo = $('#elevenlabs-conexao');
  if (!alvo) return;
  const d = eleven.dados;
  const comUso = d?.limite !== undefined && !eleven.erro;
  const falha = eleven.erro || d?.erro;
  const situacao = comUso ? `Conectado${d.plano ? `, plano ${d.plano}` : ''}`
    : d && !d.configurada ? 'Chave não configurada' : falha ? 'Não foi possível consultar' : 'Consultando…';
  const uso = comUso ? `${numero(d.usados)} de ${numero(d.limite)} créditos usados`
    + (d.porcentagem === null ? '' : ` (${numero(d.porcentagem)}%)`) : '';
  const aberto = !eleven.aviso && alvo.querySelector('details')?.open;
  alvo.replaceChildren(...[
    h('div', {}, h('h2', {}, 'ElevenLabs'), h('p', { class: 'discreto' }, 'Voz das narrações, nos dois canais')),
    h('div', {}, h('strong', {}, situacao), uso ? h('p', {}, uso) : null,
      d?.origem ? h('p', { class: 'discreto' }, d.origem === 'painel' ? 'Chave guardada no painel'
        : 'Chave da variável do Windows') : null),
    h('div', { class: 'acoes' }, eleven.ocupada ? null : [botao('Atualizar', consultarEleven),
      d?.origem === 'painel' ? botao('Remover chave', () => {
        if (confirm('Remover a chave guardada no painel? Se houver uma na variável do Windows, ela volta a ser usada.')) {
          pedirEleven('Removendo a chave', () => api('/api/elevenlabs/esquecer', {}), 'Chave removida do painel.');
        }
      }) : null]),
    h('div', { class: 'mensagem-conexao', role: 'status' },
      falha ? h('p', { class: 'texto-erro' }, falha) : null,
      comUso && d.porcentagem !== null ? h('div', { class: 'progresso', role: 'img', 'aria-label': uso },
        h('div', { style: `width:${Math.min(100, d.porcentagem)}%` })) : null,
      comUso ? h('p', { class: 'discreto' }, [`Restam ${numero(d.restantes)}`,
        d.renova_em && `renova em ${data(d.renova_em, false)}`, `consultado ${quando(d.verificado_em)}`]
        .filter(Boolean).join(' · ')) : null,
      eleven.recusa ? h('p', { class: 'texto-erro' }, eleven.recusa) : null,
      eleven.aviso ? h('p', {}, eleven.aviso) : null),
    d ? h('details', { class: 'troca-conexao', open: !d.configurada || Boolean(eleven.recusa) || aberto },
      h('summary', {}, d.configurada ? 'Trocar a chave' : 'Informar a chave'), formularioEleven()) : null,
  ].filter(Boolean));
}

function linhaElevenLabs() {
  queueMicrotask(() => {
    pintarEleven();
    if (!eleven.ocupada) consultarEleven();
  });
  return h('section', { class: 'linha-conexao', id: 'elevenlabs-conexao' });
}

const PAGINAS = {
  conexoes() {
    if (!estado.dados.conexoes) return [h('h1', {}, 'Conexões'), vazio('Reinicie esta instância do painel para abrir Conexões.')];
    return [h('h1', {}, 'Conexões'),
      linhaConexao('youtube', 'YouTube', 'Envios, inventário, agendamentos e comentários'),
      linhaConexao('analytics', 'Analytics', 'Leitura de métricas e retenção'),
      linhaInstagram(),
      linhaClaude(),
      linhaElevenLabs()];
  },
  visao() {
    const d = estado.dados;
    const agendados = todos().filter(e => e.situacao === 'agendado').sort(porData);
    const pendentes = retomas();
    const revisar = [...pendentes, ...prontosParaRevisar()];
    const incompletos = comMaterialFaltando().length;
    const abertas = d.episodios.filter(e => e.situacao === 'producao').length;
    const avisos = [];
    if (!d.autenticado) avisos.push(['YouTube desconectado. ', h('a', { href: '#conexoes' }, 'Conectar YouTube')]);
    if (d.erro_catalogo) avisos.push('Catálogo: ' + d.erro_catalogo);
    if (d.erro_envios) avisos.push(d.erro_envios);
    if (!d.inventario && d.autenticado) avisos.push('Atualize o YouTube para identificar vídeos enviados pelo Studio.');
    else if (d.inventario?.partial) avisos.push('A última leitura do YouTube ficou incompleta.');
    const comAviso = d.episodios.filter(e => e.avisos.length && !e.ignorado && e.situacao !== 'incompleto');
    const livre = proximoDiaLivre().slice(0, 10), amanha = proximoDia(diaISO(Date.now()));
    const semPressa = (texto, href, acao, onclick) => h('li', {}, h('span', {}, texto), h('a', { href, onclick }, acao));
    return [
      h('header', { class: 'cabecalho-tela' }, h('div', {},
        h('h1', {}, !revisar.length ? 'Nenhum vídeo espera a sua revisão'
          : revisar.length === 1 ? '1 vídeo espera a sua revisão' : `${revisar.length} vídeos esperam a sua revisão`),
        h('p', { class: 'discreto' }, livre === amanha ? `Amanhã, ${diaPorExtenso(amanha)}, ainda não tem vídeo agendado.`
          : `A agenda está cheia até ${diaPorExtenso(proximoDia(livre, -1))}. O próximo dia livre é ${diaPorExtenso(livre)}.`)),
      h('div', { id: 'acao-visao' })),
      avisos.map(a => h('p', { class: 'aviso' }, a)),
      comAviso.length ? h('section', { class: 'aviso pendencias' }, h('h2', {}, 'Precisa de atenção'),
        h('ul', { class: 'lista-pendencias' },
          comAviso.map(e => h('li', {}, titulo(e), h('p', { class: 'discreto' }, e.avisos.join(' ')))))) : null,
      revisar.length ? h('section', { 'aria-label': 'Vídeos para revisar' },
        h('ul', { class: 'revisoes', role: 'list' }, revisar.slice(0, 3).map((e, i) => cartaoRevisao(e, i === 0))),
        revisar.length > 3 ? h('p', {}, h('a', { href: '#envios', onclick: irParaFila(pendentes.length ? 'retoma' : 'pronto') },
          `Ver os ${revisar.length} na fila de envio`)) : null)
        : h('p', {}, h('a', { href: '#novovideo' }, 'Começar um vídeo novo'), ' ou ', h('a', { href: '#pautas' }, 'escolher uma pauta'), '.'),
      agenda(agendados),
      h('section', {}, h('div', { class: 'secao-titulo' }, h('h2', {}, 'Sem pressa')), h('ul', { class: 'sem-pressa', role: 'list' },
        incompletos ? semPressa(incompletos === 1 ? '1 vídeo com material faltando' : `${incompletos} vídeos com material faltando`,
          '#envios', 'Ver lista', irParaFila('incompleto')) : null,
        abertas ? semPressa(abertas === 1 ? '1 produção aberta' : `${abertas} produções abertas`, '#producao', 'Ver produções') : null,
        semPressa('Comentários sem resposta, buscados só quando você pedir', '#comentarios', 'Buscar comentários'))),
    ];
  },

  envios() {
    const filtro = estado.filtros.envios ||= { texto: '', opcao: 'pronto' };
    const grupos = { pronto: prontosParaRevisar(), retoma: retomas(), incompleto: comMaterialFaltando(),
      oculto: estado.dados.episodios.filter(e => e.ignorado) };
    const abas = { pronto: 'Prontos', retoma: 'Envios pendentes', incompleto: 'Faltando material', oculto: 'Ocultos' };
    const vazios = { pronto: 'Nenhum vídeo pronto para revisão.', retoma: 'Nenhum envio pendente.',
      incompleto: 'Nenhum vídeo com materiais faltando.', oculto: 'Nenhum vídeo oculto.' };
    const itens = h('div', {});
    const redesenhar = () => {
      const texto = filtro.texto.toLocaleLowerCase('pt-BR').trim();
      const encontrados = grupos[filtro.opcao].filter(e => bate(texto, e.titulo, e.slug, e.catalogo_id));
      itens.replaceChildren(listaFila(encontrados, texto ? 'Nenhum vídeo desta aba corresponde à busca.' : vazios[filtro.opcao]));
    };
    const filtros = h('div', { class: 'abas', role: 'group', 'aria-label': 'Situação na fila' });
    for (const [chave, rotulo] of Object.entries(abas)) {
      const aba = botao(`${rotulo} (${grupos[chave].length})`, () => {
        filtro.opcao = chave;
        for (const b of filtros.children) b.setAttribute('aria-pressed', String(b === aba));
        redesenhar();
      });
      aba.setAttribute('aria-pressed', String(filtro.opcao === chave));
      filtros.append(aba);
    }
    redesenhar();
    const livre = proximoDiaLivre();
    return [
      h('header', { class: 'cabecalho-tela' }, h('div', {}, h('h1', {}, 'Fila de envio'),
        livre ? h('p', { class: 'discreto' }, `O próximo dia livre na agenda é ${diaPorExtenso(livre.slice(0, 10))}.`) : null),
      h('input', { class: 'busca-fila', type: 'search', placeholder: 'Buscar vídeo', 'aria-label': 'Buscar na fila', value: filtro.texto,
        oninput: ev => { filtro.texto = ev.target.value; redesenhar(); } })),
      estado.diaLivre ? h('div', { class: 'dia-escolhido' },
        h('p', {}, h('strong', {}, `Escolha o vídeo para ${diaPorExtenso(estado.diaLivre)}.`), ' A data já vai preenchida.'),
        botao('Cancelar', ev => { estado.diaLivre = null; ev.target.parentElement.remove(); })) : null,
      estado.dados.erro_envios ? h('p', { class: 'texto-erro' }, estado.dados.erro_envios) : null,
      h('section', {}, filtros, itens),
    ];
  },

  calendario() {
    const semana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    const hoje = diaISO(Date.now());
    const [ano, mes] = (estado.mes ||= hoje.slice(0, 7)).split('-').map(Number);
    const mudar = delta => { estado.mes = new Date(Date.UTC(ano, mes - 1 + delta, 1)).toISOString().slice(0, 7); desenharPagina(); };
    const porDia = {};
    for (const e of todos().filter(e => e.data && NO_YOUTUBE.includes(e.situacao)).sort(porData)) (porDia[diaISO(e.data)] ||= []).push(e);
    const inicio = new Date(Date.UTC(ano, mes - 1, 1));
    const recuo = inicio.getUTCDay();
    const semanas = Math.ceil((recuo + new Date(Date.UTC(ano, mes, 0)).getUTCDate()) / 7);
    inicio.setUTCDate(1 - recuo);
    const doMes = Object.entries(porDia).filter(([dia]) => dia.startsWith(estado.mes)).flatMap(([, itens]) => itens);
    const legenda = [...new Set(doMes.map(e => e.situacao))].map(s => `${SITUACOES[s][2]} ${SITUACOES[s][0].toLocaleLowerCase('pt-BR')}`);
    const celulas = [...Array(semanas * 7)].map((_, i) => {
      const dia = new Date(inicio.getTime() + i * 86400000).toISOString().slice(0, 10);
      const itens = porDia[dia] || [];
      return h('div', { class: 'dia' + (dia.slice(0, 7) !== estado.mes ? ' fora' : '') + (dia === hoje ? ' hoje' : '') +
          (itens.length ? '' : ' sem-video') },
        h('div', { class: 'discreto' }, Number(dia.slice(8)), h('span', { class: 'dia-semana' }, ' · ' + semana[i % 7])),
        itens.map(e => {
          const descricao = `${e.titulo} — ${SITUACOES[e.situacao][0]}, ${data(e.data)}`;
          return h('button', { type: 'button', class: `selo ${SITUACOES[e.situacao][1]} ${e.situacao}`,
            title: descricao, 'aria-label': descricao,
            onclick: () => e.externo ? window.open(e.url, '_blank', 'noopener') : abrirFicha(e.slug) },
            h('span', {}, h('i', { 'aria-hidden': 'true' }, SITUACOES[e.situacao][2]), ' ', rotuloCurto(e)));
        }));
    });
    const nome = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(ano, mes - 1, 1)));
    return [
      h('h1', {}, 'Calendário'),
      h('div', { class: 'barra' }, botao('‹ Anterior', () => mudar(-1)), h('strong', {}, nome), botao('Próximo ›', () => mudar(1)),
        botao('Hoje', () => { estado.mes = null; desenharPagina(); }),
        h('span', { class: 'discreto' }, [...(legenda.length ? legenda : ['nenhum vídeo neste mês']), 'horários de Fortaleza'].join(' · '))),
      h('div', { class: 'mes' }, semana.map(n => h('div', { class: 'nome' }, n)), celulas),
    ];
  },

  videos() {
    const opcoes = [['', 'Todas as situações'], ...NO_YOUTUBE.map(s => [s, SITUACOES[s][0]])];
    return [
      h('h1', {}, 'No YouTube'),
      comBusca('videos', 'Buscar vídeo', opcoes, (texto, opcao, filtro, refazer) => {
        const itens = todos().filter(e => NO_YOUTUBE.includes(e.situacao)
          && (!opcao || e.situacao === opcao) && bate(texto, e.titulo, e.slug || '', e.video_id || ''));
        const [daPagina, controles] = paginar(itens.sort((a, b) => (filtro.ordem === 'vistas'
          ? (b.visualizacoes ?? -1) - (a.visualizacoes ?? -1) : 0) || porData(b, a)), filtro, refazer);
        const semContagem = itens.length && itens.every(e => e.visualizacoes === null || e.visualizacoes === undefined);
        return [semContagem ? vazio('Use “Atualizar do YouTube” para ver as visualizações.') : null,
          tabela(['', 'Título', 'Data', 'Situação', 'Visualizações', 'Legenda / capa', 'Link'], daPagina.map(e => [
            e.externo ? td(h('span', { class: 'mini' })) : capa(e),
            td(titulo(e), h('div', { class: 'discreto' }, e.externo ? 'sem episódio local correspondente' : [e.slug, e.origem ? ' · por ' + e.origem : ''])),
            num(data(e.data)), td(selo(e.situacao)), num(numero(e.visualizacoes)),
            td(e.envio ? [e.envio.legenda === 'sent' ? '✓ legenda' : '▲ legenda', ' · ', e.envio.capa === 'sent' ? '✓ capa' : '▲ capa'] : '—'),
            td(h('div', { class: 'acoes-video' },
              e.url ? h('a', { href: e.url, target: '_blank', rel: 'noopener', class: 'botao pequeno' }, 'Abrir') : '—',
              ['publicado', 'nao_listado'].includes(e.situacao) && e.video_id
                ? botao('Refazer', () => refazerVideo(e), 'pequeno') : null)),
          ])), controles];
      }, [['', 'Mais recentes'], ['vistas', 'Mais visualizados']]),
    ];
  },

  aovivo() {
    if (aoVivo.canal !== estado.canal) Object.assign(aoVivo, { canal: estado.canal, slug: null, dados: null, erro: '' });
    aoVivo.desenhado = aoVivo.opcoes = '';
    queueMicrotask(() => {
      mostrarEscolha();
      if (aoVivo.dados) buscarAoVivo(); else comCarregando('Carregando a produção', buscarAoVivo);
    });
    queueMicrotask(mostrarSessao);
    queueMicrotask(mostrarMaterial);
    const recolhido = (chave, nome, ...corpo) => h('details', { class: 'vivo-detalhes', open: aoVivo[chave],
      ontoggle: ev => {
        aoVivo[chave] = ev.target.open;
        const conversa = sessaoPainel.caixa?.conversa;
        if (conversa && ev.target.open) conversa.scrollTop = conversa.scrollHeight;
      } }, h('summary', {}, nome), corpo);
    return [
      h('header', { class: 'cabecalho-tela' }, h('div', { id: 'aovivo-titulo' }, desenharTitulo()), h('div', { id: 'aovivo-escolha' })),
      h('section', { id: 'aovivo-etapas', 'aria-label': 'Etapas do vídeo' }, desenharEtapas()),
      h('div', { class: 'duo sem-peca' }, h('div', { id: 'aovivo-principal' }),
        h('div', { class: 'vivo-agora' },
          h('div', { id: 'aovivo-decisao', class: 'decisao' }, h('div', { id: 'aovivo-sessao' }), h('div', { id: 'aovivo-acoes' })),
          h('div', { id: 'aovivo-faixa' }, desenharFaixa()))),
      h('section', { id: 'aovivo-material', hidden: true }, h('h2', {}, 'Material do vídeo'), h('div', { class: 'abas' }),
        h('div', { class: 'aba-corpo' })),
      h('section', {}, recolhido('conversa', 'Conversa com o Claude', h('div', { id: 'aovivo-conversa' })),
        recolhido('detalhes', 'Detalhes técnicos', h('div', { id: 'aovivo-numeros' }, desenharAoVivo())))];
  },

  novovideo() {
    queueMicrotask(montarNovo);
    return [h('h1', {}, 'Novo vídeo'), h('div', { id: 'novo' }, vazio('Carregando…'))];
  },

  producao() {
    return [
      h('h1', {}, 'Todas as produções'),
      vazio('Estado conforme o último registro de cada episódio; abra o vídeo e use "Conferir aprovações" para validar os arquivos.'),
      comBusca('producao', 'Buscar episódio', null, texto => tabela(['Título', 'Etapas', 'Próxima etapa', 'Estado'],
        estado.dados.episodios.filter(e => ['producao', 'erro', 'legado'].includes(e.situacao) && bate(texto, e.titulo, e.slug)).map(e => {
          const p = e.producao || { ok: 0, total: 0 };
          return [td(titulo(e), h('div', { class: 'discreto' }, e.slug)),
            td(h('div', { class: 'progresso', role: 'img', 'aria-label': `${p.ok} de ${p.total} etapas` },
              h('div', { style: `width:${p.total ? 100 * p.ok / p.total : 0}%` })), h('span', { class: 'discreto' }, `${p.ok} de ${p.total}`)),
            td(p.proxima || '—'), td(e.situacao === 'erro' ? e.avisos.join(' ') : e.situacao === 'legado' ? selo('legado') : (p.estado_proxima || 'não executada'))];
        }))),
    ];
  },

  pautas() {
    const d = estado.dados;
    const status = [...new Set(d.catalogo.map(p => p.status))];
    const rec = d.recomendacoes;
    return [
      h('h1', {}, 'Pautas'),
      h('div', { class: 'blocos' }, status.map(s => h('div', { class: 'bloco' }, h('b', {}, d.catalogo.filter(p => p.status === s).length), s.toLocaleLowerCase('pt-BR')))),
      h('h2', {}, 'Recomendações de tema'),
      rec ? h('div', { class: 'cartao' }, vazio('Coleta de ' + data(rec.coletado_em) + '. Sinal relativo de uma amostra, não previsão de visualizações.'),
        rec.itens.length ? h('ul', { class: 'lista' }, rec.itens.map(r => h('li', {}, h('span', {}, `${r.id} — ${r.titulo}`),
          h('span', { class: 'discreto' }, `${numero(r.multiplo)}× a mediana · ${r.canais} canal(is)`))))
          : h('p', {}, `Nenhuma das suas ${rec.pesquisados ?? ''} pautas passou no filtro: ${rec.sem_dados} sem vídeos comparáveis e ${rec.sem_sinal} sem sinal em 2 canais.`)) : vazio('Nenhuma coleta ainda.'),
      estado.erroPautas?.canal === estado.canal ? h('p', { class: 'aviso erro', role: 'alert' }, estado.erroPautas.texto) : null,
      h('p', {}, pesquisar('Medir minhas pautas no YouTube (demora alguns minutos)', 'recomendar')),
      d.temas?.disponivel ? vazio('Se nenhuma pauta passar, o painel busca sozinho temas novos do seu nicho, usando um pouco do seu plano do Claude.') : null,
      temasNovos(d.temas),
      h('h2', {}, 'Catálogo'),
      comBusca('pautas', 'Buscar pauta', [['', 'Todos os status'], ...status.map(s => [s, s])], (texto, opcao) => tabela(['ID', 'Título', 'Acontecimento', 'Status', 'Vídeo'],
        d.catalogo.filter(p => (!opcao || p.status === opcao) && bate(texto, p.id, p.titulo, p.acontecimento || '')).map(p => [
          num(p.id), td(p.slug ? h('button', { type: 'button', class: 'link', onclick: () => abrirFicha(p.slug) }, p.titulo) : p.titulo),
          td(p.acontecimento || '—'), td(p.status), td(p.url ? h('a', { href: p.url, target: '_blank', rel: 'noopener' }, 'abrir') : '—')]))),
      h('h2', {}, 'Conciliar catálogo com o YouTube'),
      vazio('Primeiro simula. Gravar marca PUBLICADO só onde há vídeo confirmado e entrega local comprovada.'),
      h('p', {}, comEspera('Simular', async () => { estado.conciliacao = await executar('momentos_plano'); desenharPagina(); })),
      conciliacao(),
    ];
  },

  comentarios() {
    const { canal, rede } = estado;
    const instagram = rede === 'instagram';
    const c = estado.comentarios[rede];
    const abas = h('div', { class: 'abas', role: 'group', 'aria-label': 'Rede' }, Object.entries(REDES).map(([chave, nome]) => {
      const aba = botao(nome, () => { estado.rede = chave; desenharPagina(); });
      aba.setAttribute('aria-pressed', String(rede === chave));
      return aba;
    }));
    if (instagram && !estado.dados.conexoes?.instagram?.salva) {
      return [h('h1', {}, 'Comentários'), abas, estado.dados.conexoes?.instagram
        ? vazio(['O Instagram deste canal não está conectado. ', h('a', { href: '#conexoes' }, 'Conectar em Conexões')])
        : vazio('Reinicie esta instância do painel para usar o Instagram.')];
    }
    return [
      h('h1', {}, 'Comentários'), abas,
      h('p', {}, comEspera('Buscar comentários sem resposta', async () => {
        const lidos = await executar('comentarios', { rede }, canal);
        if (canal !== estado.canal) return;
        // Só os desta rede recomeçam: o que foi escrito na outra aba continua lá.
        for (const antigo of c?.comments || []) {
          for (const mapa of [estado.respostas, estado.sugestoes, estado.cartoes]) delete mapa[antigo.comment_id];
        }
        estado.comentarios[rede] = lidos;
        if (location.hash === '#comentarios') desenharPagina();
      }, 'primario')),
      c ? [vazio(`${c.comments.length} sem resposta entre ${c.scanned} ${instagram ? 'comentários lidos' : 'conversas lidas'} em ${data(c.fetched_at)}.` + (c.partial ? ' Consulta incompleta.' : '')),
        (instagram && c.warnings || []).map(aviso => h('p', { class: 'aviso' }, aviso)),
        c.comments.length ? botaoSugerir(rede) : null,
        c.comments.map(cartaoComentario)]
        : vazio(instagram ? 'Lê todas as publicações do perfil; só roda quando você pedir.'
          : 'A consulta usa a cota da API do YouTube; só roda quando você pedir.'),
    ];
  },

  desempenho() {
    const relatorios = estado.dados.desempenho;
    return [
      h('h1', {}, 'Desempenho'),
      vazio('Relatórios de retenção já coletados. Para um vídeo novo, abra-o e use "Buscar retenção".'),
      relatorios.length ? relatorios.map(r => {
        const m = r.metricas || {};
        const bloco = (v, rotulo) => h('div', { class: 'bloco' }, h('b', {}, numero(v)), rotulo);
        return h('section', {}, h('h2', {}, r.titulo || r.slug), vazio(`${r.inicio} a ${r.fim}`),
          h('div', { class: 'blocos' }, bloco(m.views, 'visualizações'), bloco(m.averageViewPercentage, '% média assistida'),
            bloco(m.averageViewDuration, 'segundos médios'), bloco(m.subscribersGained, 'inscritos ganhos')),
          r.pontos.length ? h('div', { class: 'cartao' }, h('h3', {}, 'Retenção ao longo do vídeo (%)'), grafico(r.pontos)) : vazio('Sem curva de retenção neste período.'),
          r.limites.map(l => vazio(l)));
      }) : vazio('Nenhum relatório neste canal.'),
    ];
  },
};

function conciliacao() {
  const plano = estado.conciliacao;
  if (!plano) return null;
  const linhas = plano.entries.filter(e => !['unmatched', 'unchanged'].includes(e.state));
  const frase = h('input', { placeholder: 'Digite APLICAR', 'aria-label': 'Digite APLICAR' });
  return h('div', { class: 'cartao' },
    h('p', {}, Object.entries(plano.counts).map(([k, v]) => `${{ ready: 'prontos', unchanged: 'sem mudança', ambiguous: 'ambíguos', blocked: 'bloqueados', unmatched: 'sem correspondência' }[k]}: ${v}`).join(' · ')),
    tabela(['ID', 'Título', 'Resultado', 'Motivo'], linhas.map(e => [num(e.id), td(e.catalog_title), td(e.state), td(e.reason)])),
    plano.counts.ready ? h('p', {}, frase, ' ', comEspera('Gravar no catálogo', async () => {
      estado.conciliacao = await executar('momentos_aplicar', { confirmacao: frase.value.trim() }); await recarregar();
    }, 'primario')) : vazio('Nada pronto para gravar.'));
}

// As sugestões entram nos campos já na tela, sem redesenhar: um rascunho em revisão continua aberto.
function botaoSugerir(rede) {
  const situacao = h('p', { class: 'discreto', role: 'status' },
    'Preenche os campos vazios para você revisar. Usa um pouco do plano do Claude; nada é publicado.');
  return h('div', {}, h('p', {}, comEspera('Sugerir respostas com o Haiku', async () => {
    const canal = estado.canal;
    const r = await executar('sugerir_respostas', { rede }, canal);
    if (canal !== estado.canal) return;
    Object.assign(estado.sugestoes, r.sugestoes);
    for (const [id, s] of Object.entries(r.sugestoes)) {
      if (!(estado.respostas[id] || '').trim() && s.resposta) estado.respostas[id] = s.resposta;
      const cartao = estado.cartoes[id];
      if (!cartao) continue;
      cartao.texto.value = estado.respostas[id] || '';
      anotarSugestao(cartao.nota, s, estado.respostas[id]);
    }
    situacao.textContent = r.restantes
      ? `Sugestões preenchidas. Faltam ${r.restantes}: clique de novo.` : 'Sugestões preenchidas. Revise antes de salvar.';
  })), situacao);
}

function anotarSugestao(nota, s, noCampo = '') {
  if (!s) return;
  const seu = Boolean(s.resposta) && noCampo.trim() !== '' && noCampo !== s.resposta;
  nota.className = s.acao === 'responder' ? 'discreto' : 'aviso';
  nota.textContent = s.acao === 'ignorar' ? `O Haiku sugere não responder. ${s.motivo}`
    : !s.resposta ? `Sem sugestão: falta conferir. ${s.motivo}`
    : seu ? 'O texto do campo é seu; a sugestão não o substituiu.'
    : s.acao === 'conferir' ? `Confira antes de salvar. ${s.motivo}` : 'Sugestão do Haiku: revise antes de salvar.';
}

function cartaoComentario(c) {
  const instagram = Boolean(c.media_id);
  const rede = instagram ? 'instagram' : 'youtube';
  const destino = instagram ? { media_id: c.media_id } : { video_id: c.video_id };
  const texto = h('textarea', { placeholder: 'Sua resposta', 'aria-label': 'Sua resposta', maxlength: instagram ? 2200 : 10000,
    oninput: ev => { estado.respostas[c.comment_id] = ev.target.value; } });
  texto.value = estado.respostas[c.comment_id] || '';
  const nota = h('p', { role: 'status' });
  anotarSugestao(nota, estado.sugestoes[c.comment_id], texto.value);
  estado.cartoes[c.comment_id] = { texto, nota };
  const revisao = h('div', {});
  return h('div', { class: 'cartao', style: 'margin-bottom:10px' },
    h('div', { class: 'discreto' }, `${instagram ? '@' : ''}${c.author} · ${data(c.published_at)} · ${c.video_title || c.media_title} · `,
      h('a', { href: c.url, target: '_blank', rel: 'noopener' }, instagram ? 'ver no Instagram' : 'ver no YouTube')),
    h('p', {}, c.text), texto, nota,
    h('p', {}, comEspera('Salvar rascunho para revisar', async () => {
      const canal = estado.canal;
      const rascunho = await executar('rascunho', { rede, ...destino, comment_id: c.comment_id, texto: texto.value }, canal);
      const { plan } = rascunho;
      const frase = h('input', { placeholder: 'Digite RESPONDER', 'aria-label': 'Digite RESPONDER' });
      revisao.replaceChildren(h('h3', {}, 'Texto que será publicado ' + (instagram ? `como @${plan.account.username}` : 'em ' + plan.channel.title)),
        h('pre', { class: 'texto' }, instagram ? plan.text : plan.reply_text),
        h('p', {}, frase, ' ', comEspera('Publicar resposta', async () => {
          await executar('responder', { rede, draft_id: rascunho.draft_id, confirmacao: frase.value.trim() }, canal);
          revisao.replaceChildren(h('div', { class: 'aviso ok' }, 'Resposta publicada.'));
          // Ao trocar de aba e voltar, o que já foi respondido não aparece de novo como pendente.
          const lista = canal === estado.canal && estado.comentarios[rede];
          if (lista) lista.comments = lista.comments.filter(outro => outro.comment_id !== c.comment_id);
        }, 'primario')));
    })), revisao);
}

function grafico(pontos) {
  const L = 720, A = 240, esq = 40, dir = 10, topo = 10, base = 24;
  const teto = Math.max(100, Math.ceil(Math.max(...pontos.map(p => p[1])) / 50) * 50);
  const x = v => esq + (L - esq - dir) * v / 100, y = v => topo + (A - topo - base) * (1 - v / teto);
  const grade = [...Array(teto / 50 + 1)].map((_, i) => i * 50).map(v => [h('svg:line', { class: 'grade', x1: esq, x2: L - dir, y1: y(v), y2: y(v) }),
    h('svg:text', { x: esq - 6, y: y(v) + 4, 'text-anchor': 'end' }, v)]);
  const eixo = [0, 25, 50, 75, 100].map(v => h('svg:text', { x: x(v), y: A - 6, 'text-anchor': v === 0 ? 'start' : v === 100 ? 'end' : 'middle' }, v + '% do vídeo'));
  const guia = h('svg:line', { class: 'guia', y1: topo, y2: A - base, visibility: 'hidden' });
  const svg = h('svg:svg', { viewBox: `0 0 ${L} ${A}`, role: 'img', 'aria-label': 'Curva de retenção' }, grade, eixo,
    h('svg:path', { class: 'curva', d: pontos.map((p, i) => (i ? 'L' : 'M') + x(p[0]) + ' ' + y(p[1])).join('') }), guia);
  const dica = h('div', { class: 'dica', hidden: true });
  svg.addEventListener('pointermove', ev => {
    const caixa = svg.getBoundingClientRect();
    const pos = ((ev.clientX - caixa.left) / caixa.width * L - esq) / (L - esq - dir) * 100;
    const p = pontos.reduce((a, b) => Math.abs(b[0] - pos) < Math.abs(a[0] - pos) ? b : a);
    guia.setAttribute('x1', x(p[0])); guia.setAttribute('x2', x(p[0])); guia.setAttribute('visibility', 'visible');
    dica.hidden = false;
    dica.textContent = `${p[1].toFixed(1)}% assistindo em ${p[0].toFixed(0)}% do vídeo`;
    dica.style.left = Math.min(caixa.width - dica.offsetWidth, x(p[0]) / L * caixa.width + 8) + 'px';
    dica.style.top = '8px';
  });
  svg.addEventListener('pointerleave', () => { dica.hidden = true; guia.setAttribute('visibility', 'hidden'); });
  return h('div', { class: 'grafico' }, svg, dica);
}

// ---- ficha do episódio ----------------------------------------------------------------------------------------------
function proximoDiaLivre() {
  const ocupados = new Set(todos().filter(e => e.data && NO_YOUTUBE.includes(e.situacao)).map(e => diaISO(e.data)));
  for (let i = 1; i < 400; i++) {
    const dia = diaISO(Date.now() + i * 86400000);
    if (!ocupados.has(dia)) return dia + 'T08:00';
  }
  return '';
}

const dicaBloqueio = erro => erro.message.includes('Envio bloqueado')
  ? ' O projeto só envia ou altera vídeos com aprovações atuais; o painel não renova aprovações. Para um vídeo já enviado, faça a alteração no YouTube Studio.'
  : '';

function formularioEnvio(e, canal) {
  const atualizar = Boolean(e.envio);
  const anterior = e.envio || {};
  const resultado = h('div', {});
  const simNao = (nome, rotulo, valor) => h('fieldset', {}, h('legend', {}, rotulo),
    [['yes', 'Sim'], ['no', 'Não']].map(([v, r]) => h('label', {}, h('input', { type: 'radio', name: nome, value: v,
      required: true, checked: typeof valor === 'boolean' && (v === 'yes') === valor }), ' ', r)));
  const quando = h('input', { type: 'datetime-local', name: 'quando' });
  // Veio de um dia livre da agenda: a escolha já começa em Agendar, naquela data. Nada é enviado sem revisar o plano.
  const naVaga = Boolean(estado.diaLivre) && e.situacao !== 'publicado';
  if (naVaga) quando.value = estado.diaLivre + 'T08:00';
  const linhaData = h('p', { hidden: !naVaga }, h('label', { class: 'campo' }, 'Data e hora (Fortaleza)', quando), ' ',
    botao('Usar próximo dia livre às 08:00', () => { quando.value = proximoDiaLivre(); resultado.replaceChildren(); }, 'pequeno'));
  const form = h('form', { onsubmit: ev => ev.preventDefault(),
    onchange: ev => { resultado.replaceChildren(); if (ev.target.name === 'modo') linhaData.hidden = ev.target.value !== 'agendar'; } },
    h('fieldset', {}, h('legend', {}, 'Como enviar'), [['privado', 'Privado'], ['agendar', 'Agendar'], ['publico', 'Publicar agora']]
      .filter(([v]) => !(v === 'agendar' && e.situacao === 'publicado')).map(([v, r]) =>
      h('label', {}, h('input', { type: 'radio', name: 'modo', value: v, required: true, checked: naVaga && v === 'agendar' }), ' ', r))),
    linhaData,
    h('p', {}, h('label', { class: 'campo' }, 'Categoria', h('select', { name: 'categoria', required: true },
      h('option', { value: '' }, 'Escolha…'), estado.categorias.map(c => h('option', { value: c }, c))))),
    simNao('infantil', 'Conteúdo para crianças?', anterior.infantil),
    simNao('sintetico', 'Conteúdo alterado ou sintético (IA)?', anterior.sintetico),
    simNao('promocao', 'Tem promoção paga?'),
    atualizar ? vazio('Altera o mesmo vídeo já enviado, sem reenviar o MP4. Use a mesma categoria do envio original.') : null);
  const planejar = comEspera('Revisar plano (nada é enviado)', async () => {
    if (!form.reportValidity()) return;
    const campos = Object.fromEntries(new FormData(form));
    resultado.replaceChildren(vazio('Conferindo aprovações, arquivos e canal de destino…'));
    try {
      const r = await executar('planejar', { slug: e.slug, atualizar, ...campos }, canal);
      resultado.replaceChildren(revisaoEnvio(e, r, canal, atualizar, campos.categoria));
    } catch (erro) { resultado.replaceChildren(h('div', { class: 'aviso erro' }, erro.message, dicaBloqueio(erro))); }
  }, 'primario');
  return h('section', {}, h('h2', {}, atualizar ? 'Alterar agendamento ou privacidade' : 'Enviar ao YouTube'), form, planejar, resultado);
}

function revisaoEnvio(e, r, canal, atualizar, categoria) {
  const corpo = r.plano.body, st = corpo.status, sn = corpo.snippet;
  const sim = v => v === undefined ? 'não informado' : v ? 'sim' : 'não';
  const arquivos = Object.entries(r.plano.inputs).map(([nome, hash]) => `${nome} (${hash.slice(0, 10)})`).join(', ');
  const frase = h('input', { 'aria-label': 'Frase de confirmação', placeholder: r.frase, size: Math.max(30, r.frase.length), autocomplete: 'off' });
  const linha = (k, v) => [h('dt', {}, k), h('dd', {}, v)];
  return h('div', { class: 'cartao' }, h('h3', {}, 'Confira antes de executar'),
    r.efeito ? h('div', { class: 'aviso erro' }, r.efeito) : null, h('dl', {},
    linha('Canal', r.destino.title), linha('Operação', atualizar ? 'alterar o vídeo já enviado' : r.retomada ? 'retomar o envio original' : 'novo envio'), linha('Título', sn.title),
    linha('Privacidade', st.publishAt ? 'privado até a data agendada' : { public: 'público agora', private: 'privado', unlisted: 'não listado' }[st.privacyStatus]),
    linha('Agendado para', r.quando ? data(r.quando) + ' (Fortaleza)' : '—'), linha('Categoria', categoria ? `${categoria} (${sn.categoryId})` : sn.categoryId),
    linha('Para crianças', sim(st.selfDeclaredMadeForKids)), linha('Sintético (IA)', sim(st.containsSyntheticMedia)),
    linha('Promoção paga', sim(corpo.paidProductPlacementDetails?.hasPaidProductPlacement)),
    linha('Tamanho', (r.plano.size / 1048576).toFixed(0) + ' MB'), linha('Arquivos', arquivos)),
    atualizar ? null : vazio('A capa só sobe depois que o YouTube processa o vídeo; o envio espera isso (até 30 min). Deixe o painel aberto.'),
    h('p', {}, 'Para autorizar, digite ', h('strong', {}, r.frase)), frase, ' ',
    comEspera(atualizar ? 'Aplicar alteração' : r.retomada ? 'Retomar envio' : 'Enviar', async () => {
      try { await executar('enviar', { plano_id: r.plano_id, confirmacao: frase.value.trim() }, canal); }
      catch (erro) {
        await recarregar(); // o vídeo pode ter sido enviado mesmo com capa ou legenda pendente
        if (!atualizar && estado.canal === canal && estado.dados.episodios.find(x => x.slug === e.slug)?.envio) {
          await reabrirFicha(e.slug, canal, 'O vídeo foi enviado. Pendente: ' + erro.message);
        }
        throw erro;
      }
      await recarregar(); await reabrirFicha(e.slug, canal, 'Concluído no YouTube.');
    }, 'primario'));
}

function detalhesRetomada(upload) {
  if (upload.bloqueio) return upload.bloqueio;
  const fase = { initiating: 'Iniciando', uploading: 'Transferência', uploaded: 'Transferência concluída' }[upload.fase] || 'Plano registrado';
  const progresso = upload.tamanho ? ` · ${numero(upload.bytes / 1048576)} de ${numero(upload.tamanho / 1048576)} MiB` : '';
  return fase + progresso;
}

function revisarRetomada(e, canal) {
  const upload = e.retomada;
  const resultado = h('div', { 'aria-live': 'polite' });
  return h('section', {}, h('h2', {}, 'Envio pendente'), h('p', {}, detalhesRetomada(upload)),
    upload.agendado_para ? vazio('Agendamento original: ' + data(upload.agendado_para) + ' (Fortaleza)') : null,
    upload.ativa ? vazio('Acompanhe o andamento em Tarefas.') : upload.bloqueio ? null :
      comEspera('Revisar retomada', async () => {
        resultado.replaceChildren();
        const r = await executar('planejar_retomada', { slug: e.slug }, canal);
        resultado.replaceChildren(revisaoEnvio(e, r, canal, false));
      }, 'primario'), resultado);
}

function painelVinculo(e, canal) {
  const saida = h('div', { 'aria-live': 'polite' });
  const referencia = h('input', { type: 'text', name: 'referencia', required: true, autocomplete: 'off',
    maxlength: 500, placeholder: 'https://www.youtube.com/watch?v=…', oninput: () => saida.replaceChildren() });
  const simular = h('button', { type: 'submit', class: 'botao' }, 'Simular vínculo');
  return h('details', { class: 'vinculo', open: Boolean(e.parecidos?.length) }, h('summary', {}, 'Vincular vídeo existente'),
    h('form', { class: 'form-vinculo', onsubmit: async ev => {
      ev.preventDefault();
      const escolha = referencia.value.trim();
      simular.disabled = true;
      saida.replaceChildren(vazio('Conferindo o vídeo e a entrega local…'));
      try {
        const r = await executar('simular_vinculo', { slug: e.slug, referencia: escolha }, canal);
        if (escolha !== referencia.value.trim()) return;
        const entrada = r.entrada;
        const frase = h('input', { 'aria-label': 'Frase para confirmar o vínculo', autocomplete: 'off', placeholder: r.frase });
        const confirmar = r.vinculo_id ? [
          h('p', {}, 'O vínculo será registrado no catálogo deste canal. Digite ', h('strong', {}, r.frase), '.'),
          h('div', { class: 'acoes' }, frase, comEspera('Gravar vínculo', async () => {
            await executar('aplicar_vinculo', { vinculo_id: r.vinculo_id, confirmacao: frase.value.trim() }, canal);
            if (estado.canal === canal) { await recarregar(); await reabrirFicha(e.slug, canal, 'Vínculo registrado no catálogo.'); }
          }, 'primario')),
        ] : [];
        saida.replaceChildren(h('p', {}, h('strong', {}, `${entrada.id} · ${r.canal.title}`),
          entrada.remote_title ? ' · ' + entrada.remote_title : '', entrada.video_id ? ' · ' + entrada.video_id : ''),
        h('p', { class: r.vinculo_id ? '' : 'texto-atencao' }, entrada.reason), ...confirmar);
      } catch (erro) {
        if (escolha === referencia.value.trim()) saida.replaceChildren(h('p', { class: 'texto-erro' }, erro.message));
      } finally { simular.disabled = false; }
    } }, h('label', { class: 'campo' }, 'ID ou URL do vídeo', referencia), simular),
    e.parecidos?.length ? h('div', { class: 'acoes candidatos-vinculo' }, e.parecidos.map(p =>
      botao('Usar ' + p.titulo, () => { referencia.value = p.url; saida.replaceChildren(); referencia.focus(); }, 'pequeno'))) : null,
    saida);
}

// Depois de uma espera longa o usuário pode estar em outro vídeo: só atualiza a ficha se ainda for a mesma.
async function reabrirFicha(slug, canal, mensagem) {
  const ficha = $('#ficha');
  if (ficha.open && ficha.dataset.slug === slug && ficha.dataset.canal === canal) await abrirFicha(slug, mensagem);
}

async function abrirFicha(slug, mensagem) {
  const canal = estado.canal;
  const e = estado.dados.episodios.find(x => x.slug === slug);
  if (!e) return;
  const textos = await comCarregando('Abrindo o vídeo',
    () => api(`/api/textos?canal=${encodeURIComponent(canal)}&slug=${encodeURIComponent(slug)}`));
  const ficha = $('#ficha');
  Object.assign(ficha.dataset, { slug, canal });
  const conferencia = h('div', {});
  const copiavel = (rotulo, valor) => valor ? [h('h3', {}, rotulo, ' ', botao('Copiar', async ev => {
    await navigator.clipboard.writeText(valor); ev.target.textContent = 'Copiado';
  }, 'pequeno')), h('pre', { class: 'texto' }, valor)] : null;
  const enviavel = e.situacao === 'pronto' || (e.envio && NO_YOUTUBE.includes(e.situacao));
  const vinculavel = e.catalogo_id && !e.retomada?.ativa && !e.envio && e.origem !== 'catálogo';
  ficha.replaceChildren(
    h('div', { class: 'topo' }, h('div', {}, h('h2', {}, e.titulo), selo(e.situacao), ' ',
      h('span', { class: 'discreto' }, [e.slug, e.estilo, duracao(e.duracao), e.data ? data(e.data) : null].filter(Boolean).join(' · ')),
      e.url ? [' · ', h('a', { href: e.url, target: '_blank', rel: 'noopener' }, 'abrir no YouTube')] : null),
      botao('Fechar', () => ficha.close())),
    h('div', { class: 'corpo' },
      h('div', {},
        e.arquivos?.video ? h('video', { src: midia(slug, 'video'), poster: e.arquivos.capa ? midia(slug, 'capa') : null, controls: true, preload: 'none' }) : null,
        e.arquivos?.capa ? h('img', { src: midia(slug, 'capa'), alt: 'Capa do vídeo' }) : null,
        e.arquivos?.srt ? h('a', { href: midia(slug, 'srt'), target: '_blank' }, 'ver legenda (SRT)') : null),
      h('div', {},
        mensagem ? h('div', { class: 'aviso ok' }, mensagem) : null,
        e.avisos.map(a => h('div', { class: 'aviso' }, a)),
        alertaDuplicado(e),
        h('div', { class: 'barra' },
          comEspera('Conferir aprovações', async () => {
            const etapas = await executar('conferir', { slug }, canal);
            const ruins = etapas.filter(x => x.status !== 'passed');
            conferencia.replaceChildren(ruins.length ? tabela(['Etapa', 'Estado', 'Motivo'], ruins.map(x => [td(x.id), td(x.status), td(x.reason)]))
              : h('div', { class: 'aviso ok' }, 'Todas as etapas conferem com os arquivos atuais.'));
          }),
          e.video_id ? comEspera('Consultar no YouTube', async () => {
            const r = await executar('status_remoto', { slug }, canal);
            const v = r.remote?.items?.[0];
            conferencia.replaceChildren(h('pre', { class: 'texto' }, v ? JSON.stringify({ status: v.status, processamento: v.processingDetails?.processingStatus }, null, 2)
              : 'Sem registro de envio para consultar ou vídeo indisponível.'));
          }) : null,
          e.envio ? comEspera('Reenviar legenda e capa', async () => {
            if (!confirm('Enviar legenda e capa deste episódio para o vídeo já registrado no YouTube?')) return;
            try { await executar('recursos', { slug, confirmacao: 'sim' }, canal); }
            catch (erro) { throw new Error(erro.message + dicaBloqueio(erro)); }
            await recarregar(); await reabrirFicha(slug, canal, 'Legenda e capa conferidas.');
          }) : null,
          e.video_id ? comEspera('Buscar retenção', async () => {
            const existe = estado.dados.desempenho.some(r => r.slug === slug);
            await executar('retencao', { slug, sobrescrever: existe }, canal); await recarregar(); ficha.close(); location.hash = '#desempenho';
          }) : null),
        conferencia,
        vinculavel ? painelVinculo(e, canal) : null,
        e.retomada ? revisarRetomada(e, canal) : enviavel ? formularioEnvio(e, canal)
          : e.video_id ? vazio('Sem registro de envio deste projeto: alterações neste vídeo são feitas no YouTube Studio.') : null,
        copiavel('Título', textos['título']), copiavel('Descrição', textos['descrição']), copiavel('Tags', textos.tags),
        copiavel('Ao publicar', textos['ao publicar']), copiavel('TikTok — legenda', textos['tiktok — legenda']),
        e.producao ? h('details', {}, h('summary', {}, `Etapas registradas (${e.producao.ok} de ${e.producao.total})`),
          h('ul', { class: 'lista' }, e.producao.etapas.map(x => h('li', {}, x.id, h('span', { class: 'discreto' }, x.estado || 'não executada'))))) : null)));
  if (!ficha.open) ficha.showModal();
  ficha.scrollTop = 0;
}

$('#ficha').addEventListener('close', () => $('#ficha').replaceChildren()); // para o vídeo

// ---- início ---------------------------------------------------------------------------------------------------------
// Números do menu: o que espera o usuário na fila e na produção aberta pelo painel.
function producaoEspera() {
  const p = sessaoPainel.dados;
  if (!p || p.canal !== estado.canal) return false;
  const entregue = aoVivo.dados?.painel?.entregue
    || estado.dados?.episodios.some(e => e.titulo === p.tema && e.situacao !== 'producao');
  return p.pedidos.length > 0 || p.mensagens.some(m => m.aprovacoes?.some(a => a.pendente))
    || (!entregue && p.ativa && ['aguardando', 'erro'].includes(p.estado));
}

function mostrarContadores() {
  if (!estado.dados) return;
  const contagens = { '#envios': [prontosParaRevisar().length + retomas().length, 'para revisar'],
    '#aovivo': [producaoEspera() ? 1 : 0, 'esperando você'] };
  for (const [href, [n, rotulo]] of Object.entries(contagens)) {
    const alvo = document.querySelector(`#menu a[href="${href}"]`);
    if (alvo.querySelector('.contador')?.textContent === String(n)) continue;
    alvo.querySelector('.contador')?.remove();
    if (n) alvo.append(h('b', { class: 'contador', 'aria-label': `${n} ${rotulo}` }, n));
  }
  const total = Object.values(contagens).reduce((soma, [n]) => soma + n, 0);
  preencher($('#abrir-menu'), 'Menu', total ? h('b', { class: 'contador', 'aria-label': `${total} esperando você` }, total) : null);
}

// Fora da Produção ao vivo ninguém mais consulta a sessão, e o aviso do menu ficaria parado.
async function vigiarSessao() {
  if (!document.hidden && location.hash !== '#aovivo') {
    try {
      sessaoPainel.dados = (await api('/api/sessao')).producao;
      mostrarContadores();
    } catch { /* o painel foi fechado: a próxima ação mostra o erro */ }
  }
  setTimeout(vigiarSessao, 20000);
}

function desenharPagina() {
  if (!estado.dados) return;
  const nome = Object.hasOwn(PAGINAS, location.hash.slice(1)) ? location.hash.slice(1) : 'visao';
  document.querySelectorAll('#menu a').forEach(a => a.getAttribute('href') === '#' + nome
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (nome !== 'envios') estado.diaLivre = null;
  // Fora de #conteudo antes do redesenho, para o botão não se perder.
  $('.lateral-rodape').prepend(leituraYoutube);
  $('#conteudo').dataset.pagina = nome;
  $('#conteudo').replaceChildren(...PAGINAS[nome]().flat(Infinity).filter(Boolean));
  if (nome === 'visao') $('#acao-visao').append(leituraYoutube);
  mostrarContadores();
}

async function iniciar() {
  const { canais, categorias } = await api('/api/canais');
  estado.categorias = categorias;
  const select = $('#canal');
  select.replaceChildren(...canais.map(c => h('option', { value: c.id }, c.nome)));
  const salvo = localStorage.getItem('canal');
  estado.canal = canais.some(c => c.id === salvo) ? salvo : canais[0].id;
  select.value = estado.canal;
  const abrirMenu = $('#abrir-menu');
  const menuAberto = aberto => {
    $('.lateral').classList.toggle('aberta', aberto);
    abrirMenu.setAttribute('aria-expanded', String(aberto));
  };
  abrirMenu.addEventListener('click', () => menuAberto(!$('.lateral').classList.contains('aberta')));
  select.addEventListener('change', async () => {
    estado.canal = select.value;
    localStorage.setItem('canal', estado.canal);
    Object.assign(estado, { dados: null, comentarios: {}, conciliacao: null, respostas: {}, sugestoes: {}, cartoes: {}, filtros: {}, mes: null, diaLivre: null });
    $('.lateral-rodape').prepend(leituraYoutube);
    $('#conteudo').replaceChildren(vazio('Carregando…'));
    await recarregar();
  });
  $('#atualizar').addEventListener('click', async ev => {
    const el = ev.target;
    el.disabled = true;
    try { await executar('atualizar'); await recarregar(); }
    catch (erro) { textoLeitura.textContent = erro.message; }
    finally { el.disabled = false; }
  });
  $('#carregando-fundo').addEventListener('click', dispensar);
  // Esc: a ação continua e o carregamento não reaparece sozinho. ('cancel' só vem do usuário; 'close' chega atrasado
  // também quando o próprio painel fecha, e esconderia o carregamento da ação seguinte.)
  $('#carregando').addEventListener('cancel', dispensar);
  window.addEventListener('hashchange', () => { menuAberto(false); desenharPagina(); window.scrollTo(0, 0); });
  await recarregar();
  vigiarSessao();
}

iniciar().catch(erro => $('#conteudo').replaceChildren(h('div', { class: 'aviso erro' }, erro.message)));
