import {useMemo, useState} from 'react';
import {ArrowRight, Clock} from 'lucide-react';
import {CategoryId, Product} from '../types/store';
import {HERO_IMAGE_URL, POPULAR_SEARCHES} from '../data/categories';
import {ProductCard} from './ProductCard';

interface HomeViewProps {
  products: Product[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onOpenDetail: (productId: string) => void;
  onSelectCategory: (category: CategoryId, subcategory?: string) => void;
  onSearchQuery: (query: string) => void;
  onViewAllDeals: () => void;
}

const TRENDING_TABS: Array<{id: CategoryId; label: string}> = [
  {id: 'all', label: 'All'},
  {id: 'fashion', label: 'Fashion'},
  {id: 'electronics', label: 'Electronics'},
  {id: 'home', label: 'Furniture'},
  {id: 'beauty', label: 'Beauty'},
  {id: 'books', label: 'Books'},
];

export function HomeView({
  products,
  wishlistIds,
  recentlyViewedIds,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
  onOpenDetail,
  onSelectCategory,
  onSearchQuery,
  onViewAllDeals,
}: HomeViewProps) {
  const [trendingTab, setTrendingTab] = useState<CategoryId>('all');

  const featuredCollection = useMemo(() => {
    const spotlightIds = ['fashion-saree-1', 'elec-phone-1', 'elec-headphones-1', 'home-sofa-1'];
    return spotlightIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [products]);

  const trending = useMemo(() => {
    const base =
      trendingTab === 'all'
        ? products.filter((p) => p.isTrending)
        : products.filter((p) => p.category === trendingTab);
    return [...base].sort((a, b) => b.popularity - a.popularity).slice(0, 4);
  }, [products, trendingTab]);

  const bestSellers = useMemo(() => {
    const pickIds = ['elec-laptop-1', 'fashion-shoe-1', 'beauty-serum-1', 'elec-watch-1'];
    return pickIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [products]);

  const specialOffers = useMemo(() => {
    return products
      .filter((p) => p.isDeal && !['fashion-saree-1', 'elec-phone-1', 'elec-headphones-1', 'home-sofa-1'].includes(p.id))
      .sort((a, b) => b.originalPrice - b.price - (a.originalPrice - a.price))
      .slice(0, 4);
  }, [products]);

  const newArrivals = useMemo(() => {
    const pickIds = ['home-decor-1', 'fashion-kurti-2', 'fashion-saree-5', 'beauty-makeup-2'];
    const preferred = pickIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
    if (preferred.length >= 4) return preferred;
    return [
      ...preferred,
      ...products.filter((p) => p.isNew && !pickIds.includes(p.id)),
    ].slice(0, 4);
  }, [products]);

  const recentlyViewed = useMemo(() => {
    return recentlyViewedIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p))
      .slice(0, 4);
  }, [products, recentlyViewedIds]);

  const curated = useMemo(() => {
    const viewedCategories = new Set(recentlyViewed.map((p) => p.category));
    const viewedIds = new Set(recentlyViewedIds);
    const pool = products.filter((p) => !viewedIds.has(p.id) && p.imageUrl);
    if (viewedCategories.size > 0) {
      const sameCat = products
        .filter((p) => !viewedIds.has(p.id) && viewedCategories.has(p.category))
        .sort((a, b) => b.rating - a.rating);
      if (sameCat.length >= 2) return sameCat.slice(0, 4);
    }
    return [...pool, ...products.filter((p) => !p.imageUrl && !viewedIds.has(p.id))].slice(0, 4);
  }, [products, recentlyViewed, recentlyViewedIds]);

  const renderTwoColGrid = (items: Product[], tone: 'sand' | 'bark' = 'sand', priority = false) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
      {items.map((product, idx) => (
        <ProductCard
          key={product.id}
          product={product}
          tone={tone}
          isWishlisted={wishlistIds.includes(product.id)}
          onToggleWishlist={onToggleWishlist}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
          onOpenDetail={onOpenDetail}
          priority={priority && idx < 2}
        />
      ))}
    </div>
  );

  return (
    <main className="bg-[#EFE6D5] text-[#22150F]">
      {/* 1. Luxury Editorial Hero Section */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-14 sm:pb-20">
        <div className="relative rounded-2xl overflow-hidden bg-[#22150F] border border-[#3F291E] min-h-[420px] sm:min-h-[500px] lg:min-h-[540px] flex items-center shadow-[0_24px_54px_rgba(22,13,9,0.22)]">
          <img
            src={HERO_IMAGE_URL}
            alt="Luxury lifestyle still life on dark walnut wood featuring silk saree textile, wireless headphones, titanium smartphone, amber serum, and stoneware vase"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#160D09]/92 via-[#22150F]/72 to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-xl px-6 sm:px-10 lg:px-14 py-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#CF623D]">
              Sand · Bark · Rust — Editorial Marketplace
            </p>
            <h1 className="mt-4 font-marker text-4xl sm:text-5xl lg:text-[58px] leading-[1.06] text-[#FAF6EE] text-balance">
              Crafted Objects. Everyday Luxury.
            </h1>
            <p className="mt-5 text-sm sm:text-base text-[#E2D4BC] leading-relaxed max-w-md">
              An independent multi-category marketplace uniting handwoven sarees, flagship
              audio, architectural furniture, botanical skincare, and modern essentials.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onViewAllDeals}
                className="btn-liquid-metal inline-flex items-center gap-2 h-12 px-7 text-sm font-extrabold tracking-wide uppercase rounded-lg whitespace-nowrap cursor-pointer"
              >
                <span>Shop Offers</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="inline-flex items-center gap-2 h-12 px-6 bg-[#2E1D15]/80 hover:bg-[#9C3B1C] text-[#FAF6EE] text-sm font-semibold rounded-lg border border-[#593E30] hover:border-[#9C3B1C] transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore All
              </button>
            </div>

            <div className="mt-8 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#CCB99B]">
              <span className="font-medium text-[#997D6B]">Direct search:</span>
              {POPULAR_SEARCHES.slice(0, 6).map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onSearchQuery(term)}
                  className="font-semibold text-[#FAF6EE] hover:text-[#CF623D] underline underline-offset-4 decoration-[#755847] hover:decoration-[#CF623D] transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collections — Two-Column Editorial Grid (Sand Canvas) */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#CCB99B]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9C3B1C]">
              Signature Selection
            </p>
            <h2 className="mt-1.5 font-marker text-3xl sm:text-4xl text-[#160D09]">
              Featured Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9C3B1C] hover:text-[#7D2D14] whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            Browse full catalog
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {renderTwoColGrid(featuredCollection, 'sand', true)}
      </section>

      {/* 3. Trending Products — Deep Bark / Chocolate Section */}
      <section className="bg-[#22150F] text-[#EFE6D5] py-16 sm:py-24 border-y border-[#3F291E]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-9 pb-5 border-b border-[#3F291E]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#CF623D]">
                Most Coveted This Week
              </p>
              <h2 className="mt-1.5 font-marker text-3xl sm:text-4xl text-[#FAF6EE]">
                Trending Products
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#160D09] border border-[#3F291E] rounded-lg overflow-x-auto no-scrollbar self-start lg:self-auto">
              {TRENDING_TABS.map((tab) => {
                const active = trendingTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTrendingTab(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#9C3B1C] text-[#FAF6EE]'
                        : 'text-[#CCB99B] hover:text-[#FAF6EE]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
          {renderTwoColGrid(trending, 'bark')}
        </div>
      </section>

      {/* 4. Editorial Promotional Split Banners */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <div
            role="button"
            tabIndex={0}
            onClick={() => onSelectCategory('fashion', 'Sarees')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectCategory('fashion', 'Sarees');
              }
            }}
            className="group relative rounded-2xl overflow-hidden bg-[#22150F] border border-[#3F291E] min-h-[320px] flex flex-col justify-end p-8 sm:p-10 cursor-pointer"
          >
            <img
              src="/src/assets/images/product_silk_saree_1797696691823.jpg"
              alt="Handwoven silk sarees and artisan ethnic wear"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#160D09]/92 via-[#22150F]/48 to-transparent"
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-md">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#CF623D]">
                The Textile Archive
              </p>
              <h3 className="mt-2 font-marker text-2xl sm:text-3xl text-[#FAF6EE] leading-tight">
                Handloom Sarees &amp; Chikankari Kurtis
              </h3>
              <span className="mt-5 inline-flex items-center gap-2 btn-liquid-metal px-4 py-2 rounded-md text-xs font-extrabold uppercase tracking-wide">
                <span>Explore Fashion</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => onSelectCategory('home', 'Decor')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectCategory('home', 'Decor');
              }
            }}
            className="group relative rounded-2xl overflow-hidden bg-[#22150F] border border-[#3F291E] min-h-[320px] flex flex-col justify-end p-8 sm:p-10 cursor-pointer"
          >
            <img
              src="/src/assets/images/product_ceramic_decor_studio_1797698249961.jpg"
              alt="Stoneware vases and walnut home decor"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#160D09]/90 via-[#22150F]/42 to-transparent"
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-md">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#CF623D]">
                Living Spaces
              </p>
              <h3 className="mt-2 font-marker text-2xl sm:text-3xl text-[#FAF6EE] leading-tight">
                Sculptural Decor &amp; Walnut Furniture
              </h3>
              <span className="mt-5 inline-flex items-center gap-2 btn-liquid-metal px-4 py-2 rounded-md text-xs font-extrabold uppercase tracking-wide">
                <span>Shop Interiors</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers (Sand Canvas, Two-Column Grid) */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#CCB99B]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9C3B1C]">
              Reader &amp; Collector Favorites
            </p>
            <h2 className="mt-1.5 font-marker text-3xl sm:text-4xl text-[#160D09]">
              Best Sellers
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('electronics')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9C3B1C] hover:text-[#7D2D14] whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            View electronics
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {renderTwoColGrid(bestSellers, 'sand')}
      </section>

      {/* 6. Special Offers — Walnut Bark Band */}
      <section className="bg-[#2E1D15] text-[#EFE6D5] py-16 sm:py-24 border-y border-[#4D3628]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#4D3628]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#CF623D]">
                Seasonal Reductions
              </p>
              <h2 className="mt-1.5 font-marker text-3xl sm:text-4xl text-[#FAF6EE]">
                Special Offers
              </h2>
            </div>
            <button
              type="button"
              onClick={onViewAllDeals}
              className="btn-liquid-metal inline-flex items-center gap-2 h-10 px-5 rounded-lg text-xs font-extrabold uppercase tracking-wide whitespace-nowrap cursor-pointer self-start sm:self-auto"
            >
              <span>All Deals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {renderTwoColGrid(specialOffers, 'bark')}
        </div>
      </section>

      {/* 7. New Arrivals (Sand Canvas) */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#CCB99B]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9C3B1C]">
              Fresh Editions
            </p>
            <h2 className="mt-1.5 font-marker text-3xl sm:text-4xl text-[#160D09]">
              New Arrivals
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('fashion', 'Kurtis')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9C3B1C] hover:text-[#7D2D14] whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            Shop kurtis &amp; craft
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {renderTwoColGrid(newArrivals, 'sand')}
      </section>

      {/* 8. Curated Shopping Section */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="mb-8 pb-4 border-b border-[#CCB99B]">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#755847]">
            {recentlyViewed.length > 0 ? 'Tailored To Your Browsing' : 'Editors’ Picks'}
          </p>
          <h2 className="mt-1.5 font-marker text-3xl sm:text-4xl text-[#160D09]">
            Curated For You
          </h2>
        </div>
        {renderTwoColGrid(curated, 'sand')}
      </section>

      {/* 9. Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-20 border-t border-[#CCB99B] pt-14">
          <div className="flex items-center gap-2.5 mb-8">
            <Clock className="w-5 h-5 text-[#9C3B1C]" aria-hidden="true" />
            <h2 className="font-marker text-2xl sm:text-3xl text-[#160D09]">
              Recently Viewed
            </h2>
          </div>
          {renderTwoColGrid(recentlyViewed, 'sand')}
        </section>
      )}
    </main>
  );
}
