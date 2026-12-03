import { isAxiosError } from 'axios';
import { apiConfig } from '../apiConfig';

export const getServiceErrorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (!error.response) {
      return `Could not reach the backend at ${apiConfig.baseUrl}. Check that the API is running.`;
    }

    const body: unknown = error.response.data;
    if (body && typeof body === 'object' && 'message' in body && typeof body.message === 'string') {
      const details = 'details' in body ? body.details : undefined;
      if (details && typeof details === 'object') {
        const fieldMessages = Object.entries(details)
          .map(([field, message]) => `${field}: ${String(message)}`)
          .join('; ');
        return fieldMessages ? `${body.message} ${fieldMessages}` : body.message;
      }
      return body.message;
    }
    return error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
};
