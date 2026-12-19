import {FormEvent, useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {CartItem, OrderRecord, Product} from '../types/store';
import {formatPrice} from '../utils/format';
import {ProductVisual} from './ProductVisual';

const FREE_SHIPPING_THRESHOLD = 799;
const SHIPPING_FEE = 49;

const PROMO_CODES: Record<string, {percent: number; label: string}> = {
  WELCOME10: {percent: 10, label: '10% welcome discount'},
  SAVE15: {percent: 15, label: '15% seasonal savings'},
};

interface CartDrawerProps {
  isOpen: boolean;
  startInCheckout?: boolean;
  cartItems: CartItem[];
  productMap: Record<string, Product>;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantId: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onMoveToWishlist: (productId: string, variantId: string) => void;
  onCompleteOrder: (order: OrderRecord) => void;
  onBrowseCatalog: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmation';

export function CartDrawer({
  isOpen,
  startInCheckout = false,
  cartItems,
  productMap,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onMoveToWishlist,
  onCompleteOrder,
  onBrowseCatalog,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card_upi' | 'cod'>('card_upi');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep(startInCheckout && cartItems.length > 0 ? 'checkout' : 'cart');
      setFormError('');
    }
  }, [isOpen, startInCheckout, cartItems.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const enrichedItems = useMemo(() => {
    return cartItems
      .map((item) => {
        const product = productMap[item.productId];
        if (!product) return null;
        const variant =
          product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
        const unitPrice = product.price + (variant?.priceDelta ?? 0);
        const unitOriginal = product.originalPrice + (variant?.priceDelta ?? 0);
        return {
          ...item,
          product,
          variantLabel: variant?.label ?? 'Standard',
          unitPrice,
          unitOriginal,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  }, [cartItems, productMap]);

  const subtotal = enrichedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const mrpTotal = enrichedItems.reduce(
    (sum, item) => sum + item.unitOriginal * item.quantity,
    0
  );
  const promoDiscount = appliedPromo
    ? Math.round((subtotal * PROMO_CODES[appliedPromo].percent) / 100)
    : 0;
  const discountedSubtotal = subtotal - promoDiscount;
  const shipping =
    subtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = discountedSubtotal + shipping;
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
  const freeShippingProgress = Math.min(
    100,
    (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  if (!isOpen) return null;

  const handleApplyPromo = (event: FormEvent) => {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError('Invalid code. Try WELCOME10 or SAVE15.');
    }
  };

  const handlePlaceOrder = (event: FormEvent) => {
    event.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim() || !postalCode.trim()) {
      setFormError('Please fill in all delivery details.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }

    const order: OrderRecord = {
      orderId: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      items: enrichedItems.map((item) => ({
        productId: item.productId,
        name: item.product.name,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      subtotal,
      discount: promoDiscount,
      shipping,
      total,
      customer: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
      },
    };

    setLastOrder(order);
    setAppliedPromo(null);
    setFormError('');
    setStep('confirmation');
    onCompleteOrder(order);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-[#160D09]/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md bg-[#FAF6EE] text-[#22150F] h-full shadow-2xl flex flex-col animate-slide-right">
        {/* Deep Bark Header */}
        <div className="px-5 py-4 bg-[#22150F] text-[#FAF6EE] border-b border-[#3F291E] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to bag"
                className="p-1.5 -ml-1.5 rounded-lg text-[#CCB99B] hover:bg-[#2E1D15] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-marker text-xl tracking-wide">
              {step === 'cart'
                ? `Your Bag (${enrichedItems.reduce((n, i) => n + i.quantity, 0)})`
                : step === 'checkout'
                ? 'Checkout'
                : 'Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag drawer"
            className="p-1.5 rounded-lg text-[#CCB99B] hover:text-[#FAF6EE] hover:bg-[#2E1D15] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'confirmation' && lastOrder ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col">
            <div className="text-center py-6">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#F1DCD3] text-[#9C3B1C] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="mt-4 font-marker text-2xl text-[#160D09]">
                Thank you, {lastOrder.customer.fullName}
              </h3>
              <p className="mt-1.5 text-sm text-[#593E30]">
                Order{' '}
                <span className="font-bold text-[#160D09] tabular-nums">
                  #{lastOrder.orderId}
                </span>{' '}
                is confirmed and preparing for dispatch.
              </p>
            </div>

            <div className="rounded-xl bg-[#EFE6D5] border border-[#CCB99B] p-4 space-y-3 text-sm">
              <div className="flex justify-between text-[#593E30]">
                <span>Payment</span>
                <span className="font-semibold text-[#160D09]">
                  {lastOrder.customer.paymentMethod === 'cod'
                    ? 'Cash on Delivery'
                    : 'Card / UPI'}
                </span>
              </div>
              <div className="flex justify-between text-[#593E30]">
                <span>Deliver To</span>
                <span className="font-medium text-[#160D09] text-right max-w-[200px] truncate">
                  {lastOrder.customer.address}, {lastOrder.customer.postalCode}
                </span>
              </div>
              <div className="pt-2 border-t border-[#CCB99B] space-y-1.5">
                {lastOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-2 text-xs">
                    <span className="text-[#593E30] truncate">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-semibold text-[#160D09] tabular-nums shrink-0">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[#CCB99B] flex justify-between font-bold text-[#160D09]">
                <span>Total Paid</span>
                <span className="tabular-nums">{formatPrice(lastOrder.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('cart');
                onClose();
              }}
              className="btn-liquid-metal mt-auto w-full h-11 text-sm font-extrabold uppercase tracking-wide rounded-lg cursor-pointer"
            >
              <span>Continue Shopping</span>
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="rounded-xl bg-[#EFE6D5] border border-[#CCB99B] p-3.5 text-xs text-[#593E30] flex items-center justify-between">
                <span>{enrichedItems.reduce((n, i) => n + i.quantity, 0)} items in order</span>
                <span className="font-bold text-sm text-[#160D09] tabular-nums">
                  {formatPrice(total)}
                </span>
              </div>

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-bold text-[#160D09] mb-1.5">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#CCB99B] text-sm focus:border-[#9C3B1C] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-bold text-[#160D09] mb-1.5">
                  Phone Number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#CCB99B] text-sm focus:border-[#9C3B1C] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-bold text-[#160D09] mb-1.5">
                  Street Address
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat, building, street, city"
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF6EE] border border-[#CCB99B] text-sm focus:border-[#9C3B1C] focus:outline-none resize-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-postal" className="block text-xs font-bold text-[#160D09] mb-1.5">
                  Postal Code
                </label>
                <input
                  id="checkout-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="400001"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF6EE] border border-[#CCB99B] text-sm focus:border-[#9C3B1C] focus:outline-none"
                />
              </div>

              <div>
                <p className="text-xs font-bold text-[#160D09] mb-2">Payment Method</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card_upi')}
                    className={`h-10 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      paymentMethod === 'card_upi'
                        ? 'border-[#9C3B1C] bg-[#F1DCD3] text-[#7D2D14]'
                        : 'border-[#CCB99B] text-[#593E30] hover:border-[#755847]'
                    }`}
                  >
                    Card / UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`h-10 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#9C3B1C] bg-[#F1DCD3] text-[#7D2D14]'
                        : 'border-[#CCB99B] text-[#593E30] hover:border-[#755847]'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>

              {formError && <p className="text-xs font-semibold text-[#9C3B1C]">{formError}</p>}
            </div>

            <div className="p-5 border-t border-[#CCB99B] bg-[#EFE6D5] space-y-2">
              <button
                type="submit"
                className="btn-liquid-metal w-full h-11 text-sm font-extrabold uppercase tracking-wide rounded-lg cursor-pointer tabular-nums"
              >
                <span>Place Order · {formatPrice(total)}</span>
              </button>
              <p className="text-[11px] text-center text-[#755847]">
                Simulated storefront checkout — no real payment is charged.
              </p>
            </div>
          </form>
        ) : enrichedItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#EFE6D5] border border-[#CCB99B] flex items-center justify-center text-[#755847]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h3 className="mt-4 font-marker text-2xl text-[#160D09]">Your bag is empty</h3>
            <p className="mt-1.5 text-sm text-[#593E30] max-w-xs">
              Explore curated sarees, flagship electronics, walnut furniture, beauty, and pantry staples.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseCatalog();
              }}
              className="btn-liquid-metal mt-6 h-11 px-6 text-xs font-extrabold uppercase tracking-wider rounded-lg cursor-pointer"
            >
              <span>Start Shopping</span>
            </button>
          </div>
        ) : (
          <>
            <div className="px-5 py-3 bg-[#EFE6D5] border-b border-[#CCB99B]">
              <div className="flex items-center gap-2 text-xs text-[#22150F]">
                <Truck className="w-4 h-4 text-[#9C3B1C] shrink-0" aria-hidden="true" />
                {freeShippingRemaining === 0 ? (
                  <span className="font-medium">
                    Unlocked <strong className="text-[#9C3B1C]">free express shipping</strong>.
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums">{formatPrice(freeShippingRemaining)}</strong>{' '}
                    more for free shipping.
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full bg-[#E2D4BC] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#9C3B1C] rounded-full transition-all duration-300"
                  style={{width: `${freeShippingProgress}%`}}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#E2D4BC] px-5">
              {enrichedItems.map((item) => (
                <div key={`${item.productId}-${item.variantId}`} className="py-4 flex gap-3.5">
                  <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 border border-[#CCB99B]">
                    <ProductVisual product={item.product} className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#160D09] leading-snug line-clamp-2">
                        {item.product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variantId)}
                        aria-label={`Remove ${item.product.name}`}
                        className="p-1 text-[#755847] hover:text-[#9C3B1C] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#755847] mt-0.5 truncate">{item.variantLabel}</p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-[#CCB99B] rounded-md bg-[#EFE6D5]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variantId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#E2D4BC] rounded-l-md cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variantId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#E2D4BC] rounded-r-md cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <p className="text-sm font-bold text-[#160D09] tabular-nums">
                        {formatPrice(item.lineTotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onMoveToWishlist(item.productId, item.variantId)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#755847] hover:text-[#9C3B1C] cursor-pointer"
                    >
                      <Heart className="w-3 h-3" />
                      Move to saved
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 border-t border-[#CCB99B] bg-[#EFE6D5] space-y-4">
              <form onSubmit={handleApplyPromo} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#755847] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        setPromoError('');
                      }}
                      placeholder="Code (WELCOME10)"
                      className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#FAF6EE] border border-[#CCB99B] text-xs uppercase focus:border-[#9C3B1C] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-9 px-3.5 bg-[#22150F] hover:bg-[#9C3B1C] text-[#FAF6EE] text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="text-[11px] text-[#9C3B1C]">{promoError}</p>}
                {appliedPromo && (
                  <div className="flex items-center justify-between text-[11px] text-[#9C3B1C] font-semibold">
                    <span>
                      Applied {appliedPromo} ({PROMO_CODES[appliedPromo].label})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedPromo(null)}
                      className="underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#593E30]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-semibold text-[#160D09]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                {mrpTotal > subtotal && (
                  <div className="flex justify-between text-[#9C3B1C]">
                    <span>Savings</span>
                    <span className="tabular-nums font-semibold">
                      −{formatPrice(mrpTotal - subtotal)}
                    </span>
                  </div>
                )}
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-[#9C3B1C]">
                    <span>Promo ({appliedPromo})</span>
                    <span className="tabular-nums font-semibold">
                      −{formatPrice(promoDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#593E30]">
                  <span>Delivery</span>
                  <span className="tabular-nums font-semibold text-[#160D09]">
                    {shipping === 0 ? 'Free' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#CCB99B] flex justify-between text-sm font-bold text-[#160D09]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="btn-liquid-metal w-full h-11 text-sm font-extrabold uppercase tracking-wide rounded-lg cursor-pointer"
              >
                <span>Proceed to Checkout</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
