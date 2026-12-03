const environment = (import.meta as unknown as {
  env?: { VITE_API_BASE_URL?: string; VITE_USE_MOCKS?: string };
}).env;
const configuredBaseUrl = environment?.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');

export const apiConfig = {
  baseUrl: configuredBaseUrl || '/api/v1',
  timeoutMs: 15000,
  isMockMode: environment?.VITE_USE_MOCKS === 'true'
    || (!configuredBaseUrl && environment?.VITE_USE_MOCKS !== 'false'),
};
