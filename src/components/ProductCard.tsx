/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Plus } from 'lucide-react';
import { formatCurrencyCents, type ProductRecord } from '../lib/catalogEngine.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductCardProps {
  product: ProductRecord;
  onInspect: (product: ProductRecord) => void;
  onAddToCart: (product: ProductRecord) => void;
}

export function ProductCard({ product, onInspect, onAddToCart }: ProductCardProps) {
  return (
    <article className="interactive-card bg-white border border-black/8 rounded-2xl overflow-hidden flex flex-col">
      <button
        type="button"
        onClick={() => onInspect(product)}
        aria-label={`Inspect ${product.name}`}
        className="w-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E40AF]"
      >
        <div className="aspect-[4/3] w-full bg-[#EBEDF2] overflow-hidden">
          <ProductVisual
            imageUrl={product.imageUrl}
            name={product.name}
            category={product.category}
            material={product.material}
          />
        </div>
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-[#525866] truncate">
            <span className="uppercase tracking-wider">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.material}</span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(product)}
            className="text-left w-full focus-visible:outline-2 focus-visible:outline-[#1E40AF] rounded-sm"
          >
            <h3 className="text-[15px] sm:text-base font-semibold text-[#111318] leading-snug line-clamp-1">
              {product.name}
            </h3>
          </button>

          <div className="flex items-center gap-2 text-xs text-[#525866]">
            <span>{product.editionTag}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">{product.rating.toFixed(1)} ★</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">{product.sku}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-black/6 flex items-center justify-between gap-3">
          <span className="font-mono-nums text-[15px] font-semibold text-[#111318]">
            {formatCurrencyCents(product.priceCents)}
          </span>

          <button
            type="button"
            onClick={() => onAddToCart(product)}
            aria-label={`Add ${product.name} to bag`}
            className="touch-target interactive-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F6F8] hover:bg-[#111318] hover:text-white text-[#111318] border border-black/10 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}
