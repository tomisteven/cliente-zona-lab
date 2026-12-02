function resolveLimitMb(rawValue, fallback) {
  const value = Number(rawValue);

  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export const DESIGN_FILE_ACCEPT = '.png,.jpg,.jpeg,.webp,.svg,.pdf';
export const MAX_DESIGN_FILE_MB = resolveLimitMb(import.meta.env.VITE_MAX_DESIGN_MB, 10);
export const MAX_DESIGN_FILE_BYTES = MAX_DESIGN_FILE_MB * 1024 * 1024;
export const MEDIA_FILE_ACCEPT = '.png,.jpg,.jpeg,.webp';
export const MAX_MEDIA_FILE_MB = resolveLimitMb(import.meta.env.VITE_MAX_MEDIA_MB, 8);
export const MAX_MEDIA_FILE_BYTES = MAX_MEDIA_FILE_MB * 1024 * 1024;
export const VIDEO_FILE_ACCEPT = '.mp4,.webm,.mov';
export const MAX_VIDEO_FILE_MB = resolveLimitMb(import.meta.env.VITE_MAX_VIDEO_MB, 100);
export const MAX_VIDEO_FILE_BYTES = MAX_VIDEO_FILE_MB * 1024 * 1024;

const MEDIA_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const VIDEO_EXTENSION_PATTERN = /\.(?:mp4|webm|mov)$/i;

const DESIGN_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
]);

export function validateDesignFile(file) {
  if (!file) {
    return null;
  }

  if (!DESIGN_MIME_TYPES.has(file.type)) {
    return 'Usá un archivo PNG, JPG, WEBP, SVG o PDF.';
  }

  if (file.size > MAX_DESIGN_FILE_BYTES) {
    return `El archivo supera los ${MAX_DESIGN_FILE_MB} MB.`;
  }

  return null;
}

export function validateMediaFile(file) {
  if (!file) {
    return null;
  }

  if (!MEDIA_MIME_TYPES.has(file.type)) {
    return 'Usá una imagen PNG, JPG o WEBP.';
  }

  if (file.size > MAX_MEDIA_FILE_BYTES) {
    return `La imagen supera los ${MAX_MEDIA_FILE_MB} MB.`;
  }

  return null;
}

export function isImageFile(file) {
  return Boolean(file && file.type.startsWith('image/'));
}

export function validateVideoFile(file) {
  if (!file) {
    return null;
  }

  if (!VIDEO_MIME_TYPES.has(file.type) && !VIDEO_EXTENSION_PATTERN.test(file.name ?? '')) {
    return 'Usá un video MP4, WEBM o MOV.';
  }

  if (file.size > MAX_VIDEO_FILE_BYTES) {
    return `El video supera los ${MAX_VIDEO_FILE_MB} MB.`;
  }

  return null;
}
