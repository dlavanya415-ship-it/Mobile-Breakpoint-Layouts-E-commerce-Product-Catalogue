/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class InputValidationError extends Error {
  public readonly code: string;
  public readonly field: string;

  constructor(field: string, code: string, message: string) {
    super(message);
    this.name = 'InputValidationError';
    this.field = field;
    this.code = code;
  }
}

// ASCII control chars including CR (\r), LF (\n), NUL (\0), TAB (\t), DEL (\x7F)
const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const CONTROL_CHAR_GLOBAL_REGEX = /[\u0000-\u001F\u007F]/g;
const ANGLE_BRACKET_REGEX = /[<>]/;
const UNSAFE_URI_SCHEME_REGEX = /(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i;

export const MAX_SEARCH_LENGTH = 100;
export const MAX_NAME_LENGTH = 80;
export const MAX_RECORD_COUNT = 50_000;
export const MIN_RECORD_COUNT = 1;
export const MAX_PAGE_SIZE_LIMIT = 100;
export const MIN_PAGE_SIZE_LIMIT = 4;
export const MAX_PRICE_LIMIT = 1_000_000;
export const MAX_CART_QUANTITY = 99;

export function assertNoControlChars(value: string, field: string): string {
  if (CONTROL_CHAR_REGEX.test(value)) {
    throw new InputValidationError(
      field,
      'CONTROL_CHAR_REJECTED',
      `${field} cannot contain newline, carriage return, or control characters.`
    );
  }
  return value;
}

export function stripControlChars(value: string): string {
  return value.replace(CONTROL_CHAR_GLOBAL_REGEX, '').trim();
}

export function assertNoHtmlAngleBrackets(value: string, field: string): string {
  if (ANGLE_BRACKET_REGEX.test(value)) {
    throw new InputValidationError(
      field,
      'HTML_BRACKET_REJECTED',
      `${field} cannot contain HTML angle brackets (< or >).`
    );
  }
  if (UNSAFE_URI_SCHEME_REGEX.test(value)) {
    throw new InputValidationError(
      field,
      'UNSAFE_SCHEME_REJECTED',
      `${field} contains a disallowed protocol pattern.`
    );
  }
  return value;
}

export function validateSafeText(
  raw: unknown,
  field: string,
  maxLength: number,
  options: { allowEmpty?: boolean } = {}
): string {
  if (typeof raw !== 'string') {
    throw new InputValidationError(field, 'INVALID_TYPE', `${field} must be a text value.`);
  }

  assertNoControlChars(raw, field);
  assertNoHtmlAngleBrackets(raw, field);

  const normalized = raw.trim();
  if (!options.allowEmpty && normalized.length === 0) {
    throw new InputValidationError(field, 'REQUIRED', `${field} is required.`);
  }

  if (normalized.length > maxLength) {
    throw new InputValidationError(
      field,
      'MAX_LENGTH_EXCEEDED',
      `${field} must be ${maxLength} characters or fewer.`
    );
  }

  return normalized;
}

export function validateSearchQuery(raw: unknown): string {
  return validateSafeText(raw, 'Search query', MAX_SEARCH_LENGTH, { allowEmpty: true });
}

export function validateBoundedInt(
  raw: unknown,
  field: string,
  min: number,
  max: number
): number {
  const num = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN;
  if (!Number.isFinite(num) || !Number.isInteger(num)) {
    throw new InputValidationError(field, 'INVALID_INTEGER', `${field} must be a whole number.`);
  }
  if (num < min || num > max) {
    throw new InputValidationError(
      field,
      'OUT_OF_RANGE',
      `${field} must be between ${min.toLocaleString()} and ${max.toLocaleString()}.`
    );
  }
  return num;
}

export function validatePriceBounds(
  minPrice: number | null,
  maxPrice: number | null
): { minPrice: number | null; maxPrice: number | null } {
  const validateOne = (val: number | null, label: string): number | null => {
    if (val === null) return null;
    if (!Number.isFinite(val) || val < 0 || val > MAX_PRICE_LIMIT) {
      throw new InputValidationError(
        label,
        'PRICE_OUT_OF_RANGE',
        `${label} must be between 0 and ${MAX_PRICE_LIMIT.toLocaleString()}.`
      );
    }
    return Math.round(val * 100) / 100;
  };

  const cleanMin = validateOne(minPrice, 'Minimum price');
  const cleanMax = validateOne(maxPrice, 'Maximum price');

  if (cleanMin !== null && cleanMax !== null && cleanMin > cleanMax) {
    throw new InputValidationError(
      'Price range',
      'INVALID_PRICE_RANGE',
      'Minimum price cannot exceed maximum price.'
    );
  }

  return { minPrice: cleanMin, maxPrice: cleanMax };
}

export function validateCartQuantity(raw: unknown): number {
  return validateBoundedInt(raw, 'Quantity', 1, MAX_CART_QUANTITY);
}

export function validateSafeImageUrl(url: string): string {
  assertNoControlChars(url, 'Image URL');
  assertNoHtmlAngleBrackets(url, 'Image URL');
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  throw new InputValidationError(
    'Image URL',
    'UNSAFE_IMAGE_URL',
    'Image URL must use a relative asset path or HTTPS.'
  );
}
