
// Arquivos (fotos) podem vir como URL absoluta ou caminho relativo.
// Para documentos, a API oferece uma rota de download própria.

const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';

const filesBase = (
  process.env.EXPO_PUBLIC_FILES_URL ??
  apiUrl.replace(/\/api\/?$/, '')
).replace(/\/+$/, '');

export function resolveAssetUrl(path?: string | null): string | null {
  if (!path) return null;

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const clean = path
    .replace(/\\/g, '/')
    .replace(/^\/+/, '');

  return `${filesBase}/${clean}`;
}

export function resolveApiUrl(path: string): string {
  const base = apiUrl.replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');

  return `${base}/${clean}`;
}
