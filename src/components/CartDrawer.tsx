/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { formatCurrencyCents, type ProductRecord } from '../lib/catalogEngine.ts';
import { InputValidationError, validateSafeText } from '../lib/security.ts';

export interface CartItem {
  readonly product: ProductRecord;
  readonly quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: readonly CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrderRef, setConfirmedOrderRef] = useState<string | null>(null);

  if (!open) return null;

  const subtotalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0
  );
  const freeShippingThresholdCents = 25000;
  const qualifiesFreeShipping = subtotalCents >= freeShippingThresholdCents;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (items.length === 0) {
      setCheckoutError('Add at least one item before confirming your order.');
      return;
    }

    try {
      validateSafeText(customerName, 'Recipient name', 60);
      validateSafeText(postalCode, 'Postal code', 16);
      const orderNum = `VSP-${Math.floor(100000 + (subtotalCents % 899999))}`;
      setConfirmedOrderRef(orderNum);
      onClearCart();
      setCustomerName('');
      setPostalCode('');
    } catch (err) {
      if (err instanceof InputValidationError) {
        setCheckoutError(err.message);
      } else {
        setCheckoutError('Unable to validate order details.');
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-black/10 flex flex-col">
        <div className="px-5 py-4 border-b border-black/8 flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-[#111318]">
            Shopping Bag
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="touch-target interactive-btn inline-flex items-center justify-center rounded-xl bg-[#F5F6F8] border border-black/10 text-[#111318]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {confirmedOrderRef ? (
            <div className="p-5 rounded-2xl bg-[#F5F6F8] border border-black/10 space-y-3">
              <div className="flex items-center gap-2 text-[#1E40AF]">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span className="font-semibold text-sm">Order Confirmed</span>
              </div>
              <p className="text-sm text-[#111318]">
                Reference <span className="font-mono-nums font-semibold">{confirmedOrderRef}</span> is scheduled for dispatch.
              </p>
              <button
                type="button"
                onClick={() => setConfirmedOrderRef(null)}
                className="touch-target interactive-btn px-4 py-2 rounded-xl bg-[#111318] text-white text-xs font-medium"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-[#111318]">Your bag is empty</p>
              <p className="text-xs text-[#525866]">
                Select any object from the catalogue to review pricing and dispatch timelines.
              </p>
            </div>
          ) : (
            items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="p-3.5 rounded-xl border border-black/8 bg-[#F5F6F8]/60 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#525866] font-mono-nums">{product.sku}</p>
                    <h3 className="text-sm font-semibold text-[#111318]">{product.name}</h3>
                    <p className="text-xs text-[#525866]">{product.material}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="touch-target interactive-btn inline-flex items-center justify-center rounded-lg text-[#525866] hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center border border-black/10 rounded-lg bg-white">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(product.id, -1)}
                      aria-label={`Decrease ${product.name} quantity`}
                      className="touch-target interactive-btn inline-flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-mono-nums w-8 text-center text-xs font-semibold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(product.id, 1)}
                      aria-label={`Increase ${product.name} quantity`}
                      className="touch-target interactive-btn inline-flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="font-mono-nums text-sm font-semibold text-[#111318]">
                    {formatCurrencyCents(product.priceCents * quantity)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <form onSubmit={handleCheckoutSubmit} className="p-5 border-t border-black/10 bg-white space-y-3">
            <div className="flex items-center justify-between text-xs text-[#525866]">
              <span>Shipping</span>
              <span>{qualifiesFreeShipping ? 'Complimentary Studio Courier' : '$18 Standard Freight'}</span>
            </div>
            <div className="flex items-center justify-between text-base font-semibold text-[#111318]">
              <span>Subtotal</span>
              <span className="font-mono-nums">{formatCurrencyCents(subtotalCents)}</span>
            </div>

            {checkoutError && (
              <div role="alert" className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900">
                {checkoutError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Recipient name"
                maxLength={60}
                className="touch-target px-3 py-2 rounded-xl border border-black/12 bg-[#F5F6F8] text-xs text-[#111318]"
              />
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="Postal code"
                maxLength={16}
                className="touch-target px-3 py-2 rounded-xl border border-black/12 bg-[#F5F6F8] text-xs text-[#111318]"
              />
            </div>

            <button
              type="submit"
              className="touch-target interactive-btn w-full py-3 px-4 rounded-xl bg-[#1E40AF] hover:bg-[#1D4ED8] text-white text-sm font-medium"
            >
              Confirm Order
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
