/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useState} from 'react';
import {Check} from 'lucide-react';
import {PRODUCTS, PRODUCT_MAP} from './data/products';
import {QuickCategoryLink} from './data/categories';
import {
  AppView,
  CartItem,
  CategoryId,
  FilterState,
  OrderRecord,
  Product,
} from './types/store';
import {searchProductsWithFallback} from './utils/search';
import {readStorage, writeStorage} from './utils/format';
import {Header} from './components/Header';
import {CategoryBar} from './components/CategoryBar';
import {HomeView} from './components/HomeView';
import {CatalogView} from './components/CatalogView';
import {ProductDetailView} from './components/ProductDetailView';
import {QuickViewModal} from './components/QuickViewModal';
import {CartDrawer} from './components/CartDrawer';
import {WishlistDrawer} from './components/WishlistDrawer';
import {Footer} from './components/Footer';

const STORAGE_KEYS = {
  cart: 'marketplace_cart_v1',
  wishlist: 'marketplace_wishlist_v1',
  history: 'marketplace_search_history_v1',
  viewed: 'marketplace_recently_viewed_v1',
  orders: 'marketplace_orders_v1',
};

const DEFAULT_FILTERS: FilterState = {
  category: 'all',
  subcategory: '',
  query: '',
  sort: 'relevance',
  minRating: 0,
  minDiscount: 0,
  maxPrice: 0,
  inStockOnly: false,
};

export default function App() {
  const [view, setView] = useState<AppView>({type: 'home'});
  const [previousView, setPreviousView] = useState<AppView>({type: 'home'});
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [activeLinkId, setActiveLinkId] = useState<string>('all');

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.history, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.viewed, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, [])
  );

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [startCheckoutOnOpen, setStartCheckoutOnOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlistIds), [wishlistIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.history, searchHistory), [searchHistory]);
  useEffect(() => writeStorage(STORAGE_KEYS.viewed, recentlyViewedIds), [recentlyViewedIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2200);
  };

  const scrollTop = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const recordViewed = (productId: string) => {
    setRecentlyViewedIds((prev) =>
      [productId, ...prev.filter((id) => id !== productId)].slice(0, 8)
    );
  };

  const handleSearchSubmit = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (trimmed) {
      setSearchHistory((prev) =>
        [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(
          0,
          7
        )
      );
      setActiveLinkId('all');
      setFilters({
        ...DEFAULT_FILTERS,
        query: trimmed,
        sort: 'relevance',
      });
      setView({type: 'catalog'});
      scrollTop();
    } else {
      setActiveLinkId('all');
      setFilters(DEFAULT_FILTERS);
      setView({type: 'home'});
      scrollTop();
    }
  };

  const handleSelectCategory = (category: CategoryId, subcategory = '') => {
    setActiveLinkId(subcategory ? subcategory.toLowerCase() : category);
    setFilters({
      ...DEFAULT_FILTERS,
      category,
      subcategory,
      sort: 'popularity',
    });
    setView({type: 'catalog'});
    scrollTop();
  };

  const handleSelectCategoryLink = (link: QuickCategoryLink) => {
    setActiveLinkId(link.id);
    if (link.searchOverride) {
      setFilters({
        ...DEFAULT_FILTERS,
        category: link.category,
        query: link.searchOverride,
        sort: 'relevance',
      });
    } else {
      setFilters({
        ...DEFAULT_FILTERS,
        category: link.category,
        subcategory: link.subcategory ?? '',
        sort: 'popularity',
      });
    }
    setView({type: 'catalog'});
    scrollTop();
  };

  const handleViewAllDeals = () => {
    setActiveLinkId('all');
    setFilters({
      ...DEFAULT_FILTERS,
      minDiscount: 20,
      sort: 'discount',
    });
    setView({type: 'catalog'});
    scrollTop();
  };

  const handleOpenDetail = (productId: string) => {
    if (!PRODUCT_MAP[productId]) return;
    recordViewed(productId);
    setPreviousView(view.type === 'product' ? previousView : view);
    setView({type: 'product', productId});
    scrollTop();
  };

  const handleQuickView = (product: Product) => {
    recordViewed(product.id);
    setQuickViewProduct(product);
  };

  const handleAddToCart = (product: Product, variantId?: string, quantity = 1) => {
    const resolvedVariant = variantId ?? product.variants[0]?.id ?? 'default';
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.variantId === resolvedVariant
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.variantId === resolvedVariant
            ? {...item, quantity: Math.min(product.stock, item.quantity + quantity)}
            : item
        );
      }
      return [...prev, {productId: product.id, variantId: resolvedVariant, quantity}];
    });
    showToast(`Added ${product.name} to bag`);
  };

  const handleBuyNow = (product: Product, variantId: string, quantity: number) => {
    handleAddToCart(product, variantId, quantity);
    setStartCheckoutOnOpen(true);
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) =>
        prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
      );
      return;
    }
    const maxStock = PRODUCT_MAP[productId]?.stock ?? 99;
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? {...item, quantity: Math.min(maxStock, quantity)}
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const handleToggleWishlist = (productId: string) => {
    const product = PRODUCT_MAP[productId];
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (product) {
        showToast(exists ? 'Removed from saved' : `Saved ${product.name}`);
      }
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  const handleMoveCartToWishlist = (productId: string, variantId: string) => {
    handleRemoveCartItem(productId, variantId);
    setWishlistIds((prev) => (prev.includes(productId) ? prev : [productId, ...prev]));
    showToast('Moved item to saved');
  };

  const handleMoveWishlistToCart = (product: Product) => {
    handleAddToCart(product);
    setWishlistIds((prev) => prev.filter((id) => id !== product.id));
  };

  const handleCompleteOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev].slice(0, 10));
    setCart([]);
  };

  const catalogSearch = useMemo(() => searchProductsWithFallback(PRODUCTS, filters), [filters]);

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => PRODUCT_MAP[id])
        .filter((p): p is Product => Boolean(p)),
    [wishlistIds]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const activeProduct = view.type === 'product' ? PRODUCT_MAP[view.productId] : null;
  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    return PRODUCTS.filter(
      (p) => p.category === activeProduct.category && p.id !== activeProduct.id
    )
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 4);
  }, [activeProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-[#EFE6D5] text-[#22150F]">
      <Header
        products={PRODUCTS}
        searchQuery={filters.query}
        searchHistory={searchHistory}
        wishlistCount={wishlistIds.length}
        cartCount={cartCount}
        onLogoClick={() => {
          setActiveLinkId('all');
          setFilters(DEFAULT_FILTERS);
          setView({type: 'home'});
          scrollTop();
        }}
        onSearchSubmit={handleSearchSubmit}
        onSelectCategory={handleSelectCategory}
        onSelectProduct={handleOpenDetail}
        onRemoveHistoryItem={(term) =>
          setSearchHistory((prev) => prev.filter((item) => item !== term))
        }
        onClearHistory={() => setSearchHistory([])}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenCart={() => {
          setStartCheckoutOnOpen(false);
          setIsCartOpen(true);
        }}
      />

      <CategoryBar
        activeLinkId={view.type === 'catalog' ? activeLinkId : 'all'}
        onSelectLink={handleSelectCategoryLink}
      />

      <div className="flex-1">
        {view.type === 'home' && (
          <HomeView
            products={PRODUCTS}
            wishlistIds={wishlistIds}
            recentlyViewedIds={recentlyViewedIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(product) => handleAddToCart(product)}
            onQuickView={handleQuickView}
            onOpenDetail={handleOpenDetail}
            onSelectCategory={handleSelectCategory}
            onSearchQuery={handleSearchSubmit}
            onViewAllDeals={handleViewAllDeals}
          />
        )}

        {view.type === 'catalog' && (
          <CatalogView
            results={catalogSearch.results}
            isFallback={catalogSearch.isFallback}
            fallbackLabel={catalogSearch.fallbackLabel}
            filters={filters}
            wishlistIds={wishlistIds}
            onUpdateFilters={(patch) =>
              setFilters((prev) => ({
                ...prev,
                ...patch,
              }))
            }
            onResetFilters={() => {
              setActiveLinkId('all');
              setFilters(DEFAULT_FILTERS);
            }}
            onBackHome={() => {
              setActiveLinkId('all');
              setFilters(DEFAULT_FILTERS);
              setView({type: 'home'});
              scrollTop();
            }}
            onSearchQuery={handleSearchSubmit}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(product) => handleAddToCart(product)}
            onQuickView={handleQuickView}
            onOpenDetail={handleOpenDetail}
          />
        )}

        {view.type === 'product' && activeProduct && (
          <ProductDetailView
            key={activeProduct.id}
            product={activeProduct}
            relatedProducts={relatedProducts}
            isWishlisted={wishlistIds.includes(activeProduct.id)}
            wishlistIds={wishlistIds}
            onBack={() => {
              setView(previousView);
              scrollTop();
            }}
            onSelectCategory={handleSelectCategory}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onQuickView={handleQuickView}
            onOpenDetail={handleOpenDetail}
          />
        )}
      </div>

      <Footer onSelectCategory={handleSelectCategory} onSearchQuery={handleSearchSubmit} />

      <QuickViewModal
        product={quickViewProduct}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenFullDetails={handleOpenDetail}
      />

      <CartDrawer
        isOpen={isCartOpen}
        startInCheckout={startCheckoutOnOpen}
        cartItems={cart}
        productMap={PRODUCT_MAP}
        onClose={() => {
          setIsCartOpen(false);
          setStartCheckoutOnOpen(false);
        }}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onMoveToWishlist={handleMoveCartToWishlist}
        onCompleteOrder={handleCompleteOrder}
        onBrowseCatalog={() => handleSelectCategory('all')}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        products={wishlistProducts}
        onClose={() => setIsWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onMoveToCart={handleMoveWishlistToCart}
        onOpenDetail={handleOpenDetail}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#22150F] border border-[#4D3628] text-[#FAF6EE] text-xs font-semibold shadow-2xl flex items-center gap-2 whitespace-nowrap max-w-[90vw] truncate animate-fade-up"
        >
          <Check className="w-3.5 h-3.5 text-[#CF623D] shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
