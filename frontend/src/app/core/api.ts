import { environment } from '../../environments/environment';

export const API_URL = environment.apiUrl;

export function resolverImagen(url: string | null | undefined): string {
  if (!url) {
    return '';
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (url.startsWith('/')) {
    return `${API_URL}${url}`;
  }
  return url;
}
