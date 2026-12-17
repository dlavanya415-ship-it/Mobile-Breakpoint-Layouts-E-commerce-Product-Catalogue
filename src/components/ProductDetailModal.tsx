/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Minus, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { formatCurrencyCents, type ProductRecord } from '../lib/catalogEngine.ts';
import { MAX_CART_QUANTITY, validateCartQuantity } from '../lib/security.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductDetailModalProps {
  product: ProductRecord | null;
  onClose: () => void;
  onAddToCart: (product: ProductRecord, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const adjustQuantity = (delta: number) => {
    try {
      const next = validateCartQuantity(quantity + delta);
      setQuantity(next);
    } catch {
      // Keep within bounded range 1..99
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="w-full md:max-w-3xl bg-white rounded-t-3xl md:rounded-2xl border border-black/10 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-black/8">
          <span className="font-mono-nums text-xs text-[#525866]">{product.sku}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="touch-target interactive-btn inline-flex items-center justify-center rounded-xl bg-[#F5F6F8] text-[#111318] border border-black/10"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-[4/3] md:aspect-auto md:min-h-[360px] bg-[#EBEDF2]">
            <ProductVisual
              imageUrl={product.imageUrl}
              name={product.name}
              category={product.category}
              material={product.material}
            />
          </div>

          <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#525866]">
                <span className="uppercase tracking-wider">{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
              </div>

              <h2 id="pdp-title" className="font-display text-2xl font-semibold text-[#111318] leading-tight">
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3">
                <span className="font-mono-nums text-xl font-semibold text-[#111318]">
                  {formatCurrencyCents(product.priceCents)}
                </span>
                <span className="text-xs text-[#525866]">
                  {product.editionTag} · Ships in {product.leadTimeDays} days
                </span>
              </div>

              <p className="text-sm text-[#525866] leading-relaxed">
                {product.description}
              </p>

              <dl className="pt-3 border-t border-black/8 grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                <div>
                  <dt className="text-[#525866]">Material</dt>
                  <dd className="font-medium text-[#111318]">{product.material}</dd>
                </div>
                <div>
                  <dt className="text-[#525866]">Finish</dt>
                  <dd className="font-medium text-[#111318]">{product.finish}</dd>
                </div>
                <div>
                  <dt className="text-[#525866]">Dimensions</dt>
                  <dd className="font-mono-nums font-medium text-[#111318]">{product.dimensionsMm}</dd>
                </div>
                <div>
                  <dt className="text-[#525866]">Rating</dt>
                  <dd className="font-mono-nums font-medium text-[#111318]">
                    {product.rating.toFixed(1)} ★ ({product.reviewCount})
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-black/8 flex items-center gap-3">
              <div className="inline-flex items-center border border-black/12 rounded-xl bg-[#F5F6F8]">
                <button
                  type="button"
                  onClick={() => adjustQuantity(-1)}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="touch-target interactive-btn inline-flex items-center justify-center text-[#111318] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-mono-nums w-8 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => adjustQuantity(1)}
                  disabled={quantity >= MAX_CART_QUANTITY}
                  aria-label="Increase quantity"
                  className="touch-target interactive-btn inline-flex items-center justify-center text-[#111318] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, quantity);
                  onClose();
                }}
                className="touch-target interactive-btn flex-1 py-3 px-5 rounded-xl bg-[#1E40AF] hover:bg-[#1D4ED8] text-white text-sm font-medium whitespace-nowrap"
              >
                Add to Bag · {formatCurrencyCents(product.priceCents * quantity)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
