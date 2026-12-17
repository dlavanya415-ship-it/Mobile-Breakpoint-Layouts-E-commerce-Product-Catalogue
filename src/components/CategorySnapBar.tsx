/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PRODUCT_CATEGORIES, type ProductCategory } from '../lib/catalogEngine.ts';

interface CategorySnapBarProps {
  selectedCategory: ProductCategory | 'All';
  categoryCounts: Readonly<Record<ProductCategory | 'All', number>>;
  onSelectCategory: (category: ProductCategory | 'All') => void;
}

export function CategorySnapBar({
  selectedCategory,
  categoryCounts,
  onSelectCategory,
}: CategorySnapBarProps) {
  const categories: ReadonlyArray<ProductCategory | 'All'> = ['All', ...PRODUCT_CATEGORIES];

  return (
    <div id="featured-collections" className="catalogue-shell mb-5">
      <div
        role="tablist"
        aria-label="Product categories"
        className="touch-snap-strip py-1"
      >
        {categories.map((category) => {
          const isActive = selectedCategory === category;
          const count = categoryCounts[category] ?? 0;

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category)}
              className={`touch-target touch-snap-item interactive-btn inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 border focus-visible:outline-2 focus-visible:outline-[#1E40AF] ${
                isActive
                  ? 'bg-[#111318] text-white border-[#111318]'
                  : 'bg-white text-[#111318] border-black/10'
              }`}
            >
              <span>{category}</span>
              <span
                className={`font-mono-nums text-xs ${
                  isActive ? 'text-white/75' : 'text-[#525866]'
                }`}
              >
                {count.toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
