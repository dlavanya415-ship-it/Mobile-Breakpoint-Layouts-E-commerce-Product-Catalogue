/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  InputValidationError,
  MAX_PAGE_SIZE_LIMIT,
  MAX_RECORD_COUNT,
  MIN_PAGE_SIZE_LIMIT,
  MIN_RECORD_COUNT,
  validateBoundedInt,
  validatePriceBounds,
  validateSafeImageUrl,
  validateSearchQuery,
} from './security.ts';

export const PRODUCT_CATEGORIES = [
  'Furniture',
  'Lighting',
  'Audio',
  'Tableware',
  'Textiles',
  'Timepieces',
  'Storage',
  'Workspace',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const SORT_OPTIONS = [
  'featured',
  'price-asc',
  'price-desc',
  'rating-desc',
  'newest',
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number];

export interface ProductRecord {
  readonly id: number;
  readonly sku: string;
  readonly name: string;
  readonly brand: string;
  readonly category: ProductCategory;
  readonly material: string;
  readonly finish: string;
  readonly priceCents: number;
  readonly rating: number;
  readonly reviewCount: number;
  readonly stockCount: number;
  readonly inStock: boolean;
  readonly leadTimeDays: number;
  readonly editionTag: 'Limited Run' | 'In Stock' | 'Made to Order';
  readonly imageUrl: string | null;
  readonly description: string;
  readonly dimensionsMm: string;
  readonly releaseOrder: number;
  readonly searchIndex: string;
}

export interface CatalogGenerationResult {
  readonly records: readonly ProductRecord[];
  readonly count: number;
  readonly generationMs: number;
}

export interface CatalogQuery {
  readonly search?: string;
  readonly category?: ProductCategory | 'All';
  readonly inStockOnly?: boolean;
  readonly minPrice?: number | null;
  readonly maxPrice?: number | null;
  readonly sortBy?: SortOption;
  readonly page?: number;
  readonly pageSize?: number;
  readonly maxPageSize?: number;
}

export interface CatalogQueryTimings {
  readonly filterMs: number;
  readonly paginateMs: number;
  readonly totalQueryMs: number;
}

export interface CatalogQueryResult {
  readonly items: readonly ProductRecord[];
  readonly totalMatches: number;
  readonly totalPages: number;
  readonly currentPage: number;
  readonly pageSize: number;
  readonly categoryCounts: Readonly<Record<ProductCategory | 'All', number>>;
  readonly timings: CatalogQueryTimings;
}

const BRANDS: readonly string[] = [
  'Vespera',
  'Kanso Studio',
  'Nordik Form',
  'Monolith Atelier',
  'Braunfeld',
  'Oslo Foundry',
  'Aether Craft',
  'Sora Industrial',
];

const ADJECTIVES: readonly string[] = [
  'Cantilever',
  'Monolithic',
  'Brushed',
  'Precision',
  'Modular',
  'Architectural',
  'Minimalist',
  'Fluted',
  'Machined',
  'Articulated',
  'Tactile',
  'Linear',
  'Acoustic',
  'Balanced',
  'Balanced-Arm',
  'Cylindrical',
];

const NOUNS_BY_CATEGORY: Readonly<Record<ProductCategory, readonly string[]>> = {
  Furniture: ['Dining Chair', 'Lounge Frame', 'Bench Plinth', 'Side Table', 'Studio Stool', 'Credenza'],
  Lighting: ['Desk Lamp', 'Floor Torch', 'Task Pendant', 'Wall Sconce', 'Opal Diffuser', 'Arc Lamp'],
  Audio: ['Monitor Speaker', 'Preamp Deck', 'Turntable Base', 'DAC Console', 'Studio Subwoofer', 'Headphone Stand'],
  Tableware: ['Stoneware Carafe', 'Espresso Set', 'Serving Tray', 'Pour-Over Vessel', 'Tumbler Pair', 'Bowl Plinth'],
  Textiles: ['Merino Throw', 'Linen Cushion', 'Bouclé Runner', 'Acoustic Panel', 'Woven Tapestry', 'Studio Rug'],
  Timepieces: ['Desk Clock', 'Wall Chronometer', 'Studio Timer', 'Quartz Regulator', 'Travel Dial', 'Alarm Block'],
  Storage: ['Modular Shelf', 'Aluminum Crate', 'Valet Tray', 'Record Cabinet', 'File Indexer', 'Wall Rail'],
  Workspace: ['Desk Mat', 'Monitor Riser', 'Pen Cylinder', 'Cable Channel', 'Task Organizer', 'Drafting Board'],
};

const MATERIALS: readonly string[] = [
  'Anodized Aluminum',
  'Solid Pale Ash',
  'Matte Stoneware',
  'Brushed Steel',
  'Powder-Coated Steel',
  'Smoked Oak',
  'Opal Borosilicate',
  'Merino Felt',
];

const FINISHES: readonly string[] = [
  'Chalk Matte',
  'Obsidian Black',
  'Raw Silver',
  'Warm Slate',
  'Natural Grain',
  'Graphite Mist',
];

const CATEGORY_PHOTO_MAP: Readonly<Partial<Record<ProductCategory, string>>> = {
  Furniture: '/src/assets/images/product_ash_chair_1797488238341.jpg',
  Lighting: '/src/assets/images/product_aluminum_lamp_1797488239764.jpg',
  Audio: '/src/assets/images/product_audio_monitor_1797488240253.jpg',
  Tableware: '/src/assets/images/product_ceramic_carafe_1797488240150.jpg',
  Timepieces: '/src/assets/images/product_bauhaus_clock_1797488239383.jpg',
};

const BASE_PRICE_CENTS_BY_CATEGORY: Readonly<Record<ProductCategory, number>> = {
  Furniture: 32000,
  Lighting: 18500,
  Audio: 41000,
  Tableware: 6800,
  Textiles: 11500,
  Timepieces: 21000,
  Storage: 14500,
  Workspace: 8900,
};

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCatalogRecords(
  count: number = 15_000,
  seed: number = 20261216
): CatalogGenerationResult {
  const safeCount = validateBoundedInt(count, 'Record count', MIN_RECORD_COUNT, MAX_RECORD_COUNT);
  const start = performance.now();
  const rand = createMulberry32(seed);
  const records = new Array<ProductRecord>(safeCount);

  for (let i = 0; i < safeCount; i++) {
    const catIdx = i % PRODUCT_CATEGORIES.length;
    const category = PRODUCT_CATEGORIES[catIdx];
    const nouns = NOUNS_BY_CATEGORY[category];
    const brand = BRANDS[Math.floor(rand() * BRANDS.length)];
    const adj = ADJECTIVES[Math.floor(rand() * ADJECTIVES.length)];
    const noun = nouns[Math.floor(rand() * nouns.length)];
    const material = MATERIALS[Math.floor(rand() * MATERIALS.length)];
    const finish = FINISHES[Math.floor(rand() * FINISHES.length)];

    const seriesNum = ((i % 90) + 10).toString().padStart(2, '0');
    const name = `${adj} ${noun} No.${seriesNum}`;
    const sku = `VSP-${category.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(5, '0')}`;

    const baseCents = BASE_PRICE_CENTS_BY_CATEGORY[category];
    const multiplier = 0.65 + rand() * 2.4;
    const priceCents = Math.round((baseCents * multiplier) / 100) * 100;

    const stockRoll = rand();
    const stockCount = stockRoll < 0.08 ? 0 : Math.floor(1 + rand() * 48);
    const inStock = stockCount > 0;
    const leadTimeDays = inStock ? (stockCount <= 4 ? 3 : 2) : 14;
    const editionTag: ProductRecord['editionTag'] =
      stockCount === 0 ? 'Made to Order' : stockCount <= 5 ? 'Limited Run' : 'In Stock';

    const rating = Math.round((3.9 + rand() * 1.1) * 10) / 10;
    const reviewCount = Math.floor(4 + rand() * 240);

    const rawPhoto = CATEGORY_PHOTO_MAP[category] ?? null;
    const imageUrl = rawPhoto ? validateSafeImageUrl(rawPhoto) : null;

    const widthMm = Math.floor(120 + rand() * 640);
    const depthMm = Math.floor(90 + rand() * 480);
    const heightMm = Math.floor(45 + rand() * 780);
    const dimensionsMm = `${widthMm} × ${depthMm} × ${heightMm} mm`;

    const description = `Precision-crafted ${noun.toLowerCase()} in ${material.toLowerCase()} with a ${finish.toLowerCase()} surface treatment, engineered for enduring residential and studio environments.`;

    const searchIndex = `${name} ${brand} ${sku} ${category} ${material} ${finish}`.toLowerCase();

    records[i] = {
      id: i + 1,
      sku,
      name,
      brand,
      category,
      material,
      finish,
      priceCents,
      rating,
      reviewCount,
      stockCount,
      inStock,
      leadTimeDays,
      editionTag,
      imageUrl,
      description,
      dimensionsMm,
      releaseOrder: safeCount - i,
      searchIndex,
    };
  }

  const generationMs = Math.round((performance.now() - start) * 100) / 100;
  return { records, count: safeCount, generationMs };
}

export function queryCatalog(
  records: readonly ProductRecord[],
  rawQuery: CatalogQuery = {}
): CatalogQueryResult {
  const queryStart = performance.now();

  const search = validateSearchQuery(rawQuery.search ?? '').toLowerCase();
  const category = rawQuery.category ?? 'All';
  if (category !== 'All' && !PRODUCT_CATEGORIES.includes(category)) {
    throw new InputValidationError('Category', 'INVALID_CATEGORY', 'Selected category is invalid.');
  }

  const sortBy = rawQuery.sortBy ?? 'featured';
  if (!SORT_OPTIONS.includes(sortBy)) {
    throw new InputValidationError('Sort order', 'INVALID_SORT', 'Selected sort option is invalid.');
  }

  const maxAllowedPageSize = validateBoundedInt(
    rawQuery.maxPageSize ?? MAX_PAGE_SIZE_LIMIT,
    'Max page size',
    MIN_PAGE_SIZE_LIMIT,
    MAX_PAGE_SIZE_LIMIT
  );

  const pageSize = validateBoundedInt(
    rawQuery.pageSize ?? 24,
    'Page size',
    MIN_PAGE_SIZE_LIMIT,
    maxAllowedPageSize
  );

  const { minPrice, maxPrice } = validatePriceBounds(
    rawQuery.minPrice ?? null,
    rawQuery.maxPrice ?? null
  );
  const minPriceCents = minPrice !== null ? Math.round(minPrice * 100) : null;
  const maxPriceCents = maxPrice !== null ? Math.round(maxPrice * 100) : null;
  const inStockOnly = Boolean(rawQuery.inStockOnly);

  const filterStart = performance.now();

  const categoryCounts: Record<ProductCategory | 'All', number> = {
    All: 0,
    Furniture: 0,
    Lighting: 0,
    Audio: 0,
    Tableware: 0,
    Textiles: 0,
    Timepieces: 0,
    Storage: 0,
    Workspace: 0,
  };

  const matched: ProductRecord[] = [];
  const hasSearch = search.length > 0;
  const searchTerms = hasSearch ? search.split(/\s+/).filter(Boolean) : [];

  for (let i = 0; i < records.length; i++) {
    const item = records[i];

    if (inStockOnly && !item.inStock) continue;
    if (minPriceCents !== null && item.priceCents < minPriceCents) continue;
    if (maxPriceCents !== null && item.priceCents > maxPriceCents) continue;

    if (hasSearch) {
      let allMatch = true;
      for (let t = 0; t < searchTerms.length; t++) {
        if (!item.searchIndex.includes(searchTerms[t])) {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) continue;
    }

    categoryCounts.All += 1;
    categoryCounts[item.category] += 1;

    if (category === 'All' || item.category === category) {
      matched.push(item);
    }
  }

  if (sortBy === 'price-asc') {
    matched.sort((a, b) => a.priceCents - b.priceCents || a.id - b.id);
  } else if (sortBy === 'price-desc') {
    matched.sort((a, b) => b.priceCents - a.priceCents || a.id - b.id);
  } else if (sortBy === 'rating-desc') {
    matched.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount || a.id - b.id);
  } else if (sortBy === 'newest') {
    matched.sort((a, b) => a.releaseOrder - b.releaseOrder);
  }

  const filterMs = Math.round((performance.now() - filterStart) * 100) / 100;

  const paginateStart = performance.now();
  const totalMatches = matched.length;
  const totalPages = Math.max(1, Math.ceil(totalMatches / pageSize));

  const requestedPage = rawQuery.page ?? 1;
  const validatedPage = validateBoundedInt(requestedPage, 'Page number', 1, Math.max(1, totalPages));
  const startIdx = (validatedPage - 1) * pageSize;
  const items = matched.slice(startIdx, startIdx + pageSize);
  const paginateMs = Math.round((performance.now() - paginateStart) * 100) / 100;
  const totalQueryMs = Math.round((performance.now() - queryStart) * 100) / 100;

  return {
    items,
    totalMatches,
    totalPages,
    currentPage: validatedPage,
    pageSize,
    categoryCounts,
    timings: {
      filterMs,
      paginateMs,
      totalQueryMs,
    },
  };
}

export function formatCurrencyCents(cents: number): string {
  return `$${(cents / 100).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}
