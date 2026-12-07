export const DEFAULT_CONFIG = {
  baseUrl: 'https://saadtamer.app.n8n.cloud/webhook',
  endpoints: {
    submitTicket: '/support/ticket',
    chat: '/support/chat',
    listTickets: '/support/tickets',
    reviewTicket: '/support/review',
    resetTickets: '/support/reset-tickets',
    uploadRag: '/support/rag-upload',
    listRag: '/support/rag-list',
    deleteRag: '/support/rag-delete',
    auditLogs: '/support/audit',
  },
  rules: {
    confidenceThreshold: 0.85,
    autoCategories: ['how_to', 'product_info', 'account_access'],
    slaMinutes: {
      critical: 60,
      high: 240,
      medium: 480,
      low: 1440,
    },
  },
};
