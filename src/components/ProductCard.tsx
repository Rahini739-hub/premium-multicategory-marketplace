import {useState} from 'react';
import {Check, Eye, Heart, Star} from 'lucide-react';
import {Product} from '../types/store';
import {formatPrice, formatReviewCount, getDiscountPercent} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onOpenDetail: (productId: string) => void;
  priority?: boolean;
  tone?: 'sand' | 'bark';
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
  onOpenDetail,
  priority = false,
  tone = 'sand',
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const isBark = tone === 'bark';

  const handleAdd = (event: React.MouseEvent) => {
    event.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className={`group flex flex-col rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 ${
        isBark
          ? 'bg-[#2E1D15] border border-[#4D3628] hover:border-[#9C3B1C] hover:shadow-[0_18px_36px_rgba(12,7,4,0.45)]'
          : 'bg-[#FAF6EE] border border-[#CCB99B] hover:border-[#755847] hover:shadow-[0_16px_34px_rgba(34,21,15,0.12)]'
      }`}
    >
      {/* Generous 4:3 Editorial Media Stage */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetail(product.id)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpenDetail(product.id);
          }
        }}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#E5D7BE] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9C3B1C]"
      >
        <ProductVisual
          product={product}
          priority={priority}
          className="w-full h-full"
          imgClassName="group-hover:scale-105"
        />

        {/* Minimal Floating Utility Icons */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
              isWishlisted
                ? 'bg-[#9C3B1C] text-[#FAF6EE]'
                : 'bg-[#FAF6EE]/90 text-[#22150F] hover:bg-[#FAF6EE] hover:text-[#9C3B1C]'
            }`}
          >
            <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onQuickView(product);
            }}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#FAF6EE]/90 backdrop-blur-md text-[#22150F] hover:bg-[#FAF6EE] hover:text-[#9C3B1C] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Editorial Product Body */}
      <div className="flex flex-col flex-1 p-5 sm:p-6">
        {/* Quiet unboxed metadata line */}
        <div
          className={`flex items-center justify-between gap-2 text-xs font-medium ${
            isBark ? 'text-[#B29B7A]' : 'text-[#755847]'
          }`}
        >
          <span className="truncate">
            {product.brand} <span aria-hidden="true">·</span> {product.subcategory}
          </span>
          <span
            className={`inline-flex items-center gap-1 shrink-0 tabular-nums font-semibold ${
              isBark ? 'text-[#FAF6EE]' : 'text-[#22150F]'
            }`}
          >
            <Star
              className="w-3.5 h-3.5 text-[#B54724] fill-[#B54724]"
              aria-hidden="true"
            />
            {product.rating.toFixed(1)}
            <span className={isBark ? 'text-[#997D6B]' : 'text-[#755847]'}>
              ({formatReviewCount(product.reviewCount)})
            </span>
          </span>
        </div>

        {/* Title */}
        <button
          type="button"
          onClick={() => onOpenDetail(product.id)}
          className={`mt-2 text-left text-lg sm:text-xl font-bold leading-snug transition-colors line-clamp-2 cursor-pointer focus-visible:outline-none focus-visible:underline ${
            isBark
              ? 'text-[#FAF6EE] hover:text-[#CF623D]'
              : 'text-[#160D09] hover:text-[#9C3B1C]'
          }`}
        >
          {product.name}
        </button>

        {/* Short editorial descriptor */}
        <p
          className={`mt-2 text-sm leading-relaxed line-clamp-2 ${
            isBark ? 'text-[#CCB99B]' : 'text-[#593E30]'
          }`}
        >
          {product.description}
        </p>

        {/* Price + Signature Liquid Metal "+ ADD" Button */}
        <div
          className={`mt-auto pt-5 flex items-center justify-between gap-4 border-t ${
            isBark ? 'border-[#3F291E]' : 'border-[#E2D4BC]'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span
                className={`text-xl font-bold tabular-nums ${
                  isBark ? 'text-[#FAF6EE]' : 'text-[#160D09]'
                }`}
              >
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span
                  className={`text-xs line-through tabular-nums ${
                    isBark ? 'text-[#997D6B]' : 'text-[#755847]'
                  }`}
                >
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
            {discount > 0 && (
              <p
                className={`text-xs font-semibold tabular-nums mt-0.5 ${
                  isBark ? 'text-[#CF623D]' : 'text-[#9C3B1C]'
                }`}
              >
                Save {discount}%
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="btn-liquid-metal h-10 px-5 rounded-lg text-xs font-extrabold tracking-wider uppercase whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <span>+ ADD</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
