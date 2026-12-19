import {useEffect, useState} from 'react';
import {ArrowLeft, SearchX, SlidersHorizontal, Star, X} from 'lucide-react';
import {FilterState, Product, SortOption} from '../types/store';
import {CATEGORY_MAP, POPULAR_SEARCHES} from '../data/categories';
import {formatPrice} from '../utils/format';
import {ProductCard} from './ProductCard';

interface CatalogViewProps {
  results: Product[];
  isFallback?: boolean;
  fallbackLabel?: string;
  filters: FilterState;
  wishlistIds: string[];
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onBackHome: () => void;
  onSearchQuery: (query: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onOpenDetail: (productId: string) => void;
}

const PRICE_CAPS = [
  {label: 'Any Price', value: 0},
  {label: 'Under ₹500', value: 500},
  {label: 'Under ₹1,000', value: 1000},
  {label: 'Under ₹2,500', value: 2500},
  {label: 'Under ₹5,000', value: 5000},
  {label: 'Under ₹40,000', value: 40000},
];

const SORT_OPTIONS: Array<{value: SortOption; label: string}> = [
  {value: 'relevance', label: 'Relevance'},
  {value: 'popularity', label: 'Popularity'},
  {value: 'price_asc', label: 'Price: Low to High'},
  {value: 'price_desc', label: 'Price: High to Low'},
  {value: 'rating', label: 'Top Rated'},
  {value: 'discount', label: 'Biggest Savings'},
];

const PAGE_SIZE = 8;

export function CatalogView({
  results,
  isFallback = false,
  fallbackLabel,
  filters,
  wishlistIds,
  onUpdateFilters,
  onResetFilters,
  onBackHome,
  onSearchQuery,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
  onOpenDetail,
}: CatalogViewProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    filters.query,
    filters.category,
    filters.subcategory,
    filters.minRating,
    filters.minDiscount,
    filters.maxPrice,
    filters.sort,
    filters.inStockOnly,
  ]);

  const visibleResults = results.slice(0, visibleCount);
  const hasMore = visibleCount < results.length;

  const activeCategoryMeta = CATEGORY_MAP[filters.category] ?? CATEGORY_MAP.all;
  const hasSecondaryFilters =
    filters.minRating > 0 ||
    filters.minDiscount > 0 ||
    filters.maxPrice > 0 ||
    Boolean(filters.subcategory) ||
    filters.inStockOnly;

  const heading = filters.query.trim()
    ? `Results for “${filters.query.trim()}”`
    : filters.subcategory
    ? filters.subcategory
    : activeCategoryMeta.label;

  const FilterControls = () => (
    <div className="space-y-6">
      {activeCategoryMeta.subcategories.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#755847] mb-3">
            Subcategory
          </h3>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => onUpdateFilters({subcategory: '', query: ''})}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                !filters.subcategory
                  ? 'bg-[#22150F] text-[#FAF6EE] font-semibold'
                  : 'text-[#593E30] hover:bg-[#E2D4BC]/60 hover:text-[#160D09]'
              }`}
            >
              All {activeCategoryMeta.shortLabel}
            </button>
            {activeCategoryMeta.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => onUpdateFilters({subcategory: sub, query: ''})}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                  filters.subcategory === sub
                    ? 'bg-[#9C3B1C] text-[#FAF6EE] font-semibold'
                    : 'text-[#593E30] hover:bg-[#E2D4BC]/60 hover:text-[#160D09]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-5 border-t border-[#CCB99B]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#755847] mb-3">
          Price Range
        </h3>
        <div className="space-y-1.5">
          {PRICE_CAPS.map((option) => {
            const active = filters.maxPrice === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onUpdateFilters({maxPrice: option.value})}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#22150F] text-[#FAF6EE] font-semibold'
                    : 'text-[#593E30] hover:bg-[#E2D4BC]/60 hover:text-[#160D09]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-5 border-t border-[#CCB99B]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#755847] mb-3">
          Customer Rating
        </h3>
        <div className="space-y-1.5">
          {[
            {label: 'All Ratings', value: 0},
            {label: '4.5 & above', value: 4.5},
            {label: '4.7 & above', value: 4.7},
            {label: '4.8 & above', value: 4.8},
          ].map((option) => {
            const active = filters.minRating === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onUpdateFilters({minRating: option.value})}
                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F1DCD3] text-[#7D2D14] font-semibold'
                    : 'text-[#593E30] hover:bg-[#E2D4BC]/60 hover:text-[#160D09]'
                }`}
              >
                {option.value > 0 && (
                  <Star className="w-3.5 h-3.5 text-[#9C3B1C] fill-[#9C3B1C]" aria-hidden="true" />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-5 border-t border-[#CCB99B]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#755847] mb-3">
          Minimum Savings
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[0, 20, 30, 35].map((pct) => {
            const active = filters.minDiscount === pct;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => onUpdateFilters({minDiscount: pct})}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#9C3B1C] text-[#FAF6EE]'
                    : 'bg-[#FAF6EE] border border-[#CCB99B] text-[#22150F] hover:border-[#755847]'
                }`}
              >
                {pct === 0 ? 'Any' : `${pct}%+`}
              </button>
            );
          })}
        </div>
      </div>

      {hasSecondaryFilters && (
        <button
          type="button"
          onClick={() =>
            onUpdateFilters({
              subcategory: '',
              minRating: 0,
              minDiscount: 0,
              maxPrice: 0,
              inStockOnly: false,
            })
          }
          className="w-full py-2 text-xs font-bold text-[#9C3B1C] hover:bg-[#E2D4BC]/60 rounded-lg transition-colors cursor-pointer"
        >
          Clear Active Filters
        </button>
      )}
    </div>
  );

  return (
    <main className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 min-h-[70vh]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#CCB99B]">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#755847] hover:text-[#9C3B1C] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>
          <h1 className="font-marker text-3xl sm:text-4xl text-[#160D09]">{heading}</h1>
          <p className="text-sm text-[#593E30] mt-1 tabular-nums">
            {results.length} {results.length === 1 ? 'object' : 'objects'} found
            {filters.category !== 'all' && filters.query.trim()
              ? ` in ${activeCategoryMeta.label}`
              : ''}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 h-10 px-3.5 text-xs font-semibold text-[#22150F] bg-[#FAF6EE] border border-[#CCB99B] rounded-lg cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <label className="flex items-center gap-2 text-xs font-medium text-[#593E30]">
            <span className="hidden sm:inline">Sort by</span>
            <select
              value={filters.sort}
              onChange={(event) => onUpdateFilters({sort: event.target.value as SortOption})}
              aria-label="Sort products"
              className="h-10 pl-3 pr-8 text-xs sm:text-sm font-semibold text-[#160D09] bg-[#FAF6EE] rounded-lg border border-[#CCB99B] focus:border-[#9C3B1C] focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {activeCategoryMeta.subcategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4">
          <button
            type="button"
            onClick={() => onUpdateFilters({subcategory: '', query: ''})}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              !filters.subcategory
                ? 'bg-[#22150F] text-[#FAF6EE]'
                : 'bg-[#FAF6EE] border border-[#CCB99B] text-[#3F291E] hover:border-[#755847]'
            }`}
          >
            All {activeCategoryMeta.shortLabel}
          </button>
          {activeCategoryMeta.subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => onUpdateFilters({subcategory: sub, query: ''})}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filters.subcategory === sub
                  ? 'bg-[#9C3B1C] text-[#FAF6EE]'
                  : 'bg-[#FAF6EE] border border-[#CCB99B] text-[#3F291E] hover:border-[#755847]'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {(filters.query.trim() || hasSecondaryFilters) && (
        <div className="flex flex-wrap items-center gap-2 py-3 text-xs text-[#593E30]">
          <span className="font-semibold text-[#755847]">Active:</span>
          {filters.query.trim() && (
            <button
              type="button"
              onClick={() => onUpdateFilters({query: ''})}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F1DCD3] text-[#7D2D14] font-semibold rounded-md cursor-pointer"
            >
              “{filters.query.trim()}”
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.maxPrice > 0 && (
            <button
              type="button"
              onClick={() => onUpdateFilters({maxPrice: 0})}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF6EE] border border-[#CCB99B] text-[#22150F] font-medium rounded-md cursor-pointer"
            >
              Under {formatPrice(filters.maxPrice)}
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.minRating > 0 && (
            <button
              type="button"
              onClick={() => onUpdateFilters({minRating: 0})}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF6EE] border border-[#CCB99B] text-[#22150F] font-medium rounded-md cursor-pointer"
            >
              {filters.minRating}+ stars
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.minDiscount > 0 && (
            <button
              type="button"
              onClick={() => onUpdateFilters({minDiscount: 0})}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF6EE] border border-[#CCB99B] text-[#22150F] font-medium rounded-md cursor-pointer"
            >
              {filters.minDiscount}%+ off
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Desktop Filter Rail + Editorial Two-Column Product Grid */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <aside className="hidden lg:block lg:col-span-3 pr-5 border-r border-[#CCB99B]">
          <div className="sticky top-24">
            <FilterControls />
          </div>
        </aside>

        <div className="lg:col-span-9">
          {results.length > 0 ? (
            <>
              {isFallback && filters.query.trim() && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-[#FAF6EE] border border-[#CCB99B] text-xs sm:text-sm text-[#3F291E]">
                  No exact match for{' '}
                  <strong className="text-[#160D09]">“{filters.query.trim()}”</strong> — showing
                  related products{fallbackLabel ? ` in ${fallbackLabel}` : ''}.
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
                {visibleResults.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    tone="sand"
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    onAddToCart={onAddToCart}
                    onQuickView={onQuickView}
                    onOpenDetail={onOpenDetail}
                  />
                ))}
              </div>

              <div className="mt-10 pt-6 border-t border-[#CCB99B] flex flex-col items-center gap-3">
                <p className="text-xs font-medium text-[#593E30] tabular-nums">
                  Showing {visibleResults.length} of {results.length}{' '}
                  {results.length === 1 ? 'product' : 'products'}
                </p>
                {hasMore && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, results.length))
                    }
                    className="btn-liquid-metal inline-flex items-center justify-center h-11 px-8 text-xs font-extrabold uppercase tracking-wider rounded-lg cursor-pointer"
                  >
                    <span>
                      Load More ({Math.min(PAGE_SIZE, results.length - visibleCount)})
                    </span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="py-16 px-6 rounded-2xl bg-[#FAF6EE] border border-[#CCB99B] text-center max-w-2xl mx-auto mt-6">
              <div className="w-12 h-12 mx-auto rounded-xl bg-[#EFE6D5] border border-[#CCB99B] flex items-center justify-center text-[#9C3B1C]">
                <SearchX className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-marker text-2xl text-[#160D09]">
                No exact products found
              </h2>
              <p className="mt-2 text-sm text-[#593E30] max-w-md mx-auto">
                We only show directly relevant items and never mix unrelated goods. Try clearing
                your filters or exploring a popular term below.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => onSearchQuery(term)}
                    className="px-3.5 py-2 text-xs font-semibold bg-[#EFE6D5] hover:bg-[#9C3B1C] text-[#22150F] hover:text-[#FAF6EE] rounded-lg transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="btn-liquid-metal inline-flex items-center justify-center h-11 px-6 text-xs font-extrabold uppercase tracking-wide rounded-lg cursor-pointer"
                >
                  <span>Reset &amp; Browse All</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Slide-Over */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#160D09]/55 backdrop-blur-[2px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-[#EFE6D5] h-full shadow-2xl flex flex-col animate-slide-right">
            <div className="px-5 py-4 bg-[#22150F] text-[#FAF6EE] flex items-center justify-between">
              <h2 className="font-marker text-xl">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 rounded-lg text-[#CCB99B] hover:bg-[#2E1D15] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <FilterControls />
            </div>
            <div className="p-4 border-t border-[#CCB99B]">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-liquid-metal w-full h-11 text-sm font-extrabold uppercase tracking-wide rounded-lg cursor-pointer"
              >
                <span>Show {results.length} Results</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
