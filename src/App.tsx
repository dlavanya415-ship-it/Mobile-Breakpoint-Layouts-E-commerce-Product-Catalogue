/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CartDrawer, type CartItem } from './components/CartDrawer.tsx';
import { CategorySnapBar } from './components/CategorySnapBar.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { DesktopFilterSidebar, MobileFilterSheet } from './components/FilterPanel.tsx';
import { Header } from './components/Header.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { ScaleBenchmarkDrawer } from './components/ScaleBenchmarkDrawer.tsx';
import { loadAppConfig } from './config/appConfig.ts';
import {
  detectInteractionMode,
  resolveBreakpoint,
  type InteractionMode,
} from './lib/breakpoints.ts';
import {
  generateCatalogRecords,
  queryCatalog,
  type ProductCategory,
  type ProductRecord,
  type SortOption,
} from './lib/catalogEngine.ts';
import {
  InputValidationError,
  validateCartQuantity,
  validatePriceBounds,
  validateSearchQuery,
} from './lib/security.ts';

function StorefrontContent() {
  const config = useMemo(() => loadAppConfig(), []);
  const generated = useMemo(() => generateCatalogRecords(config.recordCount), [config.recordCount]);

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchInput, setSearchInput] = useState('');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(config.defaultPageSize);

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<ProductRecord | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  const [viewportSize, setViewportSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  const [interactionMode, setInteractionMode] = useState<InteractionMode>('fine-hover');

  useEffect(() => {
    const updateViewport = () => {
      setViewportSize({ width: window.innerWidth, height: window.innerHeight });
      if (typeof window.matchMedia === 'function') {
        const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const coarseTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
        setInteractionMode(detectInteractionMode(fineHover, coarseTouch));
      }
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const activeBreakpoint = useMemo(
    () => resolveBreakpoint(viewportSize.width),
    [viewportSize.width]
  );

  const { queryResult, validationError } = useMemo(() => {
    try {
      const cleanSearch = validateSearchQuery(searchInput);
      const minVal = minPriceInput.trim() === '' ? null : Number(minPriceInput);
      const maxVal = maxPriceInput.trim() === '' ? null : Number(maxPriceInput);
      const bounds = validatePriceBounds(minVal, maxVal);

      const result = queryCatalog(generated.records, {
        search: cleanSearch,
        category: selectedCategory,
        inStockOnly,
        minPrice: bounds.minPrice,
        maxPrice: bounds.maxPrice,
        sortBy,
        page,
        pageSize,
        maxPageSize: config.maxPageSize,
      });
      return { queryResult: result, validationError: null as string | null };
    } catch (err) {
      const message =
        err instanceof InputValidationError
          ? err.message
          : 'Invalid filter parameter. Displaying default catalogue slice.';
      const fallback = queryCatalog(generated.records, {
        category: selectedCategory,
        sortBy,
        page: 1,
        pageSize,
        maxPageSize: config.maxPageSize,
      });
      return { queryResult: fallback, validationError: message };
    }
  }, [
    generated.records,
    searchInput,
    minPriceInput,
    maxPriceInput,
    selectedCategory,
    inStockOnly,
    sortBy,
    page,
    pageSize,
    config.maxPageSize,
  ]);

  const handleCategoryChange = (category: ProductCategory | 'All') => {
    setSelectedCategory(category);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleMinPriceChange = (value: string) => {
    setMinPriceInput(value);
    setPage(1);
  };

  const handleMaxPriceChange = (value: string) => {
    setMaxPriceInput(value);
    setPage(1);
  };

  const handleInStockChange = (value: boolean) => {
    setInStockOnly(value);
    setPage(1);
  };

  const handleSortChange = (value: SortOption) => {
    setSortBy(value);
    setPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchInput('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setInStockOnly(false);
    setSortBy('featured');
    setPage(1);
    setPageSize(config.defaultPageSize);
  };

  const handleAddToCart = (product: ProductRecord, qtyToAdd: number = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const nextQty = validateCartQuantity(Math.min(99, existing.quantity + qtyToAdd));
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: validateCartQuantity(qtyToAdd) }];
    });
  };

  const handleUpdateCartQuantity = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return { ...item, quantity: validateCartQuantity(Math.min(99, next)) };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveCartItem = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleNavigateSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-[#111318]">
      <Header
        appName={config.appName}
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1">
        <HeroSection
          totalCatalogCount={generated.count}
          generationMs={generated.generationMs}
          onExploreCatalogue={() => handleNavigateSection('catalogue')}
          onOpenInspector={() => setInspectorOpen(true)}
        />

        <CategorySnapBar
          selectedCategory={selectedCategory}
          categoryCounts={queryResult.categoryCounts}
          onSelectCategory={handleCategoryChange}
        />

        <section id="catalogue" className="pb-14">
          <div className="catalogue-shell">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-black/8">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#111318]">
                  {selectedCategory === 'All' ? 'Complete Product Catalogue' : `${selectedCategory} Collection`}
                </h2>
                <p className="text-xs sm:text-sm text-[#525866] mt-0.5">
                  <span className="font-mono-nums">{queryResult.totalMatches.toLocaleString()}</span> matching items
                  <span aria-hidden="true"> · </span>
                  Page <span className="font-mono-nums">{queryResult.currentPage}</span> of{' '}
                  <span className="font-mono-nums">{queryResult.totalPages.toLocaleString()}</span>
                  <span aria-hidden="true"> · </span>
                  Query <span className="font-mono-nums">{queryResult.timings.totalQueryMs.toFixed(2)} ms</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="mobile-filter-trigger touch-target interactive-btn items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-black/12 text-sm font-medium text-[#111318]"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>Filter & Sort</span>
              </button>
            </div>

            <div className="catalogue-layout">
              <DesktopFilterSidebar
                searchInput={searchInput}
                onSearchChange={handleSearchChange}
                minPriceInput={minPriceInput}
                maxPriceInput={maxPriceInput}
                onMinPriceChange={handleMinPriceChange}
                onMaxPriceChange={handleMaxPriceChange}
                inStockOnly={inStockOnly}
                onInStockChange={handleInStockChange}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                pageSize={pageSize}
                maxPageSize={config.maxPageSize}
                onPageSizeChange={handlePageSizeChange}
                validationError={validationError}
                onReset={handleResetFilters}
              />

              <div className="space-y-6">
                {validationError && (
                  <div
                    role="alert"
                    className="lg:hidden p-3.5 rounded-xl border border-red-300 bg-red-50 text-red-900 text-xs font-medium"
                  >
                    {validationError}
                  </div>
                )}

                {queryResult.items.length === 0 ? (
                  <div className="bg-white border border-black/8 rounded-2xl p-10 text-center space-y-3">
                    <h3 className="font-display text-lg font-semibold text-[#111318]">
                      No matching objects found
                    </h3>
                    <p className="text-sm text-[#525866] max-w-md mx-auto">
                      No catalogue records matched your active search or price constraints.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="touch-target interactive-btn inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1E40AF] text-white text-sm font-medium"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="product-grid">
                    {queryResult.items.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onInspect={(item) => setInspectedProduct(item)}
                        onAddToCart={(item) => handleAddToCart(item, 1)}
                      />
                    ))}
                  </div>
                )}

                <nav
                  aria-label="Catalogue pagination"
                  className="pt-4 border-t border-black/8 flex flex-wrap items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    disabled={queryResult.currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="touch-target interactive-btn inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-black/12 text-sm font-medium text-[#111318] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>

                  <span className="font-mono-nums text-xs sm:text-sm text-[#525866]">
                    Page {queryResult.currentPage.toLocaleString()} / {queryResult.totalPages.toLocaleString()}
                  </span>

                  <button
                    type="button"
                    disabled={queryResult.currentPage >= queryResult.totalPages}
                    onClick={() => setPage((p) => Math.min(queryResult.totalPages, p + 1))}
                    className="touch-target interactive-btn inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-black/12 text-sm font-medium text-[#111318] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </section>

        <section id="craftsmanship" className="pb-14">
          <div className="catalogue-shell">
            <div className="bg-white border border-black/8 rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-display text-base font-semibold text-[#111318]">
                  Mobile-First Grid Architecture
                </h3>
                <p className="text-sm text-[#525866] mt-1.5 leading-relaxed">
                  Progressive CSS rules scale cleanly from 320px single-column thumb layouts through 480px, 768px, 1024px, and 1280px+ studio grids.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#111318]">
                  Touch vs. Fine Hover Adaptation
                </h3>
                <p className="text-sm text-[#525866] mt-1.5 leading-relaxed">
                  Coarse touch displays apply tactile active press feedback without sticky hover lock, while fine pointers unlock hover elevation.
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#111318]">
                  Bounded & Sanitized Queries
                </h3>
                <p className="text-sm text-[#525866] mt-1.5 leading-relaxed">
                  Every search term, price bound, and page index is strictly validated against control characters and angle brackets prior to execution.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="architecture-footer" className="border-t border-black/8 bg-white py-6">
        <div className="catalogue-shell flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#525866]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#111318]">{config.appName}</span>
            <span aria-hidden="true">·</span>
            <span>{activeBreakpoint.label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">{generated.count.toLocaleString()} Records</span>
          </div>
          <button
            type="button"
            onClick={() => setInspectorOpen(true)}
            className="touch-target inline-flex items-center text-[#1E40AF] font-medium hover:underline"
          >
            View Breakpoint & Timing Specs
          </button>
        </div>
      </footer>

      <MobileFilterSheet
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        totalMatches={queryResult.totalMatches}
        searchInput={searchInput}
        onSearchChange={handleSearchChange}
        minPriceInput={minPriceInput}
        maxPriceInput={maxPriceInput}
        onMinPriceChange={handleMinPriceChange}
        onMaxPriceChange={handleMaxPriceChange}
        inStockOnly={inStockOnly}
        onInStockChange={handleInStockChange}
        sortBy={sortBy}
        onSortChange={handleSortChange}
        pageSize={pageSize}
        maxPageSize={config.maxPageSize}
        onPageSizeChange={handlePageSizeChange}
        validationError={validationError}
        onReset={handleResetFilters}
      />

      <ProductDetailModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
      />

      <ScaleBenchmarkDrawer
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        viewportWidth={viewportSize.width}
        viewportHeight={viewportSize.height}
        activeBreakpoint={activeBreakpoint}
        interactionMode={interactionMode}
        recordCount={generated.count}
        generationMs={generated.generationMs}
        queryTimings={queryResult.timings}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontContent />
    </ErrorBoundary>
  );
}
