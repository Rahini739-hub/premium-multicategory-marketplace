import {FormEvent, useState} from 'react';
import {Check, RotateCcw, ShieldCheck, Truck} from 'lucide-react';
import {CategoryId} from '../types/store';
import {CATEGORIES, POPULAR_SEARCHES} from '../data/categories';

interface FooterProps {
  onSelectCategory: (category: CategoryId) => void;
  onSearchQuery: (query: string) => void;
}

export function Footer({onSelectCategory, onSearchQuery}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#160D09] text-[#E2D4BC] border-t border-[#3F291E]">
      {/* Service Trust Row */}
      <div className="border-b border-[#2E1D15]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-9 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#CF623D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#FAF6EE]">Express Free Shipping</h3>
              <p className="text-xs text-[#997D6B] mt-0.5">
                Complimentary delivery above ₹799 with real-time parcel updates.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw className="w-5 h-5 text-[#CF623D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#FAF6EE]">14-Day Easy Returns</h3>
              <p className="text-xs text-[#997D6B] mt-0.5">
                Doorstep pickups across fashion, electronics, decor, and living.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#CF623D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#FAF6EE]">Verified Authentic</h3>
              <p className="text-xs text-[#997D6B] mt-0.5">
                Quality-checked craft, Silk Mark textiles, and brand warranties.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4">
          <span className="font-marker text-3xl text-[#FAF6EE]">
            Marketplace<span className="text-[#CF623D]">.</span>
          </span>
          <p className="text-sm text-[#B29B7A] mt-3 max-w-xs leading-relaxed">
            An editorial lifestyle marketplace bringing handloom fashion, flagship tech,
            walnut furniture, clean skincare, pantry staples, books, and objects under one roof.
          </p>

          <form onSubmit={handleSubscribe} className="mt-6 max-w-sm">
            <label htmlFor="newsletter-email" className="block text-xs font-semibold text-[#FAF6EE] mb-2">
              Join the dispatch for new drops &amp; private offers
            </label>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#CF623D] py-2">
                <Check className="w-4 h-4" />
                Subscribed — thank you for joining the dispatch.
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 h-10 px-3.5 bg-[#22150F] border border-[#3F291E] focus:border-[#B54724] rounded-lg text-sm text-[#FAF6EE] placeholder:text-[#755847] focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-liquid-metal h-10 px-4 text-xs font-extrabold uppercase tracking-wide rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Join</span>
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="md:col-span-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#997D6B] mb-3">
            Departments
          </h4>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="text-[#E2D4BC] hover:text-[#CF623D] transition-colors cursor-pointer"
                >
                  {cat.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#997D6B] mb-3">
            Popular Searches
          </h4>
          <ul className="space-y-2 text-sm">
            {POPULAR_SEARCHES.map((term) => (
              <li key={term}>
                <button
                  type="button"
                  onClick={() => onSearchQuery(term)}
                  className="text-[#E2D4BC] hover:text-[#CF623D] transition-colors cursor-pointer"
                >
                  {term}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#997D6B] mb-3">
            House Notes
          </h4>
          <ul className="space-y-2 text-sm text-[#997D6B]">
            <li>Shipping &amp; Delivery</li>
            <li>Returns &amp; Exchanges</li>
            <li>Warranty &amp; Care</li>
            <li>Codes: WELCOME10, SAVE15</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#2E1D15]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#755847]">
          <p>© {new Date().getFullYear()} Multi-Category Marketplace. All rights reserved.</p>
          <p>Prices shown in INR (₹) · Demo storefront checkout</p>
        </div>
      </div>
    </footer>
  );
}
