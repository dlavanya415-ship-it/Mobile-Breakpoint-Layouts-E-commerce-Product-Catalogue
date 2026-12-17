/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { generateCatalogRecords, queryCatalog } from '../src/lib/catalogEngine.ts';

function runBenchmarks(): void {
  const generated = generateCatalogRecords(15_000);

  const defaultPage = queryCatalog(generated.records, {
    page: 1,
    pageSize: 24,
    sortBy: 'featured',
  });

  const filteredSearch = queryCatalog(generated.records, {
    search: 'aluminum lamp',
    category: 'Lighting',
    inStockOnly: true,
    minPrice: 100,
    maxPrice: 600,
    sortBy: 'price-asc',
    page: 1,
    pageSize: 24,
  });

  const deepPagination = queryCatalog(generated.records, {
    category: 'All',
    sortBy: 'rating-desc',
    page: 250,
    pageSize: 24,
  });

  const summary = {
    recordCount: generated.count,
    generationMs: generated.generationMs,
    defaultQueryMs: defaultPage.timings,
    filteredSortedQueryMs: filteredSearch.timings,
    filteredMatches: filteredSearch.totalMatches,
    deepPageQueryMs: deepPagination.timings,
    deepPageNumber: deepPagination.currentPage,
  };

  console.log(JSON.stringify(summary, null, 2));
}

runBenchmarks();
