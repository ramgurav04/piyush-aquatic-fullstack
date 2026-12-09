const environment = (import.meta as unknown as {
  env?: { VITE_API_BASE_URL?: string; VITE_USE_MOCKS?: string; VITE_WHATSAPP_NUMBER?: string };
}).env;
const configuredBaseUrl = environment?.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');
const configuredWhatsAppNumber = environment?.VITE_WHATSAPP_NUMBER?.replace(/\D/g, '');

export const apiConfig = {
  baseUrl: configuredBaseUrl || '/api/v1',
  whatsappNumber: configuredWhatsAppNumber || '',
  timeoutMs: 15000,
  isMockMode: environment?.VITE_USE_MOCKS === 'true'
    || (!configuredBaseUrl && environment?.VITE_USE_MOCKS !== 'false'),
};
