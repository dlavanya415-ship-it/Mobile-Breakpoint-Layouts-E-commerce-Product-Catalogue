/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import {
  formatCurrencyCents,
  generateCatalogRecords,
  queryCatalog,
} from '../lib/catalogEngine.ts';
import { InputValidationError } from '../lib/security.ts';

describe('15,000-record catalogue scale and query engine', () => {
  it('generates exactly 15,000 deterministic product records with measured performance.now() timing', () => {
    const result = generateCatalogRecords(15_000);

    expect(result.count).toBe(15_000);
    expect(result.records).toHaveLength(15_000);
    expect(result.generationMs).toBeGreaterThanOrEqual(0);
    expect(result.generationMs).toBeLessThan(2000);
    expect(result.records[0].sku).toBe('VSP-FUR-00001');
    expect(result.records[14_999].id).toBe(15_000);
  });

  it('filters, sorts, and paginates 15,000 records accurately with sub-second timings', () => {
    const { records } = generateCatalogRecords(15_000);

    const result = queryCatalog(records, {
      category: 'Lighting',
      search: 'aluminum',
      inStockOnly: true,
      minPrice: 50,
      maxPrice: 1200,
      sortBy: 'price-asc',
      page: 1,
      pageSize: 24,
    });

    expect(result.totalMatches).toBeGreaterThan(0);
    expect(result.items.length).toBeLessThanOrEqual(24);
    expect(result.timings.filterMs).toBeGreaterThanOrEqual(0);
    expect(result.timings.paginateMs).toBeGreaterThanOrEqual(0);
    expect(result.timings.totalQueryMs).toBeLessThan(500);

    for (let i = 0; i < result.items.length; i++) {
      const item = result.items[i];
      expect(item.category).toBe('Lighting');
      expect(item.inStock).toBe(true);
      expect(item.priceCents).toBeGreaterThanOrEqual(5000);
      expect(item.priceCents).toBeLessThanOrEqual(120000);
      expect(item.searchIndex).toContain('aluminum');
      if (i > 0) {
        expect(item.priceCents).toBeGreaterThanOrEqual(result.items[i - 1].priceCents);
      }
    }
  });

  it('handles deep pagination and empty result sets gracefully', () => {
    const { records } = generateCatalogRecords(15_000);

    const deepPage = queryCatalog(records, {
      page: 625,
      pageSize: 24,
    });
    expect(deepPage.currentPage).toBe(625);
    expect(deepPage.items).toHaveLength(24);

    const noMatches = queryCatalog(records, {
      search: 'nonexistent-xyz-99999',
      page: 1,
      pageSize: 24,
    });
    expect(noMatches.totalMatches).toBe(0);
    expect(noMatches.totalPages).toBe(1);
    expect(noMatches.items).toHaveLength(0);
  });

  it('rejects out-of-range page numbers, page sizes, and record counts', () => {
    const { records } = generateCatalogRecords(15_000);

    expect(() => generateCatalogRecords(0)).toThrow(InputValidationError);
    expect(() => generateCatalogRecords(50_001)).toThrow(InputValidationError);
    expect(() =>
      queryCatalog(records, { page: 9999, pageSize: 24 })
    ).toThrow(InputValidationError);
    expect(() =>
      queryCatalog(records, { page: 1, pageSize: 101 })
    ).toThrow(InputValidationError);
    expect(() =>
      queryCatalog(records, { minPrice: 500, maxPrice: 100 })
    ).toThrow(InputValidationError);
  });

  it('formats cents cleanly into USD currency strings', () => {
    expect(formatCurrencyCents(24500)).toBe('$245');
    expect(formatCurrencyCents(19950)).toBe('$199.5');
  });
});
