// Consulta de movimentações na API Pública do DataJud (CNJ)
// Documentação: https://datajud-wiki.cnj.jus.br/api-publica/
// A chave pública muda de tempos em tempos: configure DATAJUD_API_KEY na Vercel.
// [VERIFICAR] a chave vigente em https://datajud-wiki.cnj.jus.br/api-publica/acesso

const CHAVE_PADRAO = 'cDZHYzlZa0JadVREZDJCendQbXY6SkJlTzNjLV9TRENyQk1RdnFKZGRQdw==';

// Tribunais mais úteis para o público-alvo (RS/Sul). Adicione outros: api_publica_<sigla>
const TRIBUNAIS = ['tjrs', 'trf4', 'trt4', 'tjsc', 'tjpr', 'stj', 'tst'];

async function consultarDatajud({ numeroProcesso, tribunal }) {
  const numero = String(numeroProcesso || '').replace(/\D/g, '');
  if (numero.length !== 20) {
    const e = new Error('Número do processo deve ter 20 dígitos (padrão CNJ).');
    e.status = 400;
    throw e;
  }
  const trib = String(tribunal || 'tjrs').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!TRIBUNAIS.includes(trib)) {
    const e = new Error(`Tribunal não habilitado: ${trib}`);
    e.status = 400;
    throw e;
  }
  const resp = await fetch(`https://api-publica.datajud.cnj.jus.br/api_publica_${trib}/_search`, {
    method: 'POST',
    headers: {
      Authorization: `APIKey ${process.env.DATAJUD_API_KEY || CHAVE_PADRAO}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: { match: { numeroProcesso: numero } }, size: 5 }),
    signal: AbortSignal.timeout(25000),
  });
  if (!resp.ok) {
    const e = new Error(`DataJud respondeu HTTP ${resp.status}`);
    e.status = resp.status;
    throw e;
  }
  const r = await resp.json();
  const hits = (r.hits && r.hits.hits) || [];
  return hits.map((h) => {
    const s = h._source || {};
    const movs = (s.movimentos || [])
      .map((m) => ({ data: m.dataHora || '', nome: m.nome || '', codigo: m.codigo || '' }))
      .sort((a, b) => String(b.data).localeCompare(String(a.data)));
    return {
      tribunal: s.tribunal || trib.toUpperCase(),
      grau: s.grau || '',
      classe: (s.classe && s.classe.nome) || '',
      orgao: (s.orgaoJulgador && s.orgaoJulgador.nome) || '',
      sistema: (s.sistema && s.sistema.nome) || '',
      ultimaAtualizacao: s.dataHoraUltimaAtualizacao || '',
      movimentos: movs.slice(0, 30),
    };
  });
}

module.exports = { consultarDatajud, TRIBUNAIS };
