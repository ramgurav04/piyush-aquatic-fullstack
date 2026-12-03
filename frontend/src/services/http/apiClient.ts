import axios from 'axios';
import { apiConfig } from '../apiConfig';

export const apiClient = axios.create({
  baseURL: apiConfig.baseUrl,
  timeout: apiConfig.timeoutMs,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();
  if (!method || !['post', 'put', 'patch', 'delete'].includes(method)) {
    return config;
  }

  const csrfResponse = await apiClient.get<{ token: string }>('/auth/csrf');
  config.headers.set('X-XSRF-TOKEN', csrfResponse.data.token);
  return config;
});
