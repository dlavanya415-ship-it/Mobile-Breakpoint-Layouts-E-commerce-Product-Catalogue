/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  appName: string;
  cartCount: number;
  onOpenCart: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({
  appName,
  cartCount,
  onOpenCart,
  onNavigateSection,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-[#F5F6F8]/90 backdrop-blur-md border-b border-black/8">
      <div className="catalogue-shell h-full flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-[#111318] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E40AF] rounded-sm"
        >
          {appName}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#525866]"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('catalogue')}
            className="touch-target inline-flex items-center hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
          >
            Catalogue
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('featured-collections')}
            className="touch-target inline-flex items-center hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('craftsmanship')}
            className="touch-target inline-flex items-center hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
          >
            Materials
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('architecture-footer')}
            className="touch-target inline-flex items-center hover:text-[#111318] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
          >
            Specs
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="touch-target interactive-btn inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#111318] text-white text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono-nums text-xs opacity-85">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
