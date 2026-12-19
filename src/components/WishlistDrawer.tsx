import {useEffect} from 'react';
import {Heart, Trash2, X} from 'lucide-react';
import {Product} from '../types/store';
import {formatPrice, getDiscountPercent} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface WishlistDrawerProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onMoveToCart: (product: Product) => void;
  onOpenDetail: (productId: string) => void;
}

export function WishlistDrawer({
  isOpen,
  products,
  onClose,
  onRemove,
  onMoveToCart,
  onOpenDetail,
}: WishlistDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved items"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-[#160D09]/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md bg-[#FAF6EE] text-[#22150F] h-full shadow-2xl flex flex-col animate-slide-right">
        <div className="px-5 py-4 bg-[#22150F] text-[#FAF6EE] border-b border-[#3F291E] flex items-center justify-between">
          <h2 className="font-marker text-xl tracking-wide">
            Saved ({products.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved drawer"
            className="p-1.5 rounded-lg text-[#CCB99B] hover:text-[#FAF6EE] hover:bg-[#2E1D15] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {products.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#EFE6D5] border border-[#CCB99B] flex items-center justify-center text-[#755847]">
              <Heart className="w-7 h-7" />
            </div>
            <h3 className="mt-4 font-marker text-2xl text-[#160D09]">No saved pieces yet</h3>
            <p className="mt-1.5 text-sm text-[#593E30] max-w-xs">
              Tap the heart on any item to keep favorites ready for comparison.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto divide-y divide-[#E2D4BC] px-5">
            {products.map((product) => {
              const discount = getDiscountPercent(product.price, product.originalPrice);
              return (
                <div key={product.id} className="py-4 flex gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDetail(product.id);
                    }}
                    className="w-20 h-16 rounded-lg overflow-hidden shrink-0 border border-[#CCB99B] cursor-pointer"
                  >
                    <ProductVisual product={product} className="w-full h-full" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenDetail(product.id);
                        }}
                        className="text-left text-sm font-bold text-[#160D09] hover:text-[#9C3B1C] leading-snug line-clamp-2 cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name} from saved`}
                        className="p-1 text-[#755847] hover:text-[#9C3B1C] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-sm font-bold text-[#160D09] tabular-nums">
                        {formatPrice(product.price)}
                      </span>
                      {discount > 0 && (
                        <span className="text-xs font-semibold text-[#9C3B1C] tabular-nums">
                          Save {discount}%
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onMoveToCart(product)}
                      className="btn-liquid-metal mt-2.5 h-8 px-4 text-[11px] font-extrabold uppercase tracking-wider rounded-md cursor-pointer"
                    >
                      <span>+ ADD TO BAG</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
