import { request } from '../../shared/api/http-client.js';

export function listGalleryImages({ signal } = {}) {
  return request('/gallery', { signal });
}
