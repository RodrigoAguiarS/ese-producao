'use strict';
// Todo texto vindo de arquivos ou do YouTube (inclusive comentários de terceiros) entra por textContent, nunca como HTML.

const TOKEN = document.querySelector('meta[name=token]').content;
const FUSO = 'America/Fortaleza';
const $ = sel => document.querySelector(sel);
const SITUACOES = {
  pronto: ['Sem registro de envio', 'serie', '●'], incompleto: ['Faltam materiais', 'serio', '▲'],
  agendado: ['Agendado', 'serie', '◷'], publicado: ['Publicado', 'bom', '✓'],
  previsto: ['Publicação prevista, não confirmada', 'atencao', '?'], privado: ['Privado', 'atencao', '◐'],
  nao_listado: ['Não listado', 'atencao', '◐'], producao: ['Em produção', '', '○'], erro: ['Erro', 'critico', '✕'],
  desconhecido: ['Indisponível', 'critico', '?'], legado: ['Antigo, sem etapa de entrega', '', '○'],
};
const NO_YOUTUBE = ['agendado', 'publicado', 'previsto', 'privado', 'nao_listado', 'desconhecido'];

const estado = { canal: null, categorias: [], dados: null, filtros: {}, mes: null, comentarios: null, conciliacao: null };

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

const PAGINAS = {
  visao() {
    const d = estado.dados;
    const conta = (...s) => todos().filter(e => s.includes(e.situacao)).length;
    const agendados = todos().filter(e => e.situacao === 'agendado').sort(porData);
    const bloco = (n, rotulo, destino, filtro) => h('a', { class: 'bloco', href: destino,
      onclick: () => { estado.filtros.envios = { texto: '', opcao: filtro || '' }; } }, h('b', {}, n), rotulo);
    const avisos = [];
    if (!d.autenticado) avisos.push('Este canal não está autenticado. Rode .\\ese.ps1 youtube auth no terminal.');
    if (d.erro_catalogo) avisos.push('Catálogo: ' + d.erro_catalogo);
    if (!d.inventario) avisos.push('Clique em "Atualizar do YouTube": sem isso, vídeos enviados fora do registro aparecem na fila.');
    else if (d.inventario.partial) avisos.push('A última leitura do YouTube ficou incompleta.');
    if (!agendados.length) avisos.push('Nenhum vídeo agendado.');
    const comAviso = d.episodios.filter(e => e.avisos.length && !e.ignorado && e.situacao !== 'incompleto');
    const conferir = d.episodios.filter(e => ['previsto', 'privado'].includes(e.situacao)).length;
    const duplicaveis = fila().filter(e => e.parecidos?.length).length;
    if (duplicaveis) avisos.push(`${duplicaveis} vídeo(s) da fila podem já estar no YouTube com outro título; confira antes de enviar.`);
    return [
      h('h1', {}, 'Visão geral'),
      h('div', { class: 'blocos' },
        bloco(fila().length, 'prontos para envio', '#envios'),
        fila('incompleto').length ? bloco(fila('incompleto').length, 'sem envio, faltando material', '#envios', 'incompleto') : null,
        bloco(agendados.length, agendados.length ? 'agendados, até ' + data(agendados.at(-1).data, false) : 'agendados', '#calendario'),
        bloco(conta('publicado'), 'publicados', '#videos'),
        bloco(conta('producao'), 'em produção', '#producao'),
        conferir ? bloco(conferir, 'a conferir no YouTube', '#videos') : null),
      avisos.map(a => h('div', { class: 'aviso' }, a)),
      h('div', { class: 'colunas' },
        h('section', {}, h('h2', {}, 'Próximas publicações'), h('div', { class: 'cartao' }, agendados.length
          ? h('ul', { class: 'lista' }, agendados.slice(0, 8).map(e => h('li', {}, titulo(e), h('span', { class: 'discreto' }, data(e.data)))))
          : vazio('Sem agendamentos.'))),
        h('section', {}, h('h2', {}, 'Entregues há pouco, sem envio'), h('div', { class: 'cartao' }, fila().length
          ? h('ul', { class: 'lista' }, fila().slice(0, 8).map(e => h('li', {}, titulo(e), h('span', { class: 'discreto' }, data(e.producao.entregue_em, false)))))
          : vazio('Fila vazia.')))),
      comAviso.length ? [h('h2', {}, 'Pendências por vídeo'), h('div', { class: 'cartao' }, h('ul', { class: 'lista' },
        comAviso.map(e => h('li', {}, titulo(e), h('span', { class: 'discreto' }, e.avisos.join(' '))))))] : null,
    ];
  },

  envios() {
    const ocultos = estado.dados.episodios.filter(e => e.ignorado);
    const ocultar = (e, valor) => comEspera(valor ? 'Ocultar' : 'Devolver à fila', async () => {
      await api('/api/ignorar', { canal: estado.canal, slug: e.slug, ignorar: valor }); await recarregar();
    }, 'pequeno');
    return [
      h('h1', {}, 'Fila de envio'),
      vazio('Vídeos entregues sem registro de envio nem URL no catálogo. Alguns podem já estar no YouTube: atualize antes de enviar.'),
      comBusca('envios', 'Buscar na fila', [['', 'Prontos para envio'], ['incompleto', 'Faltando material']], (texto, opcao) => tabela(['', 'Título', 'Entregue', 'Duração', 'Situação', ''],
        fila(opcao || 'pronto').filter(e => bate(texto, e.titulo, e.slug)).map(e => [capa(e), td(titulo(e), h('div', { class: 'discreto' }, e.slug, e.catalogo_id ? ' · ' + e.catalogo_id : ''), alertaDuplicado(e)),
          num(data(e.producao.entregue_em, false)), num(duracao(e.duracao)), td(selo(e.situacao), h('div', { class: 'discreto' }, e.avisos.join(' '))),
          td(botao('Abrir', () => abrirFicha(e.slug), 'pequeno primario'), ' ', ocultar(e, true))]), 'Fila vazia.')),
      ocultos.length ? h('details', {}, h('summary', {}, `Ocultos da fila (${ocultos.length})`),
        h('ul', { class: 'lista' }, ocultos.map(e => h('li', {}, titulo(e), ocultar(e, false))))) : null,
    ];
  },

  calendario() {
    const hoje = diaISO(Date.now());
    const [ano, mes] = (estado.mes ||= hoje.slice(0, 7)).split('-').map(Number);
    const mudar = delta => { estado.mes = new Date(Date.UTC(ano, mes - 1 + delta, 1)).toISOString().slice(0, 7); desenharPagina(); };
    const porDia = {};
    for (const e of todos().filter(e => e.data && NO_YOUTUBE.includes(e.situacao)).sort(porData)) (porDia[diaISO(e.data)] ||= []).push(e);
    const inicio = new Date(Date.UTC(ano, mes - 1, 1));
    inicio.setUTCDate(1 - inicio.getUTCDay());
    const celulas = [...Array(42)].map((_, i) => {
      const dia = new Date(inicio.getTime() + i * 86400000).toISOString().slice(0, 10);
      return h('div', { class: 'dia' + (dia.slice(0, 7) !== estado.mes ? ' fora' : '') + (dia === hoje ? ' hoje' : '') },
        h('div', { class: 'discreto' }, Number(dia.slice(8))),
        (porDia[dia] || []).map(e => h('button', { type: 'button', class: 'selo ' + SITUACOES[e.situacao][1],
          title: `${e.titulo} — ${SITUACOES[e.situacao][0]}, ${data(e.data)}`,
          onclick: () => e.externo ? window.open(e.url, '_blank', 'noopener') : abrirFicha(e.slug) },
          h('i', { 'aria-hidden': 'true' }, SITUACOES[e.situacao][2]), h('span', {}, e.titulo))));
    });
    const nome = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(ano, mes - 1, 1)));
    return [
      h('h1', {}, 'Calendário'),
      h('div', { class: 'barra' }, botao('‹ Anterior', () => mudar(-1)), h('strong', {}, nome), botao('Próximo ›', () => mudar(1)),
        botao('Hoje', () => { estado.mes = null; desenharPagina(); }),
        h('span', { class: 'discreto' }, '✓ publicado · ◷ agendado · ? previsto · horários de Fortaleza')),
      h('div', { class: 'mes' }, ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map(n => h('div', { class: 'nome' }, n)), celulas),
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
    linha('Canal', r.destino.title), linha('Operação', atualizar ? 'alterar o vídeo já enviado' : 'novo envio'), linha('Título', sn.title),
    linha('Privacidade', st.publishAt ? 'privado até a data agendada' : st.privacyStatus === 'public' ? 'público agora' : 'privado'),
    linha('Agendado para', r.quando ? data(r.quando) + ' (Fortaleza)' : '—'), linha('Categoria', `${categoria} (${sn.categoryId})`),
    linha('Para crianças', sim(st.selfDeclaredMadeForKids)), linha('Sintético (IA)', sim(st.containsSyntheticMedia)),
    linha('Promoção paga', sim(corpo.paidProductPlacementDetails?.hasPaidProductPlacement)),
    linha('Tamanho', (r.plano.size / 1048576).toFixed(0) + ' MB'), linha('Arquivos', arquivos)),
    atualizar ? null : vazio('A capa só sobe depois que o YouTube processa o vídeo; o envio espera isso (até 30 min). Deixe o painel aberto.'),
    h('p', {}, 'Para autorizar, digite ', h('strong', {}, r.frase)), frase, ' ',
    comEspera(atualizar ? 'Aplicar alteração' : 'Enviar', async () => {
      try { await executar('enviar', { plano_id: r.plano_id, confirmacao: frase.value.trim() }, canal); }
      catch (erro) {
        await recarregar(); // o vídeo pode ter sido enviado mesmo com capa ou legenda pendente
        if (!atualizar && estado.dados.episodios.find(x => x.slug === e.slug)?.envio) {
          await reabrirFicha(e.slug, canal, 'O vídeo foi enviado. Pendente: ' + erro.message);
        }
        throw erro;
      }
      await recarregar(); await reabrirFicha(e.slug, canal, 'Concluído no YouTube.');
    }, 'primario'));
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
        enviavel ? formularioEnvio(e, canal)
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
  const nome = location.hash.slice(1) in PAGINAS ? location.hash.slice(1) : 'visao';
  document.querySelectorAll('#menu a').forEach(a => a.getAttribute('href') === '#' + nome
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#conteudo').replaceChildren(...PAGINAS[nome]().flat(Infinity).filter(Boolean));
}

async function iniciar() {
  const { canais, categorias } = await api('/api/canais');
  estado.categorias = categorias;
  const select = $('#canal');
  select.replaceChildren(...canais.map(c => h('option', { value: c.id }, c.nome)));
  const salvo = localStorage.getItem('canal');
  estado.canal = canais.some(c => c.id === salvo) ? salvo : canais[0].id;
  select.value = estado.canal;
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
