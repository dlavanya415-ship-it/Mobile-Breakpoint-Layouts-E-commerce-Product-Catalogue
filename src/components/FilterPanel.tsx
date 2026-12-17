/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Search, X } from 'lucide-react';
import { SORT_OPTIONS, type SortOption } from '../lib/catalogEngine.ts';
import { MAX_SEARCH_LENGTH } from '../lib/security.ts';

interface FilterControlsProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  minPriceInput: string;
  maxPriceInput: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  inStockOnly: boolean;
  onInStockChange: (value: boolean) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  pageSize: number;
  maxPageSize: number;
  onPageSizeChange: (size: number) => void;
  validationError: string | null;
  onReset: () => void;
}

const SORT_LABELS: Readonly<Record<SortOption, string>> = {
  featured: 'Featured Order',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  'rating-desc': 'Highest Rated',
  newest: 'Latest Release',
};

function FilterFormBody({
  searchInput,
  onSearchChange,
  minPriceInput,
  maxPriceInput,
  onMinPriceChange,
  onMaxPriceChange,
  inStockOnly,
  onInStockChange,
  sortBy,
  onSortChange,
  pageSize,
  maxPageSize,
  onPageSizeChange,
  validationError,
  onReset,
}: FilterControlsProps) {
  const pageSizeChoices = [12, 24, 48, 96].filter((s) => s <= maxPageSize);
  if (!pageSizeChoices.includes(pageSize)) {
    pageSizeChoices.push(pageSize);
    pageSizeChoices.sort((a, b) => a - b);
  }

  return (
    <div className="space-y-5">
      {validationError && (
        <div
          role="alert"
          className="p-3 rounded-xl border border-red-300 bg-red-50 text-red-900 text-xs font-medium leading-relaxed"
        >
          {validationError}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="catalogue-search" className="block text-xs font-semibold uppercase tracking-wider text-[#525866]">
          Search Catalogue
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#525866] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="catalogue-search"
            type="search"
            value={searchInput}
            maxLength={MAX_SEARCH_LENGTH}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="SKU, material, chair, lamp..."
            className="touch-target w-full pl-10 pr-3 py-2.5 rounded-xl border border-black/12 bg-[#F5F6F8] text-sm text-[#111318] placeholder:text-[#525866]/70 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="catalogue-sort" className="block text-xs font-semibold uppercase tracking-wider text-[#525866]">
          Sort By
        </label>
        <select
          id="catalogue-sort"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="touch-target w-full px-3 py-2.5 rounded-xl border border-black/12 bg-[#F5F6F8] text-sm text-[#111318] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {SORT_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#525866]">
          Price Range (USD)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum Price
            </label>
            <input
              id="min-price"
              type="number"
              min={0}
              max={1000000}
              inputMode="numeric"
              value={minPriceInput}
              onChange={(e) => onMinPriceChange(e.target.value)}
              placeholder="Min $"
              className="touch-target font-mono-nums w-full px-3 py-2.5 rounded-xl border border-black/12 bg-[#F5F6F8] text-sm text-[#111318] placeholder:text-[#525866]/70 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum Price
            </label>
            <input
              id="max-price"
              type="number"
              min={0}
              max={1000000}
              inputMode="numeric"
              value={maxPriceInput}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              placeholder="Max $"
              className="touch-target font-mono-nums w-full px-3 py-2.5 rounded-xl border border-black/12 bg-[#F5F6F8] text-sm text-[#111318] placeholder:text-[#525866]/70 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
            />
          </div>
        </div>
      </div>

      <div className="pt-1">
        <label className="touch-target flex items-center justify-between gap-3 cursor-pointer select-none py-1">
          <span className="text-sm font-medium text-[#111318]">In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockChange(e.target.checked)}
            className="w-5 h-5 accent-[#1E40AF] rounded cursor-pointer"
          />
        </label>
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#525866]">
          Items Per Page
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {pageSizeChoices.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onPageSizeChange(size)}
              className={`touch-target interactive-btn font-mono-nums text-xs font-medium rounded-lg border whitespace-nowrap ${
                pageSize === size
                  ? 'bg-[#111318] text-white border-[#111318]'
                  : 'bg-[#F5F6F8] text-[#111318] border-black/10'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-black/8">
        <button
          type="button"
          onClick={onReset}
          className="touch-target interactive-btn w-full py-2.5 px-4 rounded-xl border border-black/12 bg-white text-sm font-medium text-[#111318] hover:bg-[#F5F6F8]"
        >
          Reset All Filters
        </button>
      </div>
    </div>
  );
}

export function DesktopFilterSidebar(props: FilterControlsProps) {
  return (
    <aside
      aria-label="Catalogue filters"
      className="desktop-sidebar-only bg-white border border-black/8 rounded-2xl p-5 sticky top-20"
    >
      <h2 className="font-display text-base font-semibold text-[#111318] mb-4">
        Filter & Sort
      </h2>
      <FilterFormBody {...props} />
    </aside>
  );
}

interface MobileFilterSheetProps extends FilterControlsProps {
  open: boolean;
  onClose: () => void;
  totalMatches: number;
}

export function MobileFilterSheet({
  open,
  onClose,
  totalMatches,
  ...controls
}: MobileFilterSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden flex items-end justify-center bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Filter and sort catalogue"
    >
      <div className="w-full max-w-xl bg-white rounded-t-3xl border-t border-black/10 max-h-[88vh] flex flex-col">
        <div className="pt-3 pb-2 px-5 border-b border-black/8">
          <div className="w-10 h-1.5 bg-black/15 rounded-full mx-auto mb-3" aria-hidden="true" />
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#111318]">
              Filter & Sort
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filter sheet"
              className="touch-target interactive-btn inline-flex items-center justify-center rounded-xl border border-black/10 bg-[#F5F6F8] text-[#111318]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          <FilterFormBody {...controls} />
        </div>

        <div className="p-4 border-t border-black/8 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="touch-target interactive-btn w-full py-3 px-4 rounded-xl bg-[#1E40AF] text-white text-sm font-medium"
          >
            Show {totalMatches.toLocaleString()} Matching Items
          </button>
        </div>
      </div>
    </div>
  );
}
