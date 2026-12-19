import {useEffect, useState} from 'react';
import {ArrowRight, Check, Heart, Minus, Plus, Star, X} from 'lucide-react';
import {Product} from '../types/store';
import {formatPrice, formatReviewCount, getDiscountPercent} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface QuickViewModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  onOpenFullDetails: (productId: string) => void;
}

export function QuickViewModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onOpenFullDetails,
}: QuickViewModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? 'default');
      setQuantity(1);
      setAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [product, onClose]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.price + (selectedVariant?.priceDelta ?? 0);
  const unitOriginal = product.originalPrice + (selectedVariant?.priceDelta ?? 0);
  const discount = getDiscountPercent(unitPrice, unitOriginal);

  const handleAdd = () => {
    onAddToCart(product, selectedVariant?.id ?? 'default', quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#160D09]/65 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl bg-[#FAF6EE] border border-[#CCB99B] rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh] animate-fade-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-[#22150F] hover:bg-[#9C3B1C] text-[#FAF6EE] flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-[4/3] md:aspect-auto md:min-h-[380px] bg-[#E5D7BE] overflow-hidden">
          <ProductVisual product={product} priority className="w-full h-full" />
        </div>

        <div className="p-6 flex flex-col overflow-y-auto">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9C3B1C]">
            {product.brand} · {product.subcategory}
          </p>
          <h2 className="mt-1.5 font-marker text-2xl leading-snug text-[#160D09]">
            {product.name}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-xs text-[#755847]">
            <span className="inline-flex items-center gap-1 font-bold text-[#160D09] tabular-nums">
              <Star className="w-3.5 h-3.5 text-[#B54724] fill-[#B54724]" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
            <span>({formatReviewCount(product.reviewCount)} ratings)</span>
          </div>

          <div className="mt-4 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-2xl font-bold text-[#160D09] tabular-nums">
              {formatPrice(unitPrice)}
            </span>
            {unitOriginal > unitPrice && (
              <>
                <span className="text-sm text-[#755847] line-through tabular-nums">
                  {formatPrice(unitOriginal)}
                </span>
                <span className="text-xs font-bold text-[#9C3B1C] tabular-nums">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          <p className="mt-3 text-sm text-[#593E30] leading-relaxed line-clamp-3">
            {product.description}
          </p>

          {product.variants.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold text-[#160D09] mb-2">
                Option: <span className="font-normal text-[#755847]">{selectedVariant?.label}</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#9C3B1C] bg-[#F1DCD3] text-[#7D2D14]'
                          : 'border-[#CCB99B] text-[#22150F] hover:border-[#755847]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/15"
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

          <div className="mt-auto pt-6 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center border border-[#CCB99B] rounded-lg bg-[#EFE6D5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-10 flex items-center justify-center hover:bg-[#E2D4BC] rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-9 h-10 flex items-center justify-center hover:bg-[#E2D4BC] rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="btn-liquid-metal flex-1 h-10 px-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold uppercase tracking-wider rounded-lg cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added</span>
                  </>
                ) : (
                  <span>+ ADD</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                  isWishlisted
                    ? 'border-[#9C3B1C] bg-[#9C3B1C] text-[#FAF6EE]'
                    : 'border-[#CCB99B] text-[#22150F] hover:border-[#9C3B1C]'
                }`}
              >
                <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullDetails(product.id);
              }}
              className="w-full h-9 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#9C3B1C] hover:bg-[#EFE6D5] rounded-lg transition-colors cursor-pointer"
            >
              View full product details
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
