'use strict';
// Todo texto vindo de arquivos ou do YouTube (inclusive comentários de terceiros) entra por textContent, nunca como HTML.

const TOKEN = document.querySelector('meta[name=token]').content;
const FUSO = 'America/Fortaleza';
const $ = sel => document.querySelector(sel);
// Guardado uma vez: na Visão geral o botão fica dentro de #conteudo, que é esvaziado ao trocar de canal.
const botaoAtualizar = $('#atualizar');
const SITUACOES = {
  pronto: ['Sem registro de envio', 'serie', '●'], incompleto: ['Faltam materiais', 'serio', '▲'],
  agendado: ['Agendado', 'serie', '◷'], publicado: ['Publicado', 'bom', '✓'],
  previsto: ['Publicação prevista, não confirmada', 'atencao', '?'], privado: ['Privado', 'atencao', '◐'],
  nao_listado: ['Não listado', 'atencao', '◐'], producao: ['Em produção', '', '○'], erro: ['Erro', 'critico', '✕'],
  desconhecido: ['Indisponível', 'critico', '?'], legado: ['Antigo, sem etapa de entrega', '', '○'],
};
const NO_YOUTUBE = ['agendado', 'publicado', 'previsto', 'privado', 'nao_listado', 'desconhecido'];

const estado = { canal: null, categorias: [], dados: null, filtros: {}, mes: null, comentarios: null, conciliacao: null };
const mensagensConexao = new Map();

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
  const { tarefa } = await api('/api/acao', { acao, canal, ...extra });
  $('#tarefas').open = true;
  for (;;) {
    const item = await api('/api/tarefa?id=' + tarefa);
    tarefas.set(tarefa, item);
    desenharTarefas();
    if (item.estado === 'concluída') { $('#tarefas').open = false; return item.resultado; }
    if (item.estado === 'falhou') throw new Error(item.erro);
    await new Promise(r => setTimeout(r, 900));
  }
}

// Roda uma ação a partir de um botão: desativa enquanto espera e mostra o erro ao lado.
function comEspera(rotulo, funcao, classe) {
  const saida = h('span', { class: 'discreto', role: 'status' });
  const el = botao(rotulo, async () => {
    el.disabled = true; saida.textContent = ' aguarde…';
    try { await funcao(); saida.textContent = ''; }
    catch (erro) { saida.textContent = ' ' + erro.message; }
    finally { el.disabled = false; }
  }, classe);
  return h('span', {}, el, saida);
}

// ---- dados ----------------------------------------------------------------------------------------------------------
async function recarregar(desenhar = true) {
  const canal = estado.canal;
  const dados = await api('/api/dados?canal=' + encodeURIComponent(canal));
  if (canal !== estado.canal) return;
  estado.dados = dados;
  const inv = dados.inventario;
  $('#ultima').textContent = inv ? `YouTube lido em ${data(inv.fetched_at)}` : 'YouTube ainda não consultado neste painel.';
  if (desenhar) desenharPagina();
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

function comBusca(chave, placeholder, opcoes, desenhar) {
  const filtro = estado.filtros[chave] ||= { texto: '', opcao: '' };
  const alvo = h('div', {});
  const refazer = () => alvo.replaceChildren(desenhar(filtro.texto.toLocaleLowerCase('pt-BR'), filtro.opcao));
  const busca = h('input', { type: 'search', placeholder, value: filtro.texto, 'aria-label': placeholder,
    oninput: ev => { filtro.texto = ev.target.value; refazer(); } });
  const select = opcoes && h('select', { 'aria-label': 'Filtro', onchange: ev => { filtro.opcao = ev.target.value; refazer(); } },
    opcoes.map(([v, r]) => h('option', { value: v, selected: v === filtro.opcao }, r)));
  refazer();
  return [h('div', { class: 'barra' }, busca, select), alvo];
}
const bate = (texto, ...campos) => !texto || campos.join(' ').toLocaleLowerCase('pt-BR').includes(texto);

function estadoFila(e) {
  if (e.ignorado) return ['Oculto da fila', ''];
  if (e.retomada) return [e.retomada.ativa ? 'Envio em andamento' : 'Envio pendente', 'texto-atencao'];
  if (e.parecidos?.length) return ['Possível duplicata', 'texto-atencao'];
  if (e.situacao === 'incompleto') return ['Faltam materiais', 'texto-atencao'];
  return ['Pronto para revisão', ''];
}

function linhaFila(e, completa = false) {
  const [rotulo, classe] = estadoFila(e);
  const canal = estado.canal;
  const ocultar = valor => comEspera(valor ? 'Ocultar' : 'Devolver à fila', async () => {
    await api('/api/ignorar', { canal, slug: e.slug, ignorar: valor });
    if (estado.canal === canal) await recarregar();
  }, 'pequeno secundario');
  const acao = e.retomada ? e.retomada.ativa ? 'Ver envio' : 'Revisar retomada'
    : e.situacao === 'incompleto' ? 'Ver materiais' : e.parecidos?.length ? 'Conferir vídeo' : 'Revisar envio';
  return h('li', { class: 'linha-fila' + (completa ? ' linha-completa' : '') },
    h('div', { class: 'video-fila' },
      e.arquivos?.capa ? h('img', { class: 'capa-fila', src: midia(e.slug, 'capa'), alt: '', loading: 'lazy' }) : null,
      h('div', {}, titulo(e), h('div', { class: 'discreto' },
        [e.catalogo_id, e.duracao ? duracao(e.duracao) : null].filter(Boolean).join(' · ')))),
    completa ? h('time', { class: 'data-fila discreto', datetime: e.producao?.entregue_em }, data(e.producao?.entregue_em, false)) : null,
    h('div', { class: 'estado-fila' }, h('span', { class: classe }, rotulo),
      e.retomada ? h('p', { class: 'discreto' }, detalhesRetomada(e.retomada)) : null,
      e.avisos?.length ? h('p', { class: 'discreto' }, e.avisos.join(' ')) : null),
    h('div', { class: 'acoes acoes-fila' }, e.ignorado ? ocultar(false) : [
      botao(acao, () => abrirFicha(e.slug), e.situacao === 'pronto' && !e.parecidos?.length ? 'pequeno primario' : 'pequeno'),
      completa ? ocultar(true) : null,
    ]));
}

function listaFila(itens, vazioTexto, completa = false) {
  if (!itens.length) return h('p', { class: 'estado-vazio' }, vazioTexto);
  return [h('div', { class: 'linha-fila cabecalho-fila' + (completa ? ' linha-completa' : ''), 'aria-hidden': 'true' },
    h('span', {}, 'Vídeo'), completa ? h('span', {}, 'Entregue') : null, h('span', {}, 'Situação'), h('span', {}, 'Ação')),
  h('ul', { class: 'lista-fila', role: 'list' }, itens.map(e => linhaFila(e, completa)))];
}

const fmtDia = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, day: '2-digit', month: 'short' });
const fmtSemana = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, weekday: 'short' });
const fmtHora = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' });

const diaAgenda = valor => fmtDia.formatToParts(new Date(valor))
  .filter(p => p.type !== 'literal').map(p => p.value.replace('.', '')).join(' ');

function agenda(itens) {
  return itens.length ? h('ul', { class: 'agenda-lista', role: 'list' }, itens.map(e => h('li', {},
    h('time', { datetime: e.data }, h('strong', {}, diaAgenda(e.data)),
      h('span', { class: 'discreto' }, fmtSemana.format(new Date(e.data)))),
    h('div', {}, h('span', { class: 'agenda-hora discreto' }, fmtHora.format(new Date(e.data))), titulo(e)))))
    : h('p', { class: 'estado-vazio' }, 'Nenhuma publicação agendada.');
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
    h('p', { class: 'mensagem-conexao' + (mensagem?.erro ? ' texto-erro' : ''), role: 'status' }, mensagem?.texto));
}

const PAGINAS = {
  conexoes() {
    if (!estado.dados.conexoes) return [h('h1', {}, 'Conexões'), vazio('Reinicie esta instância do painel para abrir Conexões.')];
    return [h('h1', {}, 'Conexões'),
      linhaConexao('youtube', 'YouTube', 'Envios, inventário, agendamentos e comentários'),
      linhaConexao('analytics', 'Analytics', 'Leitura de métricas e retenção')];
  },
  visao() {
    const d = estado.dados;
    const agendados = todos().filter(e => e.situacao === 'agendado').sort(porData);
    const prontos = prontosParaRevisar();
    const incompletos = comMaterialFaltando();
    const pendentes = retomas();
    const resumo = (n, rotulo, href, onclick) => h('a', { href, onclick }, h('strong', {}, n), ' ', rotulo);
    const avisos = [];
    if (!d.autenticado) avisos.push(['YouTube desconectado. ', h('a', { href: '#conexoes' }, 'Conectar YouTube')]);
    if (d.erro_catalogo) avisos.push('Catálogo: ' + d.erro_catalogo);
    if (d.erro_envios) avisos.push(d.erro_envios);
    if (!d.inventario && d.autenticado) avisos.push('Atualize o YouTube para identificar vídeos enviados pelo Studio.');
    else if (d.inventario?.partial) avisos.push('A última leitura do YouTube ficou incompleta.');
    const comAviso = d.episodios.filter(e => e.avisos.length && !e.ignorado && e.situacao !== 'incompleto');
    return [
      h('header', { class: 'cabecalho-painel' }, h('h1', {}, 'Visão geral'),
        h('div', { id: 'acao-visao' })),
      h('div', { class: 'resumo-operacional' },
        resumo(prontos.length, 'para revisar', '#envios', irParaFila('pronto')),
        pendentes.length ? resumo(pendentes.length, 'com envio pendente', '#envios', irParaFila('retoma')) : null,
        resumo(agendados.length, agendados.length ? 'agendados, até ' + data(agendados.at(-1).data, false).slice(0, 5) : 'agendados',
          '#calendario'),
        resumo(todos().filter(e => e.situacao === 'publicado').length, 'publicados', '#videos'),
        resumo(d.episodios.filter(e => e.situacao === 'producao').length, 'em produção', '#producao')),
      avisos.map(a => h('p', { class: 'mensagem-painel' }, a)),
      h('div', { class: 'visao-grade' },
        h('div', {},
          comAviso.length ? h('section', { class: 'aviso pendencias' }, h('h2', {}, 'Precisa de atenção'),
            h('ul', { class: 'lista-pendencias' },
              comAviso.map(e => h('li', {}, titulo(e), h('p', { class: 'discreto' }, e.avisos.join(' ')))))) : null,
          h('section', {}, h('div', { class: 'secao-titulo' }, h('h2', {}, 'Para revisar'),
            pendentes.length + prontos.length > 5 ? h('a', { href: '#envios', onclick: irParaFila(pendentes.length ? 'retoma' : 'pronto') }, 'Ver fila') : null),
          listaFila([...pendentes, ...prontos].slice(0, 5), 'Nenhum vídeo pronto para revisão.')),
          incompletos.length ? h('p', { class: 'linha-resumo' },
            incompletos.length === 1 ? '1 vídeo com material faltando. ' : `${incompletos.length} vídeos com material faltando. `,
            h('a', { href: '#envios', onclick: irParaFila('incompleto') }, 'Ver lista')) : null),
        h('section', { class: 'visao-agenda' }, h('div', { class: 'secao-titulo' }, h('h2', {}, 'Próximas publicações'),
          h('a', { href: '#calendario' }, 'Calendário')), agenda(agendados.slice(0, 8)),
          agendados.length ? h('p', { class: 'discreto' }, 'Horário de Fortaleza') : null)),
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
      itens.replaceChildren(...[listaFila(encontrados, texto ? 'Nenhum vídeo corresponde à busca.' : vazios[filtro.opcao], true)].flat());
    };
    const filtros = h('div', { class: 'filtros-fila', role: 'group', 'aria-label': 'Situação na fila' });
    for (const [chave, rotulo] of Object.entries(abas)) {
      filtros.append(h('button', { type: 'button', 'data-filtro': chave, 'aria-pressed': String(filtro.opcao === chave),
        onclick: () => {
          filtro.opcao = chave;
          for (const b of filtros.children) b.setAttribute('aria-pressed', String(b.dataset.filtro === chave));
          redesenhar();
        } }, rotulo, ' ', h('span', {}, grupos[chave].length)));
    }
    redesenhar();
    return [
      h('header', { class: 'cabecalho-painel' }, h('h1', {}, 'Fila de envio')),
      estado.dados.erro_envios ? h('p', { class: 'mensagem-painel texto-erro' }, estado.dados.erro_envios) : null,
      h('input', { class: 'busca-fila', type: 'search', placeholder: 'Buscar por título, slug ou ID',
        'aria-label': 'Buscar na fila', value: filtro.texto,
        oninput: ev => { filtro.texto = ev.target.value; redesenhar(); } }),
      filtros, itens,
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
      comBusca('videos', 'Buscar vídeo', opcoes, (texto, opcao) => tabela(['', 'Título', 'Data', 'Situação', 'Legenda / capa', 'Link'],
        todos().filter(e => NO_YOUTUBE.includes(e.situacao) && (!opcao || e.situacao === opcao) && bate(texto, e.titulo, e.slug || '', e.video_id || ''))
          .sort((a, b) => porData(b, a)).map(e => [
            e.externo ? td(h('span', { class: 'mini' })) : capa(e),
            td(titulo(e), h('div', { class: 'discreto' }, e.externo ? 'sem episódio local correspondente' : [e.slug, e.origem ? ' · por ' + e.origem : ''])),
            num(data(e.data)), td(selo(e.situacao)),
            td(e.envio ? [e.envio.legenda === 'sent' ? '✓ legenda' : '▲ legenda', ' · ', e.envio.capa === 'sent' ? '✓ capa' : '▲ capa'] : '—'),
            td(e.url ? h('a', { href: e.url, target: '_blank', rel: 'noopener' }, 'abrir') : '—'),
          ]))),
    ];
  },

  producao() {
    return [
      h('h1', {}, 'Em produção'),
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
        h('ul', { class: 'lista' }, rec.itens.map(r => h('li', {}, h('span', {}, `${r.id} — ${r.titulo}`),
          h('span', { class: 'discreto' }, `${numero(r.multiplo)}× a mediana · ${r.canais} canal(is)`))))) : vazio('Nenhuma coleta ainda.'),
      h('p', {}, comEspera('Pesquisar temas no YouTube (demora alguns minutos)', async () => { await executar('recomendar'); await recarregar(); })),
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
    const c = estado.comentarios;
    return [
      h('h1', {}, 'Comentários'),
      h('p', {}, comEspera('Buscar comentários sem resposta', async () => { estado.comentarios = await executar('comentarios'); desenharPagina(); }, 'primario')),
      c ? [vazio(`${c.comments.length} sem resposta entre ${c.scanned} conversas lidas em ${data(c.fetched_at)}.` + (c.partial ? ' Consulta incompleta.' : '')),
        c.comments.map(cartaoComentario)] : vazio('A consulta usa a cota da API do YouTube; só roda quando você pedir.'),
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

function cartaoComentario(c) {
  const texto = h('textarea', { placeholder: 'Sua resposta', 'aria-label': 'Sua resposta' });
  const revisao = h('div', {});
  return h('div', { class: 'cartao', style: 'margin-bottom:10px' },
    h('div', { class: 'discreto' }, `${c.author} · ${data(c.published_at)} · ${c.video_title} · `, h('a', { href: c.url, target: '_blank', rel: 'noopener' }, 'ver no YouTube')),
    h('p', {}, c.text), texto,
    h('p', {}, comEspera('Salvar rascunho para revisar', async () => {
      const canal = estado.canal;
      const rascunho = await executar('rascunho', { video_id: c.video_id, comment_id: c.comment_id, texto: texto.value }, canal);
      const frase = h('input', { placeholder: 'Digite RESPONDER', 'aria-label': 'Digite RESPONDER' });
      revisao.replaceChildren(h('h3', {}, 'Texto que será publicado em ' + rascunho.plan.channel.title), h('pre', { class: 'texto' }, rascunho.plan.reply_text),
        h('p', {}, frase, ' ', comEspera('Publicar resposta', async () => {
          await executar('responder', { draft_id: rascunho.draft_id, confirmacao: frase.value.trim() }, canal);
          revisao.replaceChildren(h('div', { class: 'aviso ok' }, 'Resposta publicada.'));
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
  const linhaData = h('p', { hidden: true }, h('label', { class: 'campo' }, 'Data e hora (Fortaleza)', quando), ' ',
    botao('Usar próximo dia livre às 08:00', () => { quando.value = proximoDiaLivre(); resultado.replaceChildren(); }, 'pequeno'));
  const form = h('form', { onsubmit: ev => ev.preventDefault(),
    onchange: ev => { resultado.replaceChildren(); if (ev.target.name === 'modo') linhaData.hidden = ev.target.value !== 'agendar'; } },
    h('fieldset', {}, h('legend', {}, 'Como enviar'), [['privado', 'Privado'], ['agendar', 'Agendar'], ['publico', 'Publicar agora']]
      .filter(([v]) => !(v === 'agendar' && e.situacao === 'publicado')).map(([v, r]) =>
      h('label', {}, h('input', { type: 'radio', name: 'modo', value: v, required: true }), ' ', r))),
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
  const textos = await api(`/api/textos?canal=${encodeURIComponent(canal)}&slug=${encodeURIComponent(slug)}`);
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
function desenharPagina() {
  if (!estado.dados) return;
  const nome = Object.hasOwn(PAGINAS, location.hash.slice(1)) ? location.hash.slice(1) : 'visao';
  $('#secao').value = '#' + nome;
  document.querySelectorAll('#menu a').forEach(a => a.getAttribute('href') === '#' + nome
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#conteudo').replaceChildren(...PAGINAS[nome]().flat(Infinity).filter(Boolean));
  botaoAtualizar.classList.toggle('primario', nome === 'visao');
  if (nome === 'visao') $('#acao-visao').append(botaoAtualizar);
  else $('.lateral-rodape').prepend(botaoAtualizar);
}

async function iniciar() {
  const { canais, categorias } = await api('/api/canais');
  estado.categorias = categorias;
  const select = $('#canal');
  select.replaceChildren(...canais.map(c => h('option', { value: c.id }, c.nome)));
  const salvo = localStorage.getItem('canal');
  estado.canal = canais.some(c => c.id === salvo) ? salvo : canais[0].id;
  select.value = estado.canal;
  const secao = $('#secao');
  secao.replaceChildren(...[...document.querySelectorAll('#menu a')].map(a =>
    h('option', { value: a.getAttribute('href') }, a.textContent)));
  secao.addEventListener('change', () => { location.hash = secao.value; });
  select.addEventListener('change', async () => {
    estado.canal = select.value;
    localStorage.setItem('canal', estado.canal);
    Object.assign(estado, { dados: null, comentarios: null, conciliacao: null, filtros: {}, mes: null });
    $('#conteudo').replaceChildren(vazio('Carregando…'));
    await recarregar();
  });
  $('#atualizar').addEventListener('click', async ev => {
    const el = ev.target;
    el.disabled = true;
    try { await executar('atualizar'); await recarregar(); }
    catch (erro) { $('#ultima').textContent = erro.message; }
    finally { el.disabled = false; }
  });
  window.addEventListener('hashchange', () => { desenharPagina(); window.scrollTo(0, 0); });
  await recarregar();
}

iniciar().catch(erro => $('#conteudo').replaceChildren(h('div', { class: 'aviso erro' }, erro.message)));
