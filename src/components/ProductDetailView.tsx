import {useState} from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import {CategoryId, Product} from '../types/store';
import {CATEGORY_MAP} from '../data/categories';
import {
  formatPrice,
  formatReviewCount,
  getDeliveryDateLabel,
  getDiscountPercent,
} from '../utils/format';
import {ProductVisual} from './ProductVisual';
import {ProductCard} from './ProductCard';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  isWishlisted: boolean;
  wishlistIds: string[];
  onBack: () => void;
  onSelectCategory: (category: CategoryId, subcategory?: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  onBuyNow: (product: Product, variantId: string, quantity: number) => void;
  onQuickView: (product: Product) => void;
  onOpenDetail: (productId: string) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  isWishlisted,
  wishlistIds,
  onBack,
  onSelectCategory,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onQuickView,
  onOpenDetail,
}: ProductDetailViewProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? 'default'
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.price + (selectedVariant?.priceDelta ?? 0);
  const unitOriginalPrice = product.originalPrice + (selectedVariant?.priceDelta ?? 0);
  const discount = getDiscountPercent(unitPrice, unitOriginalPrice);
  const categoryMeta = CATEGORY_MAP[product.category];

  const handleAdd = () => {
    onAddToCart(product, selectedVariant?.id ?? 'default', quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <main className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 lg:pb-16">
      <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-2 text-xs text-[#755847] mb-7">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 font-semibold text-[#22150F] hover:text-[#9C3B1C] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onSelectCategory(product.category)}
          className="hover:text-[#9C3B1C] cursor-pointer"
        >
          {categoryMeta?.label}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onSelectCategory(product.category, product.subcategory)}
          className="hover:text-[#9C3B1C] cursor-pointer"
        >
          {product.subcategory}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#3F291E] truncate max-w-[220px] sm:max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#E5D7BE] border border-[#CCB99B] shadow-[0_18px_38px_rgba(34,21,15,0.12)]">
            <ProductVisual product={product} priority className="w-full h-full" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-[#3F291E]">
            <div className="flex items-center gap-2 py-3 px-3 rounded-lg bg-[#FAF6EE] border border-[#CCB99B]">
              <Truck className="w-4 h-4 text-[#9C3B1C] shrink-0" aria-hidden="true" />
              <span className="truncate">By {getDeliveryDateLabel(product.deliveryDays)}</span>
            </div>
            <div className="flex items-center gap-2 py-3 px-3 rounded-lg bg-[#FAF6EE] border border-[#CCB99B]">
              <RotateCcw className="w-4 h-4 text-[#9C3B1C] shrink-0" aria-hidden="true" />
              <span className="truncate">14-day returns</span>
            </div>
            <div className="flex items-center gap-2 py-3 px-3 rounded-lg bg-[#FAF6EE] border border-[#CCB99B]">
              <ShieldCheck className="w-4 h-4 text-[#9C3B1C] shrink-0" aria-hidden="true" />
              <span className="truncate">Verified authentic</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6 bg-[#FAF6EE] border border-[#CCB99B] rounded-2xl p-6 sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9C3B1C]">
              {product.brand} · {product.subcategory}
            </p>
            <h1 className="mt-2 font-marker text-2xl sm:text-3xl leading-tight text-[#160D09] text-balance">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 font-bold text-[#160D09] tabular-nums">
                <Star className="w-4 h-4 text-[#B54724] fill-[#B54724]" aria-hidden="true" />
                {product.rating.toFixed(1)}
              </span>
              <span className="text-[#CCB99B]" aria-hidden="true">|</span>
              <span className="text-[#755847] tabular-nums">
                {formatReviewCount(product.reviewCount)} ratings
              </span>
              <span className="text-[#CCB99B]" aria-hidden="true">|</span>
              <span className="font-semibold text-[#9C3B1C]">
                {product.stock > 5 ? 'In Stock' : `Only ${product.stock} left`}
              </span>
            </div>
          </div>

          <div className="py-4 border-y border-[#E2D4BC]">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-bold text-[#160D09] tabular-nums">
                {formatPrice(unitPrice)}
              </span>
              {unitOriginalPrice > unitPrice && (
                <>
                  <span className="text-base text-[#755847] line-through tabular-nums">
                    {formatPrice(unitOriginalPrice)}
                  </span>
                  <span className="text-sm font-bold text-[#9C3B1C] tabular-nums">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[#755847] mt-1">
              Inclusive of all taxes · Free shipping above ₹799
            </p>
          </div>

          {product.variants.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-bold text-[#160D09]">Finish / Size</span>
                <span className="text-[#755847]">{selectedVariant?.label}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                        active
                          ? 'border-[#9C3B1C] bg-[#F1DCD3] text-[#7D2D14]'
                          : 'border-[#CCB99B] bg-[#EFE6D5]/60 text-[#22150F] hover:border-[#755847]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                        style={{backgroundColor: variant.colorHex}}
                        aria-hidden="true"
                      />
                      <span>{variant.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#CCB99B] rounded-lg bg-[#EFE6D5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 flex items-center justify-center text-[#22150F] hover:bg-[#E2D4BC] rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-[#160D09] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-11 flex items-center justify-center text-[#22150F] hover:bg-[#E2D4BC] rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="btn-liquid-metal flex-1 h-11 px-5 inline-flex items-center justify-center gap-2 text-xs font-extrabold tracking-wider uppercase rounded-lg cursor-pointer"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span>+ ADD TO BAG</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  isWishlisted
                    ? 'border-[#9C3B1C] bg-[#9C3B1C] text-[#FAF6EE]'
                    : 'border-[#CCB99B] text-[#22150F] hover:border-[#9C3B1C]'
                }`}
              >
                <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onBuyNow(product, selectedVariant?.id ?? 'default', quantity)}
              className="w-full h-11 bg-[#22150F] hover:bg-[#9C3B1C] text-[#FAF6EE] text-sm font-bold rounded-lg transition-colors cursor-pointer"
            >
              Buy Now · {formatPrice(unitPrice * quantity)}
            </button>
          </div>

          <div className="pt-4 border-t border-[#E2D4BC] space-y-4">
            <div>
              <h2 className="text-sm font-bold text-[#160D09]">Editorial Notes</h2>
              <p className="mt-1.5 text-sm text-[#593E30] leading-relaxed">{product.description}</p>
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#160D09]">Highlights</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-[#593E30]">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#9C3B1C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#160D09] mb-2">Specifications</h2>
              <dl className="divide-y divide-[#E2D4BC] border-y border-[#CCB99B] text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#755847]">{spec.label}</dt>
                    <dd className="font-semibold text-[#160D09] text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#CCB99B]">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9C3B1C]">
              More in {categoryMeta?.label}
            </p>
            <h2 className="mt-1 font-marker text-2xl sm:text-3xl text-[#160D09]">
              You May Also Like
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {relatedProducts.slice(0, 2).map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                tone="sand"
                isWishlisted={wishlistIds.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={(p) => onAddToCart(p, p.variants[0]?.id ?? 'default', 1)}
                onQuickView={onQuickView}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        </section>
      )}

      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#22150F] border-t border-[#3F291E] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-[#CCB99B] truncate">{selectedVariant?.label}</p>
          <p className="text-base font-bold text-[#FAF6EE] tabular-nums">
            {formatPrice(unitPrice * quantity)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="btn-liquid-metal h-10 px-5 text-xs font-extrabold uppercase tracking-wider rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{justAdded ? 'Added' : '+ ADD'}</span>
        </button>
      </div>
    </main>
  );
}
