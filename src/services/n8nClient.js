import { DEFAULT_CONFIG } from '../data/mockSeed';

const CONFIG_STORAGE_KEY = 'supportai_prod_config_v1';

export function getConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      endpoints: { ...DEFAULT_CONFIG.endpoints, ...(parsed.endpoints || {}) },
      rules: { ...DEFAULT_CONFIG.rules, ...(parsed.rules || {}) },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(newConfig) {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(newConfig));
  return newConfig;
}

async function callN8n(endpoint, options = {}) {
  const config = getConfig();
  const url = `${config.baseUrl.replace(/\/$/, '')}${endpoint}`;
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : [];
}

export async function listTickets() {
  const config = getConfig();
  return callN8n(config.endpoints.listTickets);
}

export async function submitTicket(payload) {
  const config = getConfig();
  return callN8n(config.endpoints.submitTicket, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function sendChatMessage({ sessionId, message, senderName }) {
  const config = getConfig();
  return callN8n(config.endpoints.chat, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId,
      message,
      senderName,
      channel: 'webchat',
    }),
  });
}

export async function reviewTicket({ ticketId, decision, editedReply }) {
  const config = getConfig();
  return callN8n(config.endpoints.reviewTicket, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticketId, decision, editedReply }),
  });
}

export async function listRagDocuments() {
  const config = getConfig();
  return callN8n(config.endpoints.listRag);
}

export async function uploadRagDocument(file) {
  const config = getConfig();
  const formData = new FormData();
  formData.append('file', file);
  return callN8n(config.endpoints.uploadRag, {
    method: 'POST',
    body: formData,
  });
}

export async function deleteRagDocument(docId) {
  const config = getConfig();
  return callN8n(config.endpoints.deleteRag, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ docId }),
  });
}

export async function listAuditLogs() {
  const config = getConfig();
  return callN8n(config.endpoints.auditLogs);
}

export async function resetTickets() {
  const config = getConfig();
  const endpoint = config.endpoints.resetTickets || '/support/reset-tickets';
  return callN8n(endpoint, { method: 'POST' });
}
