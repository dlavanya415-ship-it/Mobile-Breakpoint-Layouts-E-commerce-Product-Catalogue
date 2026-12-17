/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import {
  assertNoControlChars,
  assertNoHtmlAngleBrackets,
  InputValidationError,
  stripControlChars,
  validateBoundedInt,
  validateCartQuantity,
  validatePriceBounds,
  validateSafeImageUrl,
  validateSearchQuery,
} from '../lib/security.ts';

describe('Security input validation and sanitization', () => {
  it('rejects CR, LF, NUL, and ASCII control characters', () => {
    expect(() => assertNoControlChars('chair\r\ninject', 'Search')).toThrow(InputValidationError);
    expect(() => assertNoControlChars('chair\ninject', 'Search')).toThrow(InputValidationError);
    expect(() => assertNoControlChars('chair\rinject', 'Search')).toThrow(InputValidationError);
    expect(() => assertNoControlChars('chair\0null', 'Search')).toThrow(InputValidationError);
    expect(() => validateSearchQuery('lamp\r\nSet-Cookie: x=1')).toThrow(InputValidationError);
  });

  it('strips control characters safely when normalizing', () => {
    expect(stripControlChars('  oak\r\nchair\u0007  ')).toBe('oakchair');
  });

  it('rejects HTML angle brackets and unsafe URI schemes', () => {
    expect(() => assertNoHtmlAngleBrackets('<script>alert(1)</script>', 'Search')).toThrow(
      InputValidationError
    );
    expect(() => validateSearchQuery('chair <img src=x>')).toThrow(InputValidationError);
    expect(() => validateSearchQuery('javascript:alert(1)')).toThrow(InputValidationError);
    expect(() => validateSearchQuery('data:text/html,<svg>')).toThrow(InputValidationError);
  });

  it('enforces bounded string lengths, integers, prices, and cart quantities', () => {
    expect(validateSearchQuery('  anodized lamp  ')).toBe('anodized lamp');
    expect(() => validateSearchQuery('a'.repeat(101))).toThrow(InputValidationError);

    expect(validateBoundedInt(24, 'Page size', 4, 96)).toBe(24);
    expect(() => validateBoundedInt(3, 'Page size', 4, 96)).toThrow(InputValidationError);
    expect(() => validateBoundedInt(101, 'Page size', 4, 96)).toThrow(InputValidationError);
    expect(() => validateBoundedInt(12.5, 'Page size', 4, 96)).toThrow(InputValidationError);

    expect(validateCartQuantity(1)).toBe(1);
    expect(() => validateCartQuantity(0)).toThrow(InputValidationError);
    expect(() => validateCartQuantity(100)).toThrow(InputValidationError);

    expect(validatePriceBounds(100, 500)).toEqual({ minPrice: 100, maxPrice: 500 });
    expect(() => validatePriceBounds(-1, 100)).toThrow(InputValidationError);
    expect(() => validatePriceBounds(500, 200)).toThrow(InputValidationError);
  });

  it('restricts image URLs to local assets or HTTPS only', () => {
    expect(validateSafeImageUrl('/src/assets/images/product_ash_chair_1797488238341.jpg')).toContain(
      '/src/assets/images/'
    );
    expect(() => validateSafeImageUrl('javascript:alert(1)')).toThrow(InputValidationError);
    expect(() => validateSafeImageUrl('http://insecure.example.com/a.jpg')).toThrow(
      InputValidationError
    );
  });

  it('contains zero raw HTML injection sinks or hardcoded credential patterns in source files', () => {
    const projectRoot = path.resolve(__dirname, '../..');
    const filesToScan = [
      path.join(projectRoot, 'server.ts'),
      path.join(projectRoot, 'src/App.tsx'),
      path.join(projectRoot, 'src/lib/security.ts'),
      path.join(projectRoot, 'src/lib/catalogEngine.ts'),
    ];

    for (const filePath of filesToScan) {
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content).not.toMatch(/dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write/);
      expect(content).not.toMatch(/AIza[0-9A-Za-z_-]{35}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{20,}/);
    }
  });
});
