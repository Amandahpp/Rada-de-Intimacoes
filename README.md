# Radar de Intimações — MVP

Monitor de intimações do **DJEN** (CNJ) por OAB, advogado, parte ou processo, com movimentações via **DataJud** e exportação em **Excel**.

## Publicar em 10 minutos (Vercel, grátis para começar)

1. Crie conta em https://github.com e em https://vercel.com (entre na Vercel com o GitHub).
2. No GitHub: **New repository** → `radar-intimacoes` → **uploading an existing file** → arraste todo o conteúdo desta pasta → Commit.
3. Na Vercel: **Add New → Project** → importe o repositório → **Deploy** (não precisa mudar nada).
4. Pronto: o site fica em `radar-intimacoes.vercel.app`. Para domínio próprio: Project → Settings → Domains.
5. (Opcional) Project → Settings → Environment Variables → `DATAJUD_API_KEY` com a chave pública vigente do CNJ.

O `vercel.json` já força o servidor em **São Paulo (gru1)** — a API do DJEN pode recusar acessos de fora do Brasil [VERIFICAR].

Rodar no próprio computador: instale Node 18+ e execute `node server.js` → http://localhost:3000

## Antes de vender — editar `public/config.js`
- `whatsappVendas`, `emailSuporte`, preços dos planos ([A DEFINIR]).
- Trocar os códigos de ativação de teste.

## O que é verificado e o que não é
- [VERIFICAR] Parâmetros da API do DJEN (`numeroOab`, `ufOab`, `nomeAdvogado`, `nomeParte`, `numeroProcesso`, `siglaTribunal`, `dataDisponibilizacaoInicio/Fim`, `pagina`, `itensPorPagina`) — teste uma consulta real logo após o deploy e compare com o comunica.pje.jus.br.
- [VERIFICAR] Chave pública do DataJud: https://datajud-wiki.cnj.jus.br/api-publica/acesso
- eproc (TJRS/TRF4): não há API pública de intimações. O que o eproc publica no DJEN aparece aqui; intimações **pessoais/eletrônicas** feitas só dentro do eproc e o **Domicílio Judicial Eletrônico** NÃO aparecem.

## Etapa 2 — para cobrar de verdade (necessário antes de vender em escala)
No MVP, plano e limites ficam no navegador: qualquer pessoa com conhecimento técnico burla. Para vender:
1. **Login e banco**: Supabase (grátis no início) — tabela de usuários, plano, OABs, processos.
2. **Pagamento recorrente**: Asaas ou Mercado Pago (Pix + cartão) com webhook que ativa/desativa o plano.
3. **Limites no servidor**: as rotas `/api/djen` e `/api/datajud` passam a exigir login e checar o plano.
4. **Monitoramento automático**: Vercel Cron diário (ex.: 7h) consulta as OABs salvas e envia e-mail/WhatsApp com as novas intimações.
5. **Jurídico do produto**: Termos de Uso, Política de Privacidade (LGPD — dados de partes), cláusula de que a ferramenta é apoio e não substitui conferência no sistema oficial.
