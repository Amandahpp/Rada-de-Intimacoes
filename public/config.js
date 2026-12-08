// ====== CONFIGURAÇÃO DO PRODUTO (edite aqui) ======
window.RADAR_CONFIG = {
  nomeProduto: 'Radar de Intimações',
  whatsappVendas: '55[A CONFIRMAR]', // ex.: 5554999999999 (só números)
  emailSuporte: '[A CONFIRMAR]',

  // Limites por plano. ATENÇÃO: no MVP o controle é feito no navegador (fácil de burlar).
  // Para cobrar de verdade, mover para o servidor com login (ver README, etapa 2).
  planos: {
    gratuito:   { nome: 'Gratuito',   preco: 'R$ 0',             diasMax: 2,  oabsMax: 1,  partesMax: 1, processosMonitorados: 1,  exportar: true },
    pro:        { nome: 'Profissional', preco: 'R$ [A DEFINIR]/mês', diasMax: 30, oabsMax: 3,  partesMax: 5, processosMonitorados: 30, exportar: true },
    escritorio: { nome: 'Escritório',  preco: 'R$ [A DEFINIR]/mês', diasMax: 90, oabsMax: 20, partesMax: 20, processosMonitorados: 300, exportar: true },
  },

  // Códigos de ativação PROVISÓRIOS (visíveis no código-fonte — trocar por login no servidor).
  codigosAtivacao: {
    'PRO-TESTE-2026': 'pro',
    'ESC-TESTE-2026': 'escritorio',
  },
};
