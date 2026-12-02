import { isAxiosError } from 'axios';

type ApiErrorBody = {
  message?: string | string[];
  error?: string | { message?: string | string[]; error?: string };
};

function formatMessage(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value;
  if (Array.isArray(value)) {
    const lines = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
    if (lines.length > 0) return lines.join('\n');
  }
  return null;
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Algo deu errado. Tente novamente.',
): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    const data = error.response?.data;
    const directMessage = formatMessage(data?.message);
    if (directMessage) return directMessage;

    if (typeof data?.error === 'string' && data.error.trim()) {
      return data.error;
    }

    if (data?.error && typeof data.error === 'object') {
      const nestedMessage = formatMessage(data.error.message);
      if (nestedMessage) return nestedMessage;
      if (typeof data.error.error === 'string' && data.error.error.trim()) {
        return data.error.error;
      }
    }

    if (!error.response || error.code === 'ERR_NETWORK') {
      return 'Não foi possível conectar ao servidor. Verifique sua internet.';
    }
    if (error.response.status >= 500) return 'O servidor está indisponível no momento.';
    if (error.response.status === 404) return 'Conteúdo não encontrado.';
  }
  return fallback;
}
