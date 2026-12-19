import {FormEvent, useEffect, useMemo, useRef, useState} from 'react';
import {Clock, Heart, Search, ShoppingBag, Trash2, X} from 'lucide-react';
import {CategoryId, Product} from '../types/store';
import {getSearchSuggestions} from '../utils/search';
import {formatPrice} from '../utils/format';
import {POPULAR_SEARCHES} from '../data/categories';
import {ProductVisual} from './ProductVisual';

interface HeaderProps {
  products: Product[];
  searchQuery: string;
  searchHistory: string[];
  wishlistCount: number;
  cartCount: number;
  onLogoClick: () => void;
  onSearchSubmit: (query: string) => void;
  onSelectCategory: (category: CategoryId, subcategory?: string) => void;
  onSelectProduct: (productId: string) => void;
  onRemoveHistoryItem: (query: string) => void;
  onClearHistory: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
}

export function Header({
  products,
  searchQuery,
  searchHistory,
  wishlistCount,
  cartCount,
  onLogoClick,
  onSearchSubmit,
  onSelectCategory,
  onSelectProduct,
  onRemoveHistoryItem,
  onClearHistory,
  onOpenWishlist,
  onOpenCart,
}: HeaderProps) {
  const [draftQuery, setDraftQuery] = useState(searchQuery);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, {passive: true});
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const suggestions = useMemo(
    () => getSearchSuggestions(products, draftQuery),
    [products, draftQuery]
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setIsDropdownOpen(false);
    inputRef.current?.blur();
    onSearchSubmit(draftQuery.trim());
  };

  const handleSuggestionSearch = (term: string) => {
    setDraftQuery(term);
    setIsDropdownOpen(false);
    onSearchSubmit(term);
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-[#22150F] text-[#EFE6D5] transition-shadow duration-200 border-b border-[#3F291E] ${
        isScrolled ? 'shadow-[0_8px_28px_rgba(22,13,9,0.28)]' : ''
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Signature Permanent Marker Brand Wordmark */}
        <button
          type="button"
          onClick={onLogoClick}
          className="font-marker text-2xl sm:text-[28px] tracking-wide text-[#FAF6EE] hover:text-[#CF623D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B54724] rounded"
          aria-label="Marketplace home"
        >
          Marketplace<span className="text-[#CF623D]">.</span>
        </button>

        {/* Zone 2: Wide Live Global Search Bar */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-2xl">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search
              className="w-4 h-4 text-[#B29B7A] absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={draftQuery}
              onFocus={() => setIsDropdownOpen(true)}
              onChange={(event) => {
                setDraftQuery(event.target.value);
                setIsDropdownOpen(true);
              }}
              placeholder="Search sarees, headphones, iPhone, sofas, watches..."
              aria-label="Search marketplace products"
              className="w-full h-10 sm:h-11 pl-10 pr-24 bg-[#2E1D15] hover:bg-[#38241B] focus:bg-[#FAF6EE] text-sm text-[#FAF6EE] focus:text-[#160D09] placeholder:text-[#997D6B] focus:placeholder:text-[#755847] rounded-lg border border-[#4D3628] focus:border-[#B54724] focus:outline-none transition-all"
            />
            {draftQuery && (
              <button
                type="button"
                onClick={() => {
                  setDraftQuery('');
                  inputRef.current?.focus();
                  if (searchQuery) {
                    onSearchSubmit('');
                  }
                }}
                aria-label="Clear search"
                className="absolute right-11 sm:right-[84px] p-1.5 text-[#B29B7A] hover:text-[#CF623D] rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="hidden sm:inline-flex items-center justify-center h-8 px-3.5 mr-1.5 btn-liquid-metal text-xs font-bold rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Search</span>
            </button>
          </form>

          {/* Live Suggestions Dropdown */}
          {isDropdownOpen && (
            <div className="absolute left-0 right-0 top-[calc(100%+10px)] bg-[#FAF6EE] text-[#22150F] rounded-xl border border-[#CCB99B] shadow-[0_22px_48px_rgba(22,13,9,0.28)] overflow-hidden z-50 animate-fade-up">
              {draftQuery.trim() ? (
                <div className="max-h-[420px] overflow-y-auto divide-y divide-[#E2D4BC]">
                  {suggestions.categories.length > 0 && (
                    <div className="p-3">
                      <p className="px-2 pb-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#755847]">
                        Departments
                      </p>
                      <div className="flex flex-wrap gap-1.5 px-1">
                        {suggestions.categories.map((cat) => (
                          <button
                            key={`${cat.categoryId}-${cat.subcategory ?? 'all'}`}
                            type="button"
                            onClick={() => {
                              setIsDropdownOpen(false);
                              onSelectCategory(cat.categoryId, cat.subcategory);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-[#22150F] bg-[#EFE6D5] hover:bg-[#9C3B1C] hover:text-[#FAF6EE] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {suggestions.products.length > 0 ? (
                    <div className="p-2">
                      <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold tracking-wider uppercase text-[#755847]">
                        Matching Objects
                      </p>
                      {suggestions.products.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setIsDropdownOpen(false);
                            setDraftQuery(item.name);
                            onSelectProduct(item.id);
                          }}
                          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[#EFE6D5] transition-colors text-left cursor-pointer"
                        >
                          <div className="w-12 h-9 rounded-md overflow-hidden shrink-0 border border-[#CCB99B]/60">
                            <ProductVisual product={item} className="w-full h-full" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#160D09] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#755847] truncate">
                              {item.brand} · {item.subcategory}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-[#9C3B1C] tabular-nums shrink-0">
                            {formatPrice(item.price)}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleSuggestionSearch(draftQuery.trim())}
                        className="w-full mt-1 py-2.5 text-xs font-bold text-[#9C3B1C] hover:bg-[#EFE6D5] rounded-lg transition-colors cursor-pointer"
                      >
                        View all results for “{draftQuery.trim()}”
                      </button>
                    </div>
                  ) : (
                    <div className="p-6 text-center">
                      <p className="text-sm font-semibold text-[#160D09]">
                        No direct matches for “{draftQuery.trim()}”
                      </p>
                      <p className="text-xs text-[#755847] mt-1">
                        Try a department or popular item below.
                      </p>
                      <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                        {POPULAR_SEARCHES.slice(0, 5).map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handleSuggestionSearch(term)}
                            className="px-3 py-1.5 text-xs font-semibold text-[#FAF6EE] bg-[#9C3B1C] hover:bg-[#7D2D14] rounded-md transition-colors cursor-pointer"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[#E2D4BC]">
                  {searchHistory.length > 0 && (
                    <div className="p-3">
                      <div className="flex items-center justify-between px-2 pb-1.5">
                        <p className="text-[11px] font-semibold tracking-wider uppercase text-[#755847]">
                          Recent Searches
                        </p>
                        <button
                          type="button"
                          onClick={onClearHistory}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#755847] hover:text-[#9C3B1C] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Clear
                        </button>
                      </div>
                      <div className="space-y-0.5">
                        {searchHistory.map((term) => (
                          <div
                            key={term}
                            className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-[#EFE6D5] group"
                          >
                            <button
                              type="button"
                              onClick={() => handleSuggestionSearch(term)}
                              className="flex-1 flex items-center gap-2.5 text-left text-sm text-[#22150F] cursor-pointer"
                            >
                              <Clock className="w-3.5 h-3.5 text-[#755847] shrink-0" />
                              <span className="truncate">{term}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveHistoryItem(term)}
                              aria-label={`Remove ${term} from search history`}
                              className="p-1 text-[#755847] hover:text-[#9C3B1C] opacity-70 group-hover:opacity-100 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-3.5">
                    <p className="px-1 pb-2 text-[11px] font-semibold tracking-wider uppercase text-[#755847]">
                      Trending Searches
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => handleSuggestionSearch(term)}
                          className="px-3 py-1.5 text-xs font-semibold text-[#22150F] bg-[#EFE6D5] hover:bg-[#22150F] hover:text-[#FAF6EE] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Zone 3: Wishlist & Liquid Metal Cart Action */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlistCount} saved)`}
            className="relative inline-flex items-center gap-2 h-10 px-2.5 sm:px-3 text-sm font-medium text-[#EFE6D5] hover:text-[#FAF6EE] hover:bg-[#2E1D15] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B54724]"
          >
            <Heart className="w-4 h-4" />
            <span className="hidden lg:inline">Saved</span>
            {wishlistCount > 0 && (
              <span className="text-xs font-bold text-[#CF623D] tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="btn-liquid-metal inline-flex items-center gap-2 h-10 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            {cartCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded bg-[#9C3B1C] text-[#FAF6EE] text-[11px] font-bold tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
