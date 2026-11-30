import { ApiError } from './errors.js';
import { config } from './config.js';

const ALIAS_RE = /^[A-Za-z0-9_-]{3,32}$/;
const RESERVED = new Set(['api', 'docs', 'health']);
const MAX_URL_LENGTH = 2048;
const ownHost = new URL(config.baseUrl).host;

// Повертає нормалізовану адресу або кидає 400
export function parseUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ApiError(400, 'INVALID_URL', "Поле url обов'язкове і має бути рядком");
  }
  if (value.length > MAX_URL_LENGTH) {
    throw new ApiError(400, 'INVALID_URL', `Адреса довша за ${MAX_URL_LENGTH} символів`);
  }
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new ApiError(400, 'INVALID_URL', 'Передано не адресу');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ApiError(400, 'INVALID_URL', 'Дозволені лише адреси http і https');
  }
  if (url.host === ownHost) {
    throw new ApiError(400, 'INVALID_URL', 'Не можна скорочувати адреси самого сервісу');
  }
  return url.href;
}

// Повертає alias або null, якщо його не передано
export function parseAlias(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string' || !ALIAS_RE.test(value)) {
    throw new ApiError(400, 'INVALID_ALIAS', 'Alias: 3-32 символи, лише літери, цифри, _ і -');
  }
  if (RESERVED.has(value.toLowerCase())) {
    throw new ApiError(400, 'INVALID_ALIAS', 'Цей alias зарезервований сервісом');
  }
  return value;
}

export function parseIntParam(value, name, { min, max, def }) {
  if (value === undefined) return def;
  if (!/^\d+$/.test(String(value))) {
    throw new ApiError(400, 'INVALID_PARAMETER', `Параметр ${name} має бути цілим числом`);
  }
  const n = Number(value);
  if (n < min || (max !== undefined && n > max)) {
    throw new ApiError(400, 'INVALID_PARAMETER', `Параметр ${name} поза межами ${min}..${max ?? '∞'}`);
  }
  return n;
}

