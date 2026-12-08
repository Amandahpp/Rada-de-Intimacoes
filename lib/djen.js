// Consulta à API pública do DJEN (Diário de Justiça Eletrônico Nacional - CNJ)
// Endpoint: https://comunicaapi.pje.jus.br/api/v1/comunicacao
// [VERIFICAR] nomes dos parâmetros e campos de retorno contra a documentação oficial do CNJ
// antes de colocar em produção. O código lê os campos de forma tolerante.

const DJEN_URL = 'https://comunicaapi.pje.jus.br/api/v1/comunicacao';

const PARAMS_PERMITIDOS = [
  'numeroOab', 'ufOab', 'nomeAdvogado', 'nomeParte', 'numeroProcesso',
  'siglaTribunal', 'dataDisponibilizacaoInicio', 'dataDisponibilizacaoFim',
];

const ITENS_POR_PAGINA = 100;
const MAX_PAGINAS = 20; // trava de segurança: até 2.000 comunicações por consulta

function limparParams(entrada) {
  const out = {};
  for (const k of PARAMS_PERMITIDOS) {
    const v = entrada[k];
    if (v !== undefined && v !== null && String(v).trim() !== '') out[k] = String(v).trim();
  }
  return out;
}

async function buscarPagina(params, pagina) {
  const qs = new URLSearchParams({ ...params, pagina: String(pagina), itensPorPagina: String(ITENS_POR_PAGINA) });
  const resp = await fetch(`${DJEN_URL}?${qs}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'RadarIntimacoes/1.0' },
    signal: AbortSignal.timeout(25000),
  });
  if (!resp.ok) {
    const corpo = await resp.text().catch(() => '');
    const err = new Error(`DJEN respondeu HTTP ${resp.status}`);
    err.status = resp.status;
    err.detalhe = corpo.slice(0, 300);
    throw err;
  }
  return resp.json();
}

function normalizar(item) {
  const advs = (item.destinatarioadvogados || item.destinatarioAdvogados || []).map((d) => {
    const a = d.advogado || d;
    return `${a.nome || ''}${a.numero_oab ? ` (OAB ${a.numero_oab}/${a.uf_oab || ''})` : ''}`.trim();
  });
  const dest = (item.destinatarios || []).map((d) => `${d.nome || ''}${d.polo ? ` [${d.polo}]` : ''}`.trim());
  return {
    id: item.id ?? item.hash ?? null,
    hash: item.hash || null,
    dataDisponibilizacao: item.data_disponibilizacao || item.dataDisponibilizacao || '',
    tribunal: item.siglaTribunal || item.sigla_tribunal || '',
    processo: item.numeroprocessocommascara || item.numero_processo || item.numeroProcesso || '',
    processoLimpo: String(item.numero_processo || item.numeroProcesso || item.numeroprocessocommascara || '').replace(/\D/g, ''),
    classe: item.nomeClasse || item.nome_classe || '',
    orgao: item.nomeOrgao || item.nome_orgao || '',
    tipoComunicacao: item.tipoComunicacao || item.tipo_comunicacao || '',
    tipoDocumento: item.tipoDocumento || item.tipo_documento || '',
    meio: item.meiocompleto || item.meio || '',
    destinatarios: dest,
    advogados: advs,
    texto: item.texto || '',
    link: item.link || '',
  };
}

async function consultarDjen(entrada) {
  const params = limparParams(entrada);
  if (!params.numeroOab && !params.nomeAdvogado && !params.nomeParte && !params.numeroProcesso) {
    const e = new Error('Informe ao menos OAB, nome do advogado, parte ou número do processo.');
    e.status = 400;
    throw e;
  }
  const itens = [];
  let total = null;
  for (let p = 1; p <= MAX_PAGINAS; p++) {
    const r = await buscarPagina(params, p);
    const lote = r.items || r.itens || r.content || [];
    if (total === null) total = r.count ?? r.total ?? null;
    itens.push(...lote.map(normalizar));
    if (lote.length < ITENS_POR_PAGINA) break;
    if (total !== null && itens.length >= total) break;
  }
  return { total: total ?? itens.length, itens, truncado: total !== null && itens.length < total };
}

module.exports = { consultarDjen };
